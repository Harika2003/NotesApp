@echo off
echo 🚀 Starting AI Notes App...
echo.

echo 📦 Step 1: Starting Backend Server...
cd /d "c:\Users\konda\Downloads\ai-notes-app\backend"
start "Backend Server" cmd /k "node server.js"

echo ⏳ Waiting for backend to start...
timeout /t 3 /nobreak >nul

echo 🌐 Step 2: Starting Frontend...
cd /d "c:\Users\konda\Downloads\ai-notes-app\frontend\Frontend"
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ✅ App is starting!
echo.
echo 📝 Backend: http://localhost:5000
echo 🎨 Frontend: http://localhost:5173
echo.
echo Press any key to exit...
pause >nul
