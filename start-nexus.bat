@echo off
echo Starting NEXUS ONE...

start "NEXUS Backend" /D "C:\Users\manoj\nexus-one\backend" cmd /k "venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000"

start "NEXUS Dashboard" /D "C:\Users\manoj\nexus-one" cmd /k "npm run dev"

timeout /t 6 >nul
start http://localhost:5173