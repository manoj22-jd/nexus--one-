from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from db import get_connection
from auth import require_user

router = APIRouter(prefix="/api/v1/tasks", tags=["tasks"])


class TaskCreate(BaseModel):
    text: str = Field(min_length=1, max_length=500)


class TaskUpdate(BaseModel):
    done: bool


class TaskOut(BaseModel):
    id: int
    text: str
    done: bool


@router.get("", response_model=list[TaskOut])
def list_tasks(user=Depends(require_user)):
    conn = get_connection()
    try:
        rows = conn.execute(
            "SELECT id, text, done FROM tasks WHERE user_id = ? ORDER BY id DESC",
            (user.id,),
        ).fetchall()
        return [
            TaskOut(id=r["id"], text=r["text"], done=bool(r["done"]))
            for r in rows
        ]
    finally:
        conn.close()


@router.post("", response_model=TaskOut, status_code=201)
def create_task(req: TaskCreate, user=Depends(require_user)):
    conn = get_connection()
    try:
        cur = conn.execute(
            "INSERT INTO tasks (user_id, text, done) VALUES (?, ?, 0)",
            (user.id, req.text.strip()),
        )
        conn.commit()
        return TaskOut(id=cur.lastrowid, text=req.text.strip(), done=False)
    finally:
        conn.close()


@router.patch("/{task_id}", response_model=TaskOut)
def update_task(task_id: int, req: TaskUpdate, user=Depends(require_user)):
    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT id, text, done FROM tasks WHERE id = ? AND user_id = ?",
            (task_id, user.id),
        ).fetchone()
        if row is None:
            raise HTTPException(status_code=404, detail="Task not found")
        conn.execute(
            "UPDATE tasks SET done = ? WHERE id = ?",
            (1 if req.done else 0, task_id),
        )
        conn.commit()
        return TaskOut(id=row["id"], text=row["text"], done=req.done)
    finally:
        conn.close()


@router.delete("/{task_id}")
def delete_task(task_id: int, user=Depends(require_user)):
    conn = get_connection()
    try:
        conn.execute(
            "DELETE FROM tasks WHERE id = ? AND user_id = ?",
            (task_id, user.id),
        )
        conn.commit()
        return {"ok": True}
    finally:
        conn.close()