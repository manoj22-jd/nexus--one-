import os
import re
import sqlite3
import time
from datetime import datetime, timedelta, timezone

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerifyMismatchError
from fastapi import APIRouter, Header, HTTPException, Request
from pydantic import BaseModel, Field

from db import get_connection

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])

hasher = PasswordHasher()
DUMMY_HASH = hasher.hash("not-a-real-password")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

TOKEN_MINUTES = 60
MAX_FAILS = 5
WINDOW_SECONDS = 300
fails: dict[str, list[float]] = {}


class RegisterRequest(BaseModel):
    email: str = Field(max_length=200)
    name: str = Field(min_length=1, max_length=60)
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: str = Field(max_length=200)
    password: str = Field(min_length=1, max_length=128)


class UserOut(BaseModel):
    id: int
    email: str
    name: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


def get_secret() -> str:
    secret = os.getenv("JWT_SECRET", "")
    if len(secret) < 32:
        raise HTTPException(status_code=503, detail="Sign-in is not configured")
    return secret


def make_token(user_id: int) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "iat": now,
        "exp": now + timedelta(minutes=TOKEN_MINUTES),
    }
    return jwt.encode(payload, get_secret(), algorithm="HS256")


def too_many_fails(key: str) -> bool:
    now = time.time()
    recent = [t for t in fails.get(key, []) if now - t < WINDOW_SECONDS]
    fails[key] = recent
    return len(recent) >= MAX_FAILS


def record_fail(key: str) -> None:
    fails.setdefault(key, []).append(time.time())


@router.post("/register", response_model=UserOut, status_code=201)
def register(req: RegisterRequest):
    email = req.email.strip().lower()
    name = req.name.strip()

    if not EMAIL_RE.match(email):
        raise HTTPException(status_code=400, detail="Please enter a valid email")
    if name == "":
        raise HTTPException(status_code=400, detail="Please enter your name")

    password_hash = hasher.hash(req.password)

    conn = get_connection()
    try:
        try:
            cur = conn.execute(
                "INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)",
                (email, name, password_hash),
            )
            conn.commit()
        except sqlite3.IntegrityError:
            raise HTTPException(
                status_code=409, detail="An account with this email already exists"
            )
        return UserOut(id=cur.lastrowid, email=email, name=name)
    finally:
        conn.close()


@router.post("/login", response_model=LoginResponse)
def login(req: LoginRequest, request: Request):
    email = req.email.strip().lower()
    host = request.client.host if request.client else "unknown"
    key = email + "|" + host

    if too_many_fails(key):
        raise HTTPException(
            status_code=429,
            detail="Too many wrong attempts. Please wait 5 minutes and try again.",
        )

    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT id, email, name, password_hash FROM users WHERE email = ?",
            (email,),
        ).fetchone()
    finally:
        conn.close()

    stored_hash = row["password_hash"] if row is not None else DUMMY_HASH
    ok = False
    try:
        hasher.verify(stored_hash, req.password)
        ok = row is not None
    except (VerifyMismatchError, InvalidHashError):
        ok = False

    if not ok:
        record_fail(key)
        raise HTTPException(status_code=401, detail="Wrong email or password")

    fails.pop(key, None)
    user = UserOut(id=row["id"], email=row["email"], name=row["name"])
    return LoginResponse(access_token=make_token(user.id), user=user)


@router.get("/me", response_model=UserOut)
def me(authorization: str | None = Header(default=None)):
    if authorization is None or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Not signed in")

    token = authorization[7:].strip()
    try:
        data = jwt.decode(token, get_secret(), algorithms=["HS256"])
        user_id = int(data["sub"])
    except (jwt.PyJWTError, KeyError, ValueError):
        raise HTTPException(status_code=401, detail="Sign-in expired. Please sign in again.")

    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT id, email, name FROM users WHERE id = ?", (user_id,)
        ).fetchone()
    finally:
        conn.close()

    if row is None:
        raise HTTPException(status_code=401, detail="Not signed in")
    return UserOut(id=row["id"], email=row["email"], name=row["name"])


def require_user(authorization: str | None = Header(default=None)) -> UserOut:
    return me(authorization)