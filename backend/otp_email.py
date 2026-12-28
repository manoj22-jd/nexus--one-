import hashlib
import json
import os
import secrets
import threading
import urllib.error
import urllib.request
from collections import defaultdict
from datetime import datetime, timedelta
from pathlib import Path
from threading import Lock

from dotenv import load_dotenv

load_dotenv(Path(__file__).parent / ".env")

_otp_store: dict = {}
_lock = Lock()
_rate_store: dict = defaultdict(list)

OTP_EXPIRY_MINUTES = 5
MAX_ATTEMPTS = 5
RATE_LIMIT = 5
RATE_WINDOW_SECONDS = 3600


def _hash(code: str) -> str:
    return hashlib.sha256(code.encode("utf-8")).hexdigest()


def check_otp_rate(identifier: str) -> None:
    key = identifier.lower()
    now = datetime.utcnow().timestamp()
    recent = [t for t in _rate_store[key] if now - t < RATE_WINDOW_SECONDS]
    _rate_store[key] = recent
    if len(recent) >= RATE_LIMIT:
        raise RuntimeError(
            "Too many OTP requests for this identifier. Please wait an hour."
        )
    _rate_store[key].append(now)


def generate_otp() -> str:
    return str(100000 + secrets.randbelow(900000))


def store_otp(identifier: str) -> str:
    check_otp_rate(identifier)
    code = generate_otp()
    with _lock:
        _otp_store[identifier.lower()] = {
            "code_hash": _hash(code),
            "expires": datetime.utcnow() + timedelta(minutes=OTP_EXPIRY_MINUTES),
            "attempts": 0,
        }
    return code


def verify_otp(identifier: str, code: str, consume: bool = True) -> tuple[bool, str]:
    key = identifier.lower()
    with _lock:
        entry = _otp_store.get(key)
        if entry is None:
            return False, "No OTP was requested for this identifier."
        if datetime.utcnow() > entry["expires"]:
            del _otp_store[key]
            return False, "The OTP has expired. Please request a new one."
        if entry["attempts"] >= MAX_ATTEMPTS:
            del _otp_store[key]
            return False, "Too many wrong attempts. Please request a new OTP."
        if entry["code_hash"] != _hash(code.strip()):
            entry["attempts"] += 1
            return False, "Incorrect OTP. Please try again."
        if consume:
            del _otp_store[key]
        return True, "OTP verified."


def _send_sync(to_email: str, code: str) -> None:
    api_key = os.getenv("BREVO_API_KEY", "").strip()
    from_email = os.getenv("EMAIL_FROM", os.getenv("SMTP_USER", "")).strip()

    if not api_key or not from_email:
        print("[OTP] FAILED: BREVO_API_KEY or EMAIL_FROM is missing", flush=True)
        raise RuntimeError("Email is not set up on the server")

    text = (
        f"Your NEXUS ONE verification code is: {code}\n\n"
        f"This code expires in {OTP_EXPIRY_MINUTES} minutes.\n"
        "If you did not request this, ignore this email."
    )
    body = json.dumps(
        {
            "sender": {"name": "NEXUS ONE", "email": from_email},
            "to": [{"email": to_email}],
            "subject": "NEXUS ONE - Your verification code",
            "textContent": text,
        }
    ).encode("utf-8")
    request = urllib.request.Request(
        "https://api.brevo.com/v3/smtp/email",
        data=body,
        headers={
            "api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(request, timeout=20):
            print(f"[OTP] SENT to {to_email}", flush=True)
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf-8", "replace")
        print(f"[OTP] BREVO FAILED: {e.code} {detail}", flush=True)
        raise RuntimeError("The email service rejected the message")
    except Exception as e:
        print(f"[OTP] SEND FAILED: {type(e).__name__}: {e}", flush=True)
        raise RuntimeError("Could not reach the email service")


def send_otp_email(to_email: str, code: str) -> None:
    """Send OTP email in background so API response is instant."""
    _send_sync(to_email, code)