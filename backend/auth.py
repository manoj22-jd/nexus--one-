import os
import re
import sqlite3
import time
from datetime import date as date_cls
from datetime import datetime, timedelta, timezone

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerifyMismatchError
from fastapi import APIRouter, Depends, Header, HTTPException, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from db import get_connection, set_current_user
from otp_email import store_otp, verify_otp, send_otp_email
from otp_sms import sms_configured, send_otp_sms

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])

hasher = PasswordHasher()
DUMMY_HASH = hasher.hash("not-a-real-password")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

TOKEN_MINUTES = 60
MAX_FAILS = 5
WINDOW_SECONDS = 300
fails: dict[str, list[float]] = {}
pending_registrations: dict[str, dict] = {}


class RegisterOtpRequest(BaseModel):
    identifier: str = Field(min_length=3, max_length=200)
    name: str = Field(min_length=1, max_length=60)
    password: str = Field(min_length=8, max_length=128)
    date_of_birth: str = Field(min_length=10, max_length=10)


class VerifyOtpRequest(BaseModel):
    identifier: str = Field(min_length=3, max_length=200)
    otp: str = Field(min_length=4, max_length=8)


class LoginDirectRequest(BaseModel):
    identifier: str = Field(min_length=3, max_length=200)
    password: str = Field(min_length=1, max_length=128)


class LoginOtpRequest(BaseModel):
    identifier: str = Field(min_length=3, max_length=200)
    password: str = Field(min_length=1, max_length=128)


class LoginVerifyOtpRequest(BaseModel):
    identifier: str = Field(min_length=3, max_length=200)
    otp: str = Field(min_length=4, max_length=8)


class ForgotOtpRequest(BaseModel):
    identifier: str = Field(min_length=3, max_length=200)


class ForgotVerifyRequest(BaseModel):
    identifier: str = Field(min_length=3, max_length=200)
    otp: str = Field(min_length=4, max_length=8)


class ForgotResetRequest(BaseModel):
    identifier: str = Field(min_length=3, max_length=200)
    otp: str = Field(min_length=4, max_length=8)
    new_password: str = Field(min_length=8, max_length=128)


class GoogleLoginRequest(BaseModel):
    credential: str = Field(min_length=20, max_length=5000)


class Toggle2FA(BaseModel):
    enabled: bool


class UserOut(BaseModel):
    id: int
    email: str | None = None
    name: str
    date_of_birth: str | None = None
    mobile: str | None = None
    email_verified: bool = False
    two_factor_enabled: bool = False


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class VerifyOtpResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


def normalize_identifier(identifier: str) -> tuple[str, str]:
    raw = identifier.strip().lower()
    if "@" in raw:
        return "email", raw
    digits = "".join(ch for ch in raw if ch.isdigit())
    return "mobile", digits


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


def user_from_row(row) -> UserOut:
    return UserOut(
        id=row["id"],
        email=row["email"],
        name=row["name"],
        date_of_birth=row["date_of_birth"],
        mobile=row["mobile"],
        email_verified=bool(row["email_verified"]),
        two_factor_enabled=bool(row["two_factor_enabled"]),
    )


def login_response(row) -> LoginResponse:
    user = user_from_row(row)
    return LoginResponse(access_token=make_token(user.id), user=user)


def _lookup_user(identifier: str):
    kind, value = normalize_identifier(identifier)
    conn = get_connection()
    try:
        if kind == "email":
            where = "lower(email) = ?"
        else:
            where = "mobile IS NOT NULL AND replace(mobile,' ','') = ?"
        return conn.execute(
            "SELECT id, email, name, password_hash, date_of_birth, mobile, "
            "email_verified, two_factor_enabled FROM users WHERE " + where,
            (value,),
        ).fetchone()
    finally:
        conn.close()


def _otp_key(identifier: str, purpose: str) -> str:
    kind, value = normalize_identifier(identifier)
    return f"{purpose}:{kind}:{value}"


def _send_otp(identifier: str, code: str) -> None:
    kind, value = normalize_identifier(identifier)
    if kind == "email":
        send_otp_email(value, code)
    else:
        if not sms_configured():
            raise RuntimeError("SMS gateway is not configured in .env")
        number = value if value.startswith("+") else "+" + value
        send_otp_sms(number, code)


def issue_code(identifier: str, purpose: str) -> None:
    try:
        code = store_otp(_otp_key(identifier, purpose))
    except RuntimeError as e:
        raise HTTPException(status_code=429, detail=str(e))
    try:
        _send_otp(identifier, code)
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Could not send code: {e}")


def check_password(identifier: str, password: str, request: Request):
    row = _lookup_user(identifier)
    host = request.client.host if request.client else "unknown"
    key = identifier.strip().lower() + "|" + host

    if too_many_fails(key):
        raise HTTPException(
            status_code=429,
            detail="Too many wrong attempts. Please wait 5 minutes and try again.",
        )

    stored_hash = row["password_hash"] if row is not None else DUMMY_HASH
    ok = False
    try:
        hasher.verify(stored_hash, password)
        ok = row is not None
    except (VerifyMismatchError, InvalidHashError):
        ok = False

    if not ok:
        record_fail(key)
        raise HTTPException(status_code=401, detail="Wrong email/mobile or password")

    fails.pop(key, None)
    return row


def check_code(identifier: str, purpose: str, code: str, consume: bool = True) -> None:
    ok, msg = verify_otp(_otp_key(identifier, purpose), code, consume=consume)
    if not ok:
        raise HTTPException(status_code=400, detail=msg)


@router.post("/register-request-otp")
def register_request_otp(req: RegisterOtpRequest):
    kind, value = normalize_identifier(req.identifier)
    if kind == "email" and not EMAIL_RE.match(value):
        raise HTTPException(status_code=400, detail="Please enter a valid email")
    if kind == "mobile" and len(value) < 7:
        raise HTTPException(status_code=400, detail="Please enter a valid mobile number")

    name = req.name.strip()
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

    if _lookup_user(req.identifier) is not None:
        raise HTTPException(status_code=409, detail="An account with these details already exists")

    key = _otp_key(req.identifier, "signup")
    pending_registrations[key] = {
        "kind": kind,
        "value": value,
        "name": name,
        "password_hash": hasher.hash(req.password),
        "date_of_birth": req.date_of_birth,
    }
    try:
        issue_code(req.identifier, "signup")
    except HTTPException:
        pending_registrations.pop(key, None)
        raise

    return {"message": "A verification code has been sent.", "channel": kind}


@router.post("/verify-otp", response_model=VerifyOtpResponse)
def verify_otp_and_register(req: VerifyOtpRequest):
    check_code(req.identifier, "signup", req.otp)
    pending = pending_registrations.pop(_otp_key(req.identifier, "signup"), None)
    if pending is None:
        raise HTTPException(status_code=400, detail="No pending registration found")

    email = pending["value"] if pending["kind"] == "email" else None
    mobile = pending["value"] if pending["kind"] == "mobile" else None
    conn = get_connection()
    try:
        cur = conn.execute(
            "INSERT INTO users (email, name, password_hash, date_of_birth, mobile, email_verified) VALUES (?, ?, ?, ?, ?, 1)",
            (email, pending["name"], pending["password_hash"], pending["date_of_birth"], mobile),
        )
        conn.commit()
        user = UserOut(
            id=cur.lastrowid,
            email=email,
            name=pending["name"],
            date_of_birth=pending["date_of_birth"],
            mobile=mobile,
            email_verified=True,
        )
        return VerifyOtpResponse(access_token=make_token(user.id), user=user)
    finally:
        conn.close()


@router.post("/login")
def login_direct(req: LoginDirectRequest, request: Request):
    row = check_password(req.identifier, req.password, request)
    if row["two_factor_enabled"]:
        issue_code(req.identifier, "login")
        return JSONResponse(
            status_code=202,
            content={"otp_required": True, "message": "Two-factor code sent."},
        )
    return login_response(row)


@router.post("/login-request-otp")
def login_request_otp(req: LoginOtpRequest, request: Request):
    check_password(req.identifier, req.password, request)
    issue_code(req.identifier, "login")
    kind, _ = normalize_identifier(req.identifier)
    return {"otp_required": True, "channel": kind, "message": "Verification code sent."}


@router.post("/login-verify-otp", response_model=LoginResponse)
def login_verify_otp(req: LoginVerifyOtpRequest):
    check_code(req.identifier, "login", req.otp)
    row = _lookup_user(req.identifier)
    if row is None:
        raise HTTPException(status_code=401, detail="Account not found")
    return login_response(row)


@router.post("/google")
def google_login(req: GoogleLoginRequest):
    from google.auth.transport import requests as google_requests
    from google.oauth2 import id_token

    client_id = os.getenv("GOOGLE_CLIENT_ID", "")
    if not client_id:
        raise HTTPException(status_code=503, detail="Google sign-in is not configured")
    try:
        info = id_token.verify_oauth2_token(req.credential, google_requests.Request(), client_id)
    except Exception:
        raise HTTPException(status_code=401, detail="Google sign-in failed. Please try again.")

    email = str(info.get("email", "")).lower()
    trusted = email.endswith("@gmail.com") or bool(info.get("hd"))
    if not info.get("email_verified") or not trusted:
        raise HTTPException(status_code=400, detail="Please sign up with email and password instead.")

    row = _lookup_user(email)
    if row is None:
        name = (info.get("name") or email.split("@")[0])[:60]
        conn = get_connection()
        try:
            # Random password: the person signs in with Google, or uses "Forgot password".
            conn.execute(
                "INSERT INTO users (email, name, password_hash, date_of_birth, mobile, email_verified) VALUES (?, ?, ?, ?, ?, 1)",
                (email, name, hasher.hash(os.urandom(32).hex()), "", None),
            )
            conn.commit()
        finally:
            conn.close()
        row = _lookup_user(email)

    if row["two_factor_enabled"]:
        issue_code(email, "login")
        return JSONResponse(status_code=202, content={"otp_required": True, "email": email})
    return login_response(row)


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
            "SELECT id, email, name, date_of_birth, mobile, email_verified, two_factor_enabled FROM users WHERE id = ?",
            (user_id,),
        ).fetchone()
    finally:
        conn.close()

    if row is None:
        raise HTTPException(status_code=401, detail="Not signed in")
    return user_from_row(row)


async def require_user(authorization: str | None = Header(default=None)) -> UserOut:
    user = await run_in_threadpool(me, authorization)
    set_current_user(user.id)
    return user


@router.post("/forgot-request-otp")
def forgot_request_otp(req: ForgotOtpRequest):
    if _lookup_user(req.identifier) is None:
        raise HTTPException(status_code=404, detail="No account found")
    issue_code(req.identifier, "reset")
    kind, _ = normalize_identifier(req.identifier)
    return {"ok": True, "channel": kind, "message": "Reset code sent."}


@router.post("/forgot-verify-otp")
def forgot_verify_otp(req: ForgotVerifyRequest):
    if _lookup_user(req.identifier) is None:
        raise HTTPException(status_code=404, detail="No account found")
    check_code(req.identifier, "reset", req.otp, consume=False)
    return {"ok": True, "message": "Reset code verified."}


@router.post("/forgot-reset-password")
def forgot_reset_password(req: ForgotResetRequest):
    row = _lookup_user(req.identifier)
    if row is None:
        raise HTTPException(status_code=404, detail="No account found")
    check_code(req.identifier, "reset", req.otp)

    conn = get_connection()
    try:
        conn.execute(
            "UPDATE users SET password_hash = ? WHERE id = ?",
            (hasher.hash(req.new_password), row["id"]),
        )
        conn.commit()
    finally:
        conn.close()
    return {"ok": True, "message": "Password updated."}


@router.post("/toggle-2fa")
def toggle_2fa(req: Toggle2FA, user=Depends(require_user)):
    conn = get_connection()
    try:
        conn.execute(
            "UPDATE users SET two_factor_enabled = ? WHERE id = ?",
            (1 if req.enabled else 0, user.id),
        )
        conn.commit()
    finally:
        conn.close()
    return {"ok": True, "two_factor_enabled": req.enabled}