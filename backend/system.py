import json
import os
import time
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from auth import require_user
from db import get_connection

router = APIRouter(prefix="/api/v1/system", tags=["system"])

START_TIME = time.time()


@router.get("/diagnostics")
def diagnostics(user=Depends(require_user)):
    from main import client, MODEL, RATE_LIMIT, RATE_WINDOW
    conn = get_connection()
    try:
        db_file = conn.execute("PRAGMA database_list").fetchone()
        db_path = db_file[2] if db_file else ""
        db_size = os.path.getsize(db_path) if db_path and os.path.exists(db_path) else 0

        users = conn.execute("SELECT COUNT(*) AS c FROM users").fetchone()["c"]
        my_tasks = conn.execute(
            "SELECT COUNT(*) AS c FROM tasks WHERE user_id = ?", (user.id,)
        ).fetchone()["c"]
        my_notes = conn.execute(
            "SELECT COUNT(*) AS c FROM notes WHERE user_id = ?", (user.id,)
        ).fetchone()["c"]
        my_exams = conn.execute(
            "SELECT COUNT(*) AS c FROM exams WHERE user_id = ?", (user.id,)
        ).fetchone()["c"]
        my_docs = conn.execute(
            "SELECT COUNT(*) AS c FROM documents WHERE user_id = ?", (user.id,)
        ).fetchone()["c"]
        my_msgs = conn.execute(
            "SELECT COUNT(*) AS c FROM chat_messages WHERE user_id = ?", (user.id,)
        ).fetchone()["c"]
    finally:
        conn.close()

    return {
        "uptime_seconds": int(time.time() - START_TIME),
        "db_size_kb": round(db_size / 1024, 1),
        "total_users": users,
        "your_data": {
            "tasks": my_tasks,
            "notes": my_notes,
            "exams": my_exams,
            "documents": my_docs,
            "chat_messages": my_msgs,
        },
        "ai": {
            "configured": client is not None,
            "model": MODEL,
        },
        "rate_limit": {"requests": RATE_LIMIT, "window_seconds": RATE_WINDOW},
    }


@router.get("/backup")
def backup(user=Depends(require_user)):
    conn = get_connection()
    try:
        tasks = conn.execute(
            "SELECT id, text, done, created_at FROM tasks WHERE user_id = ?",
            (user.id,),
        ).fetchall()
        notes = conn.execute(
            "SELECT id, text, created_at FROM notes WHERE user_id = ?", (user.id,)
        ).fetchall()
        exams = conn.execute(
            "SELECT id, subject, exam_date, created_at FROM exams WHERE user_id = ?",
            (user.id,),
        ).fetchall()
        docs = conn.execute(
            "SELECT id, name, text, created_at FROM documents WHERE user_id = ?",
            (user.id,),
        ).fetchall()
        msgs = conn.execute(
            "SELECT role, content, created_at FROM chat_messages WHERE user_id = ? ORDER BY id ASC",
            (user.id,),
        ).fetchall()
    finally:
        conn.close()

    return {
        "user": {"id": user.id, "email": user.email, "name": user.name},
        "tasks": [dict(r) for r in tasks],
        "notes": [dict(r) for r in notes],
        "exams": [dict(r) for r in exams],
        "documents": [dict(r) for r in docs],
        "chat_messages": [dict(r) for r in msgs],
        "exported_at": time.strftime("%Y-%m-%d %H:%M:%S"),
    }


class RestorePayload(BaseModel):
    tasks: list[dict] = []
    notes: list[dict] = []
    exams: list[dict] = []


@router.post("/restore")
def restore(payload: RestorePayload, user=Depends(require_user)):
    conn = get_connection()
    try:
        conn.execute("DELETE FROM tasks WHERE user_id = ?", (user.id,))
        conn.execute("DELETE FROM notes WHERE user_id = ?", (user.id,))
        conn.execute("DELETE FROM exams WHERE user_id = ?", (user.id,))

        for t in payload.tasks:
            conn.execute(
                "INSERT INTO tasks (user_id, text, done) VALUES (?, ?, ?)",
                (user.id, str(t.get("text", ""))[:500], 1 if t.get("done") else 0),
            )
        for n in payload.notes:
            conn.execute(
                "INSERT INTO notes (user_id, text) VALUES (?, ?)",
                (user.id, str(n.get("text", ""))[:5000]),
            )
        for e in payload.exams:
            conn.execute(
                "INSERT INTO exams (user_id, subject, exam_date) VALUES (?, ?, ?)",
                (
                    user.id,
                    str(e.get("subject", "Exam"))[:200],
                    str(e.get("exam_date", ""))[:20],
                ),
            )
        conn.commit()
        return {"ok": True}
    finally:
        conn.close()