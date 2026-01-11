@echo off
echo 🚀 Starting AI Notes App - Clean Version
echo.

echo 📦 Step 1: Starting Backend Server...
start "Backend" cmd /k "cd /d c:\Users\konda\Downloads\ai-notes-app\backend && python python-server.py"

echo ⏳ Waiting for backend to start...
timeout /t 2 /nobreak >nul

echo 🌐 Step 2: Starting Frontend...
cd /d "c:\Users\konda\Downloads\ai-notes-app\frontend\Frontend"
start "Frontend" cmd /k "npm run dev"

echo.
echo ✅ App is starting!
echo.
echo 📝 Backend: http://localhost:5000
echo 🎨 Frontend: http://localhost:5173
echo.
echo 🎯 Clean, simple notes app ready!
echo.
pause
