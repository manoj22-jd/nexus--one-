import os
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from db import get_connection
from auth import require_user

router = APIRouter(prefix="/api/v1/billing", tags=["billing"])

RAZORPAY_KEY = os.getenv("RAZORPAY_KEY_ID", "")
RAZORPAY_SECRET = os.getenv("RAZORPAY_KEY_SECRET", "")


class CreateOrder(BaseModel):
    amount: int = Field(ge=100)
    plan: str = Field(min_length=1, max_length=50)


@router.post("/order")
def create_order(req: CreateOrder, user=Depends(require_user)):
    if not RAZORPAY_KEY or not RAZORPAY_SECRET:
        raise HTTPException(status_code=503, detail="Payments not configured")
    import razorpay
    client = razorpay.Client(auth=(RAZORPAY_KEY, RAZORPAY_SECRET))
    order = client.order.create({
        "amount": req.amount,
        "currency": "INR",
        "receipt": f"user_{user.id}_{req.plan}",
        "notes": {"user_id": str(user.id), "plan": req.plan},
    })
    return {"order_id": order["id"], "amount": order["amount"], "key": RAZORPAY_KEY}


class VerifyPayment(BaseModel):
    order_id: str
    payment_id: str
    signature: str
    plan: str = Field(min_length=1, max_length=50)


@router.post("/verify")
def verify_payment(req: VerifyPayment, user=Depends(require_user)):
    if not RAZORPAY_KEY or not RAZORPAY_SECRET:
        raise HTTPException(status_code=503, detail="Payments not configured")
    import razorpay
    client = razorpay.Client(auth=(RAZORPAY_KEY, RAZORPAY_SECRET))
    try:
        client.utility.verify_payment_signature({
            "razorpay_order_id": req.order_id,
            "razorpay_payment_id": req.payment_id,
            "razorpay_signature": req.signature,
        })
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid payment signature")

    conn = get_connection()
    try:
        conn.execute("UPDATE users SET plan = ? WHERE id = ?", (req.plan, user.id))
        conn.commit()
    finally:
        conn.close()
    return {"ok": True, "plan": req.plan}