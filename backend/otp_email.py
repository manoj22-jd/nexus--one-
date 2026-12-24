import os
import random
import smtplib
import threading
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime, timedelta
from threading import Lock

# In-memory OTP store: { email: { "code": "123456", "expires": datetime, "attempts": 0 } }
_otp_store: dict = {}
_lock = Lock()

OTP_EXPIRY_MINUTES = 10
MAX_ATTEMPTS = 5


def generate_otp() -> str:
    return str(random.randint(100000, 999999))


def store_otp(email: str) -> str:
    code = generate_otp()
    with _lock:
        _otp_store[email.lower()] = {
            "code": code,
            "expires": datetime.utcnow() + timedelta(minutes=OTP_EXPIRY_MINUTES),
            "attempts": 0,
        }
    return code


def verify_otp(email: str, code: str) -> tuple[bool, str]:
    key = email.lower()
    with _lock:
        entry = _otp_store.get(key)
        if entry is None:
            return False, "No OTP was requested for this email."
        if datetime.utcnow() > entry["expires"]:
            del _otp_store[key]
            return False, "The OTP has expired. Please request a new one."
        if entry["attempts"] >= MAX_ATTEMPTS:
            del _otp_store[key]
            return False, "Too many wrong attempts. Please request a new OTP."
        if entry["code"] != code.strip():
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

    if not user or not password:
        print("OTP email skipped: SMTP credentials are not configured in .env")
        return

    msg = MIMEMultipart("alternative")
    msg["Subject"] = "NEXUS ONE - Your verification code"
    msg["From"] = from_email
    msg["To"] = to_email

    text = f"""Your NEXUS ONE verification code is:

{code}

This code expires in {OTP_EXPIRY_MINUTES} minutes.
If you did not request this, you can ignore this email.
"""
    html = f"""<html><body style="font-family: sans-serif; background: #05030c; color: #e6fffa; padding: 24px;">
<h2 style="color: #00f5d4;">NEXUS ONE</h2>
<p>Your verification code is:</p>
<p style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #ffb703;">{code}</p>
<p style="color: #888;">Expires in {OTP_EXPIRY_MINUTES} minutes.</p>
</body></html>"""

    msg.attach(MIMEText(text, "plain"))
    msg.attach(MIMEText(html, "html"))

    with smtplib.SMTP(host, port, timeout=20) as server:
        server.ehlo()
        server.starttls()
        server.ehlo()
        server.login(user, password)
        server.sendmail(from_email, [to_email], msg.as_string())


def send_otp_email(to_email: str, code: str) -> None:
    """Send the OTP in a background thread so the API responds instantly."""
    threading.Thread(target=_send_sync, args=(to_email, code), daemon=True).start()