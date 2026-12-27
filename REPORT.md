\# NEXUS ONE — Project Report



\## 1. Abstract

NEXUS ONE is a full-stack AI-powered study platform built for students. It combines 7 AI modules (AI tutor, task manager, research, image understanding, quiz generation, voice assistant, mentor matching) plus 2 new modules (DNA Engine, IP Registry) into a single workspace. The platform uses Gemini 3.5 Flash Lite for AI, FastAPI + Postgres for the backend, and React + Vite + Tailwind for the frontend. It is deployed live at https://nexus-one-ten-theta.vercel.app.



\## 2. Introduction

Students juggle 5–7 apps for tasks, notes, research, quizzes, and revision. NEXUS ONE unifies them. Users sign up with email OTP, verify their identity once, then sign in with just email and password. All data is stored per-user in Postgres.



\## 3. Objectives

\- Build a single AI-powered study workspace

\- Make sign-up and login secure (OTP + Argon2 password hashing)

\- Support voice interaction in 5 Indian languages

\- Provide AI study plans, quizzes, and research with real web sources

\- Deploy publicly



\## 4. Tech Stack

| Layer | Technology |

|---|---|

| Frontend | React 18, Vite, TypeScript, Tailwind CSS |

| Backend | FastAPI, Pydantic |

| Database | Neon Postgres (production), SQLite (local) |

| AI | Google Gemini 3.5 Flash Lite |

| Email | Brevo transactional API |

| Deployment | Vercel (frontend), Render (backend) |

| Voice | Web Speech API (recognition + synthesis) |



\## 5. Architecture

\- Users → Vercel (React SPA) → FastAPI backend (Render) → Neon Postgres

\- Gemini API called by backend for AI features

\- Brevo API called by backend for email OTP

\- JWT tokens stored in sessionStorage on client



\## 6. Modules

1\. \*\*NEXUS\*\* — AI chat with memory, agent commands

2\. \*\*LIFE OS\*\* — tasks, notes, exams

3\. \*\*WORLD BRAIN\*\* — research with real DuckDuckGo URLs

4\. \*\*SEE AI\*\* — image upload + Gemini Vision + spoken answer

5\. \*\*SKILLVERSE\*\* — AI study plan + AI quiz

6\. \*\*ZERO APP\*\* — voice assistant, 5 languages

7\. \*\*HUMAN CONNECT\*\* — mentor/student matching

8\. \*\*DNA ENGINE\*\* — learning profile + AI analysis

9\. \*\*IP REGISTRY\*\* — portfolio of projects and achievements



\## 7. Security

\- Passwords hashed with Argon2

\- JWT tokens expire in 60 min

\- Email OTP required for sign-up and password reset

\- Optional 2FA toggle per user

\- 5 failed login attempts → 5 min lockout

\- Per-user data isolation in database

\- HTTPS enforced (Vercel + Render)



\## 8. Testing

\- Manual testing across 10 test cases

\- Automated smoke tests (pytest) for health + auth



\## 9. Limitations

\- Render free tier sleeps after 15 min (30s wake-up)

\- Brevo free tier limited to 300 emails/day

\- Gemini free tier has rate limits

\- Native Android/iOS app via Capacitor available but APK not built



\## 10. Future Scope

\- Mobile app via Capacitor or React Native

\- Payment subscription (Razorpay)

\- Offline mode (PWA)

\- Group study rooms

\- Personalised recommendations



\## 11. Conclusion

NEXUS ONE demonstrates that a student can build a production-ready AI study platform with modern tools. It is live, secure, and covers the core needs of students worldwide.



\## Author

Manoj Durgale — GitHub: manoj22-jd

