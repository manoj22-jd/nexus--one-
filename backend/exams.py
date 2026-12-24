from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from auth import UserOut, require_user
from db import get_connection

router = APIRouter(prefix="/api/v1/exams", tags=["exams"])

MAX_EXAMS_PER_USER = 200


class ExamCreate(BaseModel):
    subject: str = Field(min_length=1, max_length=100)
    exam_date: date


class ExamOut(BaseModel):
    id: int
    subject: str
    date: str


def to_exam(row) -> ExamOut:
    return ExamOut(id=row["id"], subject=row["subject"], date=row["exam_date"])


@router.get("", response_model=list[ExamOut])
def list_exams(user: UserOut = Depends(require_user)):
    conn = get_connection()
    try:
        rows = conn.execute(
            "SELECT id, subject, exam_date FROM exams "
            "WHERE user_id = ? ORDER BY exam_date, id",
            (user.id,),
        ).fetchall()
    finally:
        conn.close()
    return [to_exam(r) for r in rows]


@router.post("", response_model=ExamOut, status_code=201)
def create_exam(req: ExamCreate, user: UserOut = Depends(require_user)):
    subject = req.subject.strip()
    if subject == "":
        raise HTTPException(status_code=400, detail="Please type the subject")

    conn = get_connection()
    try:
        count = conn.execute(
            "SELECT COUNT(*) FROM exams WHERE user_id = ?", (user.id,)
        ).fetchone()[0]
        if count >= MAX_EXAMS_PER_USER:
            raise HTTPException(
                status_code=400, detail="You have reached the exam limit"
            )

        cur = conn.execute(
            "INSERT INTO exams (user_id, subject, exam_date) VALUES (?, ?, ?)",
            (user.id, subject, req.exam_date.isoformat()),
        )
        conn.commit()
        row = conn.execute(
            "SELECT id, subject, exam_date FROM exams WHERE id = ? AND user_id = ?",
            (cur.lastrowid, user.id),
        ).fetchone()
    finally:
        conn.close()
    return to_exam(row)


@router.delete("/{exam_id}", status_code=204)
def delete_exam(exam_id: int, user: UserOut = Depends(require_user)):
    conn = get_connection()
    try:
        cur = conn.execute(
            "DELETE FROM exams WHERE id = ? AND user_id = ?", (exam_id, user.id)
        )
        conn.commit()
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Exam not found")
    finally:
        conn.close()