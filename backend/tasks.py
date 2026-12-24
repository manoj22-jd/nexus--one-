from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from auth import UserOut, require_user
from db import get_connection

router = APIRouter(prefix="/api/v1/tasks", tags=["tasks"])

MAX_TASKS_PER_USER = 500


class TaskCreate(BaseModel):
    text: str = Field(min_length=1, max_length=300)


class TaskUpdate(BaseModel):
    done: bool


class TaskOut(BaseModel):
    id: int
    text: str
    done: bool


def to_task(row) -> TaskOut:
    return TaskOut(id=row["id"], text=row["text"], done=bool(row["done"]))


@router.get("", response_model=list[TaskOut])
def list_tasks(user: UserOut = Depends(require_user)):
    conn = get_connection()
    try:
        rows = conn.execute(
            "SELECT id, text, done FROM tasks WHERE user_id = ? ORDER BY id",
            (user.id,),
        ).fetchall()
    finally:
        conn.close()
    return [to_task(r) for r in rows]


@router.post("", response_model=TaskOut, status_code=201)
def create_task(req: TaskCreate, user: UserOut = Depends(require_user)):
    text = req.text.strip()
    if text == "":
        raise HTTPException(status_code=400, detail="Please type a task")

    conn = get_connection()
    try:
        count = conn.execute(
            "SELECT COUNT(*) FROM tasks WHERE user_id = ?", (user.id,)
        ).fetchone()[0]
        if count >= MAX_TASKS_PER_USER:
            raise HTTPException(
                status_code=400, detail="You have reached the task limit"
            )

        cur = conn.execute(
            "INSERT INTO tasks (user_id, text) VALUES (?, ?)", (user.id, text)
        )
        conn.commit()
        row = conn.execute(
            "SELECT id, text, done FROM tasks WHERE id = ? AND user_id = ?",
            (cur.lastrowid, user.id),
        ).fetchone()
    finally:
        conn.close()
    return to_task(row)


@router.patch("/{task_id}", response_model=TaskOut)
def update_task(
    task_id: int, req: TaskUpdate, user: UserOut = Depends(require_user)
):
    conn = get_connection()
    try:
        cur = conn.execute(
            "UPDATE tasks SET done = ? WHERE id = ? AND user_id = ?",
            (1 if req.done else 0, task_id, user.id),
        )
        conn.commit()
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Task not found")
        row = conn.execute(
            "SELECT id, text, done FROM tasks WHERE id = ? AND user_id = ?",
            (task_id, user.id),
        ).fetchone()
    finally:
        conn.close()
    return to_task(row)


@router.delete("/{task_id}", status_code=204)
def delete_task(task_id: int, user: UserOut = Depends(require_user)):
    conn = get_connection()
    try:
        cur = conn.execute(
            "DELETE FROM tasks WHERE id = ? AND user_id = ?", (task_id, user.id)
        )
        conn.commit()
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Task not found")
    finally:
        conn.close()