import os
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from db import get_connection
from auth import require_user

router = APIRouter(prefix="/api/v1/billing", tags=["billing"])

RAZORPAY_KEY = os.getenv("RAZORPAY_KEY_ID", "")
RAZORPAY_SECRET = os.getenv("RAZORPAY_KEY_SECRET", "")
PRICES = {"pro": 9900}  # in paise; only the server decides the price


class CreateOrder(BaseModel):
    plan: str


class VerifyPayment(BaseModel):
    order_id: str
    payment_id: str
    signature: str


def razorpay_client():
    if not RAZORPAY_KEY or not RAZORPAY_SECRET:
        raise HTTPException(status_code=503, detail="Payments are not configured yet.")
    import razorpay
    return razorpay.Client(auth=(RAZORPAY_KEY, RAZORPAY_SECRET))


@router.post("/order")
def create_order(req: CreateOrder, user=Depends(require_user)):
    if req.plan not in PRICES:
        raise HTTPException(status_code=400, detail="Unknown plan")
    try:
        order = razorpay_client().order.create({
            "amount": PRICES[req.plan],
            "currency": "INR",
            "receipt": f"user_{user.id}_{req.plan}",
            "notes": {"user_id": str(user.id), "plan": req.plan},
        })
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=502, detail="Could not start the payment.")
    return {"order_id": order["id"], "amount": order["amount"], "key": RAZORPAY_KEY}


@router.post("/verify")
def verify_payment(req: VerifyPayment, user=Depends(require_user)):
    client = razorpay_client()
    try:
        client.utility.verify_payment_signature({
            "razorpay_order_id": req.order_id,
            "razorpay_payment_id": req.payment_id,
            "razorpay_signature": req.signature,
        })
        order = client.order.fetch(req.order_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Could not verify the payment.")

    notes = order.get("notes") or {}
    plan = notes.get("plan")
    if (
        notes.get("user_id") != str(user.id)
        or plan not in PRICES
        or order.get("amount") != PRICES[plan]
        or order.get("status") != "paid"
    ):
        raise HTTPException(status_code=400, detail="Payment does not match this account or is not complete.")

    conn = get_connection()
    try:
        conn.execute("UPDATE users SET plan = ? WHERE id = ?", (plan, user.id))
        conn.commit()
    finally:
        conn.close()
    return {"ok": True, "plan": plan}