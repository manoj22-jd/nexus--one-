import io
import logging
import wave

from fastapi import APIRouter, Depends, HTTPException, Response
from google.genai import types
from pydantic import BaseModel, Field

from auth import require_user

router = APIRouter(prefix="/api/v1/voice", tags=["voice"])


class SpeakRequest(BaseModel):
    text: str = Field(min_length=1, max_length=1500)


@router.post("/speak")
def speak(req: SpeakRequest, user=Depends(require_user)):
    from main import check_rate, client

    check_rate(user.id)
    if client is None:
        raise HTTPException(status_code=503, detail="AI key is not configured")
    voice = types.PrebuiltVoiceConfig(voice_name="Kore")
    try:
        result = client.models.generate_content(
            model="gemini-3.8-flash-lite-tts",
            contents=req.text,
            config=types.GenerateContentConfig(
                response_modalities=["AUDIO"],
                speech_config=types.SpeechConfig(
                    voice_config=types.VoiceConfig(prebuilt_voice_config=voice)
                ),
            ),
        )
        audio = result.candidates[0].content.parts[0].inline_data.data
    except Exception as error:
        logging.getLogger("nexus").error("Voice failed: %s", error)
        raise HTTPException(status_code=502, detail="Voice is not available right now")
    if not audio.startswith(b"RIFF"):
        buffer = io.BytesIO()
        with wave.open(buffer, "wb") as out:
            out.setnchannels(1)
            out.setsampwidth(2)
            out.setframerate(24000)
            out.writeframes(audio)
        audio = buffer.getvalue()
    return Response(content=audio, media_type="audio/wav")
