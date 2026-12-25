from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from db import get_connection
from auth import require_user

router = APIRouter(prefix="/api/v1/exams", tags=["exams"])


class ExamCreate(BaseModel):
    subject: str = Field(min_length=1, max_length=200)
    exam_date: str = Field(min_length=8, max_length=20)


class ExamOut(BaseModel):
    id: int
    subject: str
    exam_date: str


@router.get("", response_model=list[ExamOut])
def list_exams(user=Depends(require_user)):
    conn = get_connection()
    try:
        rows = conn.execute(
            "SELECT id, subject, exam_date FROM exams WHERE user_id = ? ORDER BY exam_date ASC",
            (user.id,),
        ).fetchall()
        return [
            ExamOut(id=r["id"], subject=r["subject"], exam_date=r["exam_date"])
            for r in rows
        ]
    finally:
        conn.close()


@router.post("", response_model=ExamOut, status_code=201)
def create_exam(req: ExamCreate, user=Depends(require_user)):
    conn = get_connection()
    try:
        cur = conn.execute(
            "INSERT INTO exams (user_id, subject, exam_date) VALUES (?, ?, ?)",
            (user.id, req.subject.strip(), req.exam_date.strip()),
        )
        conn.commit()
        return ExamOut(
            id=cur.lastrowid,
            subject=req.subject.strip(),
            exam_date=req.exam_date.strip(),
        )
    finally:
        conn.close()


@router.delete("/{exam_id}")
def delete_exam(exam_id: int, user=Depends(require_user)):
    conn = get_connection()
    try:
        conn.execute(
            "DELETE FROM exams WHERE id = ? AND user_id = ?",
            (exam_id, user.id),
        )
        conn.commit()
        return {"ok": True}
    finally:
        conn.close()