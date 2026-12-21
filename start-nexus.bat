@echo off
echo Starting NEXUS ONE...

start "NEXUS Backend" cmd /k "cd /d C:\Users\manoj\nexus-one\backend && venv\Scripts\activate && python -m uvicorn main:app --reload --port 8000"

start "NEXUS Dashboard" cmd /k "cd /d C:\Users\manoj\nexus-one && npm run dev"

timeout /t 6 >nul
start http://localhost:5173