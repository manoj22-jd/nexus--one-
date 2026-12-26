from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from db import get_connection
from auth import require_user

router = APIRouter(prefix="/api/v1/ip", tags=["ip"])


class IpIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(default="", max_length=2000)


@router.get("")
def list_ip(user=Depends(require_user)):
    conn = get_connection()
    try:
        rows = conn.execute(
            "SELECT id, title, description, created_at FROM ip_entries WHERE user_id = ? ORDER BY id DESC",
            (user.id,),
        ).fetchall()
        return [
            {"id": r["id"], "title": r["title"], "description": r["description"], "date": r["created_at"]}
            for r in rows
        ]
    finally:
        conn.close()


@router.post("")
def add_ip(payload: IpIn, user=Depends(require_user)):
    conn = get_connection()
    try:
        cur = conn.execute(
            "INSERT INTO ip_entries (user_id, title, description) VALUES (?, ?, ?)",
            (user.id, payload.title, payload.description),
        )
        conn.commit()
        return {"id": cur.lastrowid, "ok": True}
    finally:
        conn.close()


@router.delete("/{entry_id}")
def delete_ip(entry_id: int, user=Depends(require_user)):
    conn = get_connection()
    try:
        conn.execute(
            "DELETE FROM ip_entries WHERE id = ? AND user_id = ?", (entry_id, user.id)
        )
        conn.commit()
        return {"ok": True}
    finally:
        conn.close()