from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from auth import UserOut, require_user
from db import get_connection

router = APIRouter(prefix="/api/v1/notes", tags=["notes"])

MAX_NOTES_PER_USER = 500


class NoteCreate(BaseModel):
    text: str = Field(min_length=1, max_length=5000)


class NoteOut(BaseModel):
    id: int
    text: str
    created_at: str


def to_note(row) -> NoteOut:
    return NoteOut(id=row["id"], text=row["text"], created_at=row["created_at"])


@router.get("", response_model=list[NoteOut])
def list_notes(user: UserOut = Depends(require_user)):
    conn = get_connection()
    try:
        rows = conn.execute(
            "SELECT id, text, created_at FROM notes "
            "WHERE user_id = ? ORDER BY id DESC",
            (user.id,),
        ).fetchall()
    finally:
        conn.close()
    return [to_note(r) for r in rows]


@router.post("", response_model=NoteOut, status_code=201)
def create_note(req: NoteCreate, user: UserOut = Depends(require_user)):
    text = req.text.strip()
    if text == "":
        raise HTTPException(status_code=400, detail="Please write a note")

    conn = get_connection()
    try:
        count = conn.execute(
            "SELECT COUNT(*) FROM notes WHERE user_id = ?", (user.id,)
        ).fetchone()[0]
        if count >= MAX_NOTES_PER_USER:
            raise HTTPException(
                status_code=400, detail="You have reached the note limit"
            )

        cur = conn.execute(
            "INSERT INTO notes (user_id, text) VALUES (?, ?)", (user.id, text)
        )
        conn.commit()
        row = conn.execute(
            "SELECT id, text, created_at FROM notes WHERE id = ? AND user_id = ?",
            (cur.lastrowid, user.id),
        ).fetchone()
    finally:
        conn.close()
    return to_note(row)


@router.delete("/{note_id}", status_code=204)
def delete_note(note_id: int, user: UserOut = Depends(require_user)):
    conn = get_connection()
    try:
        cur = conn.execute(
            "DELETE FROM notes WHERE id = ? AND user_id = ?", (note_id, user.id)
        )
        conn.commit()
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Note not found")
    finally:
        conn.close()