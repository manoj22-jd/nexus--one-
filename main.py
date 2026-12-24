from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import ollama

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
    return {"status": "ok", "service": "NEXUS ONE backend"}


@app.post("/api/v1/ai/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    text = req.message.strip()
    try:
        result = ollama.chat(
            model="llama3.2",
            messages=[
                {
                    "role": "system",
                    "content": "You are the NEXUS ONE assistant, a helpful AI for a student named Manoj. Keep answers short, clear and practical.",
                },
                {"role": "user", "content": text},
            ],
        )
        reply = result["message"]["content"]
    except Exception as e:
        reply = f"The AI model could not be reached ({e}). Is Ollama running?"
    return ChatResponse(reply=reply)