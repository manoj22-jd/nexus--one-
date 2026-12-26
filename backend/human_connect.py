from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from db import get_connection
from auth import require_user

router = APIRouter(prefix="/api/v1/connect", tags=["connect"])


class ProfileIn(BaseModel):
    role: str = Field(min_length=1, max_length=100)
    skills: str = Field(default="", max_length=1000)
    looking_for: str = Field(default="", max_length=1000)


@router.post("/profile")
def save_profile(p: ProfileIn, user=Depends(require_user)):
    conn = get_connection()
    try:
        conn.execute(
            """
            INSERT INTO connect_profiles (user_id, role, skills, looking_for)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(user_id) DO UPDATE SET
              role = excluded.role, skills = excluded.skills, looking_for = excluded.looking_for
            """,
            (user.id, p.role, p.skills, p.looking_for),
        )
        conn.commit()
        return {"ok": True}
    finally:
        conn.close()


@router.get("/matches")
def matches(user=Depends(require_user)):
    conn = get_connection()
    try:
        me = conn.execute(
            "SELECT role, skills, looking_for FROM connect_profiles WHERE user_id = ?",
            (user.id,),
        ).fetchone()
        if me is None:
            return {"matches": [], "note": "Save your profile first."}
        other_role = "mentor" if me["role"] == "student" else "student"
        rows = conn.execute(
            """
            SELECT u.name, p.role, p.skills, p.looking_for
            FROM connect_profiles p JOIN users u ON u.id = p.user_id
            WHERE p.role = ? AND p.user_id != ?
            """,
            (other_role, user.id),
        ).fetchall()
        results = []
        my_words = set((me["looking_for"] + " " + me["skills"]).lower().split())
        for r in rows:
            their_words = set((r["skills"] + " " + r["looking_for"]).lower().split())
            overlap = len(my_words & their_words)
            results.append(
                {
                    "name": r["name"],
                    "role": r["role"],
                    "skills": r["skills"],
                    "looking_for": r["looking_for"],
                    "score": overlap,
                }
            )
        results.sort(key=lambda x: x["score"], reverse=True)
        return {"matches": results[:10], "note": ""}
    finally:
        conn.close()