import logging
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

load_dotenv(Path(__file__).parent / ".env")

API_KEY = os.getenv("GEMINI_API_KEY", "")
MODEL = os.getenv("GEMINI_MODEL", "gemini-3.6-flash")

logger = logging.getLogger("nexus")
client = genai.Client(api_key=API_KEY) if API_KEY else None

SYSTEM_PROMPT = (
    "You are the NEXUS ONE assistant, a friendly study helper for students. "
    "Explain things in simple steps. If you are not sure about something, say so. "
    "Never claim to have done actions you cannot do."
)

app = FastAPI(title="NEXUS ONE Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)


class ChatResponse(BaseModel):
    reply: str


@app.get("/api/v1/health")
def health():
    return {
        "status": "ok",
        "service": "NEXUS ONE backend",
        "ai_configured": client is not None,
        "model": MODEL,
    }


@app.post("/api/v1/ai/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    if client is None:
        raise HTTPException(status_code=503, detail="AI key is not configured")

    try:
        response = client.models.generate_content(
            model=MODEL,
            contents=req.message.strip(),
            config=types.GenerateContentConfig(system_instruction=SYSTEM_PROMPT),
        )
        text = (response.text or "").strip()
    except Exception as error:
        logger.error("Gemini call failed: %s: %s", type(error).__name__, error)
        raise HTTPException(status_code=502, detail="The AI service returned an error")

    if text == "":
        text = "I could not produce an answer for that. Please try rephrasing."
    return ChatResponse(reply=text)