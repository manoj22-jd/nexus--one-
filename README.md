# NEXUS ONE — Universal AI Ecosystem

A full-stack AI study platform for students.
Live: https://nexus-one-ten-theta.vercel.app

## Features

- Sign up / Sign in — email OTP at sign-up, email + password login, forgot-password with OTP
- 7 modules — NEXUS (AI tutor), LIFE OS (tasks, notes, exams), WORLD BRAIN (research + web sources), SEE AI (image + document Q&A), SKILLVERSE (AI study plans + quizzes), ZERO APP (voice assistant, 5 languages), HUMAN CONNECT (real mentor matching)
- DNA ENGINE — learning profile with AI analysis
- IP REGISTRY — personal portfolio of projects and achievements
- Persistent database — Neon Postgres, per-user isolation
- Live animated background, landing page, and premium dashboard

## Tech Stack

- Frontend: React 18 + Vite + TypeScript + Tailwind CSS
- Backend: FastAPI + SQLite (local) / Postgres (production)
- AI: Google Gemini 3.5 Flash Lite
- Email: Brevo transactional API
- Database: Neon Postgres
- Deployment: Render (backend) + Vercel (frontend)

## Local Development

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000