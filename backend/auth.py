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
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from db import get_connection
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


def normalize_identifier(identifier: str) -> tuple[str, str]:
    raw = identifier.strip().lower()
    if "@" in raw:
        return "email", raw
    digits = "".join(ch for ch in raw if ch.isdigit())
    return "mobile", digits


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


def _lookup_user(identifier: str):
    kind, value = normalize_identifier(identifier)
    conn = get_connection()
    try:
        if kind == "email":
            return conn.execute(
                "SELECT id, email, name, password_hash, date_of_birth, mobile, email_verified, two_factor_enabled FROM users WHERE lower(email) = ?",
                (value,),
            ).fetchone()
        return conn.execute(
            "SELECT id, email, name, password_hash, date_of_birth, mobile, email_verified, two_factor_enabled FROM users WHERE mobile IS NOT NULL AND replace(mobile,' ','') = ?",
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

    conn = get_connection()
    try:
        if kind == "email":
            row = conn.execute(
                "SELECT id FROM users WHERE lower(email) = ?", (value,)
            ).fetchone()
        else:
            row = conn.execute(
                "SELECT id FROM users WHERE mobile IS NOT NULL AND replace(mobile,' ','') = ?",
                (value,),
            ).fetchone()
    finally:
        conn.close()
    if row is not None:
        raise HTTPException(status_code=409, detail="An account with these details already exists")

    try:
        key = _otp_key(req.identifier, "signup")
        code = store_otp(key)
    except RuntimeError as e:
        raise HTTPException(status_code=429, detail=str(e))

    pending_registrations[key] = {
        "kind": kind,
        "value": value,
        "name": name,
        "password_hash": hasher.hash(req.password),
        "date_of_birth": req.date_of_birth,
    }

    try:
        _send_otp(req.identifier, code)
    except Exception as e:
        pending_registrations.pop(key, None)
        raise HTTPException(status_code=500, detail=f"Could not send code: {e}")

    return {"message": "A verification code has been sent.", "channel": kind}


@router.post("/verify-otp", response_model=VerifyOtpResponse)
def verify_otp_and_register(req: VerifyOtpRequest):
    key = _otp_key(req.identifier, "signup")
    ok, msg = verify_otp(key, req.otp)
    if not ok:
        raise HTTPException(status_code=400, detail=msg)

    pending = pending_registrations.pop(key, None)
    if pending is None:
        raise HTTPException(status_code=400, detail="No pending registration found")

    conn = get_connection()
    try:
        email = pending["value"] if pending["kind"] == "email" else None
        mobile = pending["value"] if pending["kind"] == "mobile" else None
        cur = conn.execute(
            "INSERT INTO users (email, name, password_hash, date_of_birth, mobile, email_verified) VALUES (?, ?, ?, ?, ?, 1)",
            (
                email,
                pending["name"],
                pending["password_hash"],
                pending["date_of_birth"],
                mobile,
            ),
        )
        conn.commit()
        user = UserOut(
            id=cur.lastrowid,
            email=email,
            name=pending["name"],
            date_of_birth=pending["date_of_birth"],
            mobile=mobile,
            email_verified=True,
            two_factor_enabled=False,
        )
        return VerifyOtpResponse(access_token=make_token(user.id), user=user)
    finally:
        conn.close()


@router.post("/login")
def login_direct(req: LoginDirectRequest, request: Request):
    row = _lookup_user(req.identifier)
    host = request.client.host if request.client else "unknown"
    key = req.identifier.strip().lower() + "|" + host

    if too_many_fails(key):
        raise HTTPException(
            status_code=429,
            detail="Too many wrong attempts. Please wait 5 minutes and try again.",
        )

    stored_hash = row["password_hash"] if row is not None else DUMMY_HASH
    ok = False
    try:
        hasher.verify(stored_hash, req.password)
        ok = row is not None
    except (VerifyMismatchError, InvalidHashError):
        ok = False

    if not ok:
        record_fail(key)
        raise HTTPException(status_code=401, detail="Wrong email/mobile or password")

    fails.pop(key, None)

    if row["two_factor_enabled"]:
        otp_key = _otp_key(req.identifier, "login")
        try:
            code = store_otp(otp_key)
            _send_otp(req.identifier, code)
        except Exception as e:
            raise HTTPException(status_code=503, detail=f"Could not send code: {e}")
        return JSONResponse(
            status_code=202,
            content={"otp_required": True, "message": "Two-factor code sent."},
        )

    user = UserOut(
        id=row["id"],
        email=row["email"],
        name=row["name"],
        date_of_birth=row["date_of_birth"],
        mobile=row["mobile"],
        email_verified=bool(row["email_verified"]),
        two_factor_enabled=bool(row["two_factor_enabled"]),
    )
    return LoginResponse(access_token=make_token(user.id), user=user)


@router.post("/login-request-otp")
def login_request_otp(req: LoginOtpRequest, request: Request):
    row = _lookup_user(req.identifier)
    host = request.client.host if request.client else "unknown"
    key = req.identifier.strip().lower() + "|" + host

    if too_many_fails(key):
        raise HTTPException(status_code=429, detail="Too many wrong attempts. Wait 5 minutes.")

    stored_hash = row["password_hash"] if row is not None else DUMMY_HASH
    ok = False
    try:
        hasher.verify(stored_hash, req.password)
        ok = row is not None
    except (VerifyMismatchError, InvalidHashError):
        ok = False

    if not ok:
        record_fail(key)
        raise HTTPException(status_code=401, detail="Wrong identifier or password")

    fails.pop(key, None)
    otp_key = _otp_key(req.identifier, "login")
    try:
        code = store_otp(otp_key)
    except RuntimeError as e:
        raise HTTPException(status_code=429, detail=str(e))

    try:
        _send_otp(req.identifier, code)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Could not send code: {e}")

    kind, _ = normalize_identifier(req.identifier)
    return {"otp_required": True, "channel": kind, "message": "Verification code sent."}


@router.post("/login-verify-otp", response_model=LoginResponse)
def login_verify_otp(req: LoginVerifyOtpRequest):
    key = _otp_key(req.identifier, "login")
    ok, msg = verify_otp(key, req.otp)
    if not ok:
        raise HTTPException(status_code=400, detail=msg)

    row = _lookup_user(req.identifier)
    if row is None:
        raise HTTPException(status_code=401, detail="Account not found")

    user = UserOut(
        id=row["id"],
        email=row["email"],
        name=row["name"],
        date_of_birth=row["date_of_birth"],
        mobile=row["mobile"],
        email_verified=bool(row["email_verified"]),
        two_factor_enabled=bool(row["two_factor_enabled"]),
    )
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
            "SELECT id, email, name, date_of_birth, mobile, email_verified, two_factor_enabled FROM users WHERE id = ?",
            (user_id,),
        ).fetchone()
    finally:
        conn.close()

    if row is None:
        raise HTTPException(status_code=401, detail="Not signed in")
    return UserOut(
        id=row["id"],
        email=row["email"],
        name=row["name"],
        date_of_birth=row["date_of_birth"],
        mobile=row["mobile"],
        email_verified=bool(row["email_verified"]),
        two_factor_enabled=bool(row["two_factor_enabled"]),
    )


def require_user(authorization: str | None = Header(default=None)) -> UserOut:
    user = me(authorization)
    try:
        from db import set_current_user
        set_current_user(user.id)
    except Exception:
        pass
    return user


@router.post("/forgot-request-otp")
def forgot_request_otp(req: ForgotOtpRequest):
    row = _lookup_user(req.identifier)
    if row is None:
        raise HTTPException(status_code=404, detail="No account found")

    otp_key = _otp_key(req.identifier, "reset")
    try:
        code = store_otp(otp_key)
    except RuntimeError as e:
        raise HTTPException(status_code=429, detail=str(e))

    try:
        _send_otp(req.identifier, code)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Could not send code: {e}")

    kind, _ = normalize_identifier(req.identifier)
    return {"ok": True, "channel": kind, "message": "Reset code sent."}


@router.post("/forgot-verify-otp")
def forgot_verify_otp(req: ForgotVerifyRequest):
    row = _lookup_user(req.identifier)
    if row is None:
        raise HTTPException(status_code=404, detail="No account found")
    ok, msg = verify_otp(_otp_key(req.identifier, "reset"), req.otp, consume=False)
    if not ok:
        raise HTTPException(status_code=400, detail=msg)
    return {"ok": True, "message": "Reset code verified."}


@router.post("/forgot-reset-password")
def forgot_reset_password(req: ForgotResetRequest):
    row = _lookup_user(req.identifier)
    if row is None:
        raise HTTPException(status_code=404, detail="No account found")
    ok, msg = verify_otp(_otp_key(req.identifier, "reset"), req.otp)
    if not ok:
        raise HTTPException(status_code=400, detail=msg)

    new_hash = hasher.hash(req.new_password)
    conn = get_connection()
    try:
        conn.execute(
            "UPDATE users SET password_hash = ? WHERE id = ?",
            (new_hash, row["id"]),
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