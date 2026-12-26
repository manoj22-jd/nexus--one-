from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from db import get_connection
from auth import require_user

router = APIRouter(prefix="/api/v1/dna", tags=["dna"])


class DnaIn(BaseModel):
    skills: str = Field(default="", max_length=2000)
    interests: str = Field(default="", max_length=2000)
    strengths: str = Field(default="", max_length=2000)
    goals: str = Field(default="", max_length=2000)


@router.get("")
def get_dna(user=Depends(require_user)):
    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT skills, interests, strengths, goals FROM dna_profiles WHERE user_id = ?",
            (user.id,),
        ).fetchone()
        if row is None:
            return {"skills": "", "interests": "", "strengths": "", "goals": ""}
        return {
            "skills": row["skills"],
            "interests": row["interests"],
            "strengths": row["strengths"],
            "goals": row["goals"],
        }
    finally:
        conn.close()


@router.post("")
def save_dna(payload: DnaIn, user=Depends(require_user)):
    conn = get_connection()
    try:
        conn.execute(
            """
            INSERT INTO dna_profiles (user_id, skills, interests, strengths, goals)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(user_id) DO UPDATE SET
                skills = excluded.skills,
                interests = excluded.interests,
                strengths = excluded.strengths,
                goals = excluded.goals
            """,
            (user.id, payload.skills, payload.interests, payload.strengths, payload.goals),
        )
        conn.commit()
    finally:
        conn.close()
    return {"ok": True}


@router.post("/analyze")
def analyze_dna(user=Depends(require_user)):
    from main import ask_gemini
    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT skills, interests, strengths, goals FROM dna_profiles WHERE user_id = ?",
            (user.id,),
        ).fetchone()
    finally:
        conn.close()
    if row is None:
        return {"analysis": "Save your profile first."}
    prompt = (
        "Analyze this student's learning DNA and give practical advice.\n"
        f"Skills: {row['skills']}\n"
        f"Interests: {row['interests']}\n"
        f"Strengths: {row['strengths']}\n"
        f"Goals: {row['goals']}\n\n"
        "Give 4 to 6 short bullet points: suggested learning paths, projects, and next steps. Plain text only."
    )
    return {"analysis": ask_gemini(prompt)}