import io
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from pydantic import BaseModel, Field
from pypdf import PdfReader

from auth import require_user
from db import get_connection

router = APIRouter(prefix="/api/v1/documents", tags=["documents"])


class DocumentOut(BaseModel):
    id: int
    name: str
    preview: str


@router.get("", response_model=list[DocumentOut])
def list_documents(user=Depends(require_user)):
    conn = get_connection()
    try:
        rows = conn.execute(
            "SELECT id, name, text FROM documents WHERE user_id = ? ORDER BY id DESC",
            (user.id,),
        ).fetchall()
        return [
            DocumentOut(id=r["id"], name=r["name"], preview=r["text"][:140])
            for r in rows
        ]
    finally:
        conn.close()


@router.post("/upload", response_model=DocumentOut, status_code=201)
def upload_document(file: UploadFile = File(...), user=Depends(require_user)):
    raw = file.file.read(15 * 1024 * 1024 + 1)
    if len(raw) > 15 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large (max 15 MB)")

    name = file.filename or "document"
    text = ""

    if name.lower().endswith(".pdf"):
        try:
            reader = PdfReader(io.BytesIO(raw))
            pages = [page.extract_text() or "" for page in reader.pages[:50]]
            text = "\n".join(pages).strip()
        except Exception:
            raise HTTPException(status_code=400, detail="Could not read the PDF")
    else:
        try:
            text = raw.decode("utf-8", errors="ignore")
        except Exception:
            text = ""

    text = text[:200_000].strip()
    if text == "":
        raise HTTPException(status_code=400, detail="No readable text found in file")

    conn = get_connection()
    try:
        cur = conn.execute(
            "INSERT INTO documents (user_id, name, text) VALUES (?, ?, ?)",
            (user.id, name, text),
        )
        conn.commit()
        return DocumentOut(id=cur.lastrowid, name=name, preview=text[:140])
    finally:
        conn.close()


@router.delete("/{doc_id}")
def delete_document(doc_id: int, user=Depends(require_user)):
    conn = get_connection()
    try:
        conn.execute(
            "DELETE FROM documents WHERE id = ? AND user_id = ?",
            (doc_id, user.id),
        )
        conn.commit()
        return {"ok": True}
    finally:
        conn.close()


class AskDocRequest(BaseModel):
    doc_id: int
    question: str = Field(min_length=1, max_length=500)


@router.post("/ask")
def ask_document(req: AskDocRequest, user=Depends(require_user)):
    from main import ask_gemini, check_rate

    check_rate(user.id)

    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT name, text FROM documents WHERE id = ? AND user_id = ?",
            (req.doc_id, user.id),
        ).fetchone()
    finally:
        conn.close()

    if row is None:
        raise HTTPException(status_code=404, detail="Document not found")

    excerpt = row["text"][:12000]
    prompt = (
        f"Document name: {row['name']}\n"
        f"--- DOCUMENT START ---\n{excerpt}\n--- DOCUMENT END ---\n\n"
        f"Question about the document: {req.question.strip()}\n\n"
        "Answer using only facts found in the document. "
        "If the document does not contain the answer, say so clearly."
    )
    return {"answer": ask_gemini(prompt)}


class DocStudyPlanRequest(BaseModel):
    doc_id: int
    exam_date: date
    subject: str = Field(default="Document", max_length=100)


class DocStudyPlanResponse(BaseModel):
    plan: str
    days_left: int


@router.post("/study-plan-from-doc", response_model=DocStudyPlanResponse)
def study_plan_from_doc(req: DocStudyPlanRequest, user=Depends(require_user)):
    from main import ask_gemini, check_rate

    check_rate(user.id)

    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT name, text FROM documents WHERE id = ? AND user_id = ?",
            (req.doc_id, user.id),
        ).fetchone()
    finally:
        conn.close()

    if row is None:
        raise HTTPException(status_code=404, detail="Document not found")

    days_left = (req.exam_date - date.today()).days
    if days_left < 1 or days_left > 365:
        raise HTTPException(
            status_code=400,
            detail="The exam date must be between 1 and 365 days from today",
        )

    excerpt = row["text"][:12000]
    prompt = (
        f"Create a day-by-day study plan for the document '{row['name']}'.\n"
        f"Exam is in {days_left} days. Subject: {req.subject.strip()}\n\n"
        f"--- DOCUMENT START ---\n{excerpt}\n--- DOCUMENT END ---\n\n"
        "Rules:\n"
        "- Write one short line per day like 'Day 1: ...'.\n"
        "- Cover the main topics from the document.\n"
        "- Put revision and practice questions in the last days.\n"
        "- Plain text only, no markdown symbols."
    )
    return DocStudyPlanResponse(plan=ask_gemini(prompt), days_left=days_left)