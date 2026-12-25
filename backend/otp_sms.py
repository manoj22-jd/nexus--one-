import os
import threading
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).parent / ".env")


def sms_configured() -> bool:
    return bool(
        os.getenv("TWILIO_ACCOUNT_SID")
        and os.getenv("TWILIO_AUTH_TOKEN")
        and os.getenv("TWILIO_FROM_NUMBER")
    )


def _send_sync(to_mobile: str, code: str) -> None:
    if not sms_configured():
        print("[OTP-SMS] FAILED: Twilio env variables missing")
        return
    try:
        from twilio.rest import Client
    except ImportError:
        print("[OTP-SMS] FAILED: twilio package not installed")
        return

    try:
        client = Client(
            os.getenv("TWILIO_ACCOUNT_SID"), os.getenv("TWILIO_AUTH_TOKEN")
        )
        client.messages.create(
            body=f"Your NEXUS ONE verification code is {code}. Expires in 5 minutes.",
            from_=os.getenv("TWILIO_FROM_NUMBER"),
            to=to_mobile,
        )
        print(f"[OTP-SMS] SENT to {to_mobile}")
    except Exception as e:
        print(f"[OTP-SMS] FAILED: {type(e).__name__}: {e}")


def send_otp_sms(to_mobile: str, code: str) -> None:
    threading.Thread(target=_send_sync, args=(to_mobile, code), daemon=True).start()