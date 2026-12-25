from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from db import get_connection
from auth import require_user

router = APIRouter(prefix="/api/v1/notes", tags=["notes"])


class NoteCreate(BaseModel):
    text: str = Field(min_length=1, max_length=5000)


class NoteOut(BaseModel):
    id: int
    text: str
    created_at: str


@router.get("", response_model=list[NoteOut])
def list_notes(user=Depends(require_user)):
    conn = get_connection()
    try:
        rows = conn.execute(
            "SELECT id, text, created_at FROM notes WHERE user_id = ? ORDER BY id DESC",
            (user.id,),
        ).fetchall()
        return [
            NoteOut(id=r["id"], text=r["text"], created_at=r["created_at"])
            for r in rows
        ]
    finally:
        conn.close()


@router.post("", response_model=NoteOut, status_code=201)
def create_note(req: NoteCreate, user=Depends(require_user)):
    conn = get_connection()
    try:
        cur = conn.execute(
            "INSERT INTO notes (user_id, text) VALUES (?, ?)",
            (user.id, req.text.strip()),
        )
        conn.commit()
        row = conn.execute(
            "SELECT id, text, created_at FROM notes WHERE id = ?",
            (cur.lastrowid,),
        ).fetchone()
        return NoteOut(id=row["id"], text=row["text"], created_at=row["created_at"])
    finally:
        conn.close()


@router.delete("/{note_id}")
def delete_note(note_id: int, user=Depends(require_user)):
    conn = get_connection()
    try:
        conn.execute(
            "DELETE FROM notes WHERE id = ? AND user_id = ?",
            (note_id, user.id),
        )
        conn.commit()
        return {"ok": True}
    finally:
        conn.close()