from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_health():
    r = client.get("/api/v1/health")
    assert r.status_code == 200
    data = r.json()
    assert data["status"] == "ok"
    assert "ai_configured" in data


def test_auth_requires_signin():
    r = client.get("/api/v1/tasks")
    assert r.status_code == 401


def test_register_otp_requires_identifier():
    r = client.post("/api/v1/auth/register-request-otp", json={})
    assert r.status_code in (400, 422)


def test_chat_requires_signin():
    r = client.post("/api/v1/ai/chat", json={"message": "hi"})
    assert r.status_code in (401, 429)