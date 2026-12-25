import hashlib
import os
import random
import smtplib
import threading
from collections import defaultdict
from datetime import datetime, timedelta
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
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
    return str(random.randint(100000, 999999))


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


def verify_otp(identifier: str, code: str) -> tuple[bool, str]:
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
        del _otp_store[key]
        return True, "OTP verified."


def _send_sync(to_email: str, code: str) -> None:
    host = os.getenv("SMTP_HOST", "smtp.gmail.com")
    port = int(os.getenv("SMTP_PORT", "587"))
    user = os.getenv("SMTP_USER", "")
    password = os.getenv("SMTP_PASSWORD", "")
    from_email = os.getenv("EMAIL_FROM", user)

    print(f"[OTP] attempt -> to={to_email} via {host}:{port} user={user}")

    if not user or not password:
        print("[OTP] FAILED: SMTP_USER or SMTP_PASSWORD missing in .env")
        return

    msg = MIMEMultipart("alternative")
    msg["Subject"] = "NEXUS ONE - Your verification code"
    msg["From"] = from_email
    msg["To"] = to_email

    text = f"""Your NEXUS ONE verification code is:

{code}

This code expires in {OTP_EXPIRY_MINUTES} minutes.
If you did not request this, ignore this email.
"""
    html = f"""<html><body style="font-family: Arial, sans-serif; background: #060504; color: #f5efe2; padding: 28px;">
<h2 style="color: #d4af37; letter-spacing: 2px;">NEXUS ONE</h2>
<p>Your verification code is:</p>
<p style="font-size: 34px; font-weight: 800; letter-spacing: 10px; color: #d4af37;">{code}</p>
<p style="color: #a8a29e;">This code expires in {OTP_EXPIRY_MINUTES} minutes.</p>
</body></html>"""

    msg.attach(MIMEText(text, "plain"))
    msg.attach(MIMEText(html, "html"))

    try:
        with smtplib.SMTP(host, port, timeout=20) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(user, password)
            server.sendmail(from_email, [to_email], msg.as_string())
        print(f"[OTP] SENT to {to_email}")
    except smtplib.SMTPAuthenticationError as e:
        print(f"[OTP] AUTH FAILED: {e}")
        print("[OTP] Fix: use a 16-char Gmail App Password, not your login password")
    except Exception as e:
        print(f"[OTP] SMTP FAILED: {type(e).__name__}: {e}")


def send_otp_email(to_email: str, code: str) -> None:
    """Send OTP email in background so API response is instant."""
    threading.Thread(target=_send_sync, args=(to_email, code), daemon=True).start()