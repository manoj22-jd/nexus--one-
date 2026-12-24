import os
import re
import sqlite3
import time
from datetime import date as date_cls
from datetime import datetime, timedelta, timezone

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerifyMismatchError
from fastapi import APIRouter, Header, HTTPException, Request
from pydantic import BaseModel, Field

from db import get_connection
from otp_email import store_otp, verify_otp, send_otp_email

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


class RegisterOtpRequest(BaseModel):
    email: str = Field(max_length=200)
    name: str = Field(min_length=1, max_length=60)
    password: str = Field(min_length=8, max_length=128)
    date_of_birth: str = Field(min_length=10, max_length=10)


class VerifyOtpRequest(BaseModel):
    email: str = Field(max_length=200)
    otp: str = Field(min_length=4, max_length=8)


class LoginRequest(BaseModel):
    email: str = Field(max_length=200)
    password: str = Field(min_length=1, max_length=128)


class LoginOtpRequest(BaseModel):
    email: str = Field(max_length=200)
    password: str = Field(min_length=1, max_length=128)


class LoginVerifyOtpRequest(BaseModel):
    email: str = Field(max_length=200)
    otp: str = Field(min_length=4, max_length=8)


class UserOut(BaseModel):
    id: int
    email: str
    name: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class VerifyOtpResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


pending_registrations: dict[str, dict] = {}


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


@router.post("/register-request-otp")
def register_request_otp(req: RegisterOtpRequest):
    email = req.email.strip().lower()
    name = req.name.strip()

    if not EMAIL_RE.match(email):
        raise HTTPException(status_code=400, detail="Please enter a valid email")
    if name == "":
        raise HTTPException(status_code=400, detail="Please enter your name")

    try:
        dob = date_cls.fromisoformat(req.date_of_birth)
    except ValueError:
        raise HTTPException(status_code=400, detail="Please enter a valid date of birth")

    today = date_cls.today()
    age = today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))
    if age < 13:
        raise HTTPException(status_code=400, detail="You must be at least 13 years old")

    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT id FROM users WHERE email = ?", (email,)
        ).fetchone()
    finally:
        conn.close()
    if row is not None:
        raise HTTPException(
            status_code=409, detail="An account with this email already exists"
        )

    pending_registrations[email] = {
        "name": name,
        "password_hash": hasher.hash(req.password),
        "date_of_birth": req.date_of_birth,
    }

    code = store_otp(email)
    try:
        send_otp_email(email, code)
    except Exception:
        pending_registrations.pop(email, None)
        raise HTTPException(
            status_code=500, detail="Could not send the verification email"
        )

    return {
        "message": "A verification code has been sent to your email.",
        "email": email,
    }


@router.post("/verify-otp", response_model=VerifyOtpResponse)
def verify_otp_and_register(req: VerifyOtpRequest):
    email = req.email.strip().lower()

    ok, msg = verify_otp(email, req.otp)
    if not ok:
        raise HTTPException(status_code=400, detail=msg)

    pending = pending_registrations.pop(email, None)
    if pending is None:
        raise HTTPException(
            status_code=400,
            detail="No pending registration found. Please start over.",
        )

    conn = get_connection()
    try:
        try:
            cur = conn.execute(
                "INSERT INTO users (email, name, password_hash, date_of_birth) VALUES (?, ?, ?, ?)",
                (
                    email,
                    pending["name"],
                    pending["password_hash"],
                    pending["date_of_birth"],
                ),
            )
            conn.commit()
        except sqlite3.IntegrityError:
            raise HTTPException(
                status_code=409, detail="An account with this email already exists"
            )

        user = UserOut(id=cur.lastrowid, email=email, name=pending["name"])
        token = make_token(user.id)
        return VerifyOtpResponse(access_token=token, user=user)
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


@router.post("/login-request-otp")
def login_request_otp(req: LoginOtpRequest, request: Request):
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

    code = store_otp(email)
    send_otp_email(email, code)
    return {
        "otp_required": True,
        "email": email,
        "message": "Verification code sent to your email.",
    }


@router.post("/login-verify-otp", response_model=LoginResponse)
def login_verify_otp(req: LoginVerifyOtpRequest):
    email = req.email.strip().lower()
    ok, msg = verify_otp(email, req.otp)
    if not ok:
        raise HTTPException(status_code=400, detail=msg)

    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT id, email, name FROM users WHERE email = ?",
            (email,),
        ).fetchone()
    finally:
        conn.close()

    if row is None:
        raise HTTPException(status_code=401, detail="Account not found")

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
        raise HTTPException(
            status_code=401, detail="Sign-in expired. Please sign in again."
        )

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