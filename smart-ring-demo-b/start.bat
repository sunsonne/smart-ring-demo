@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ===============================
echo  Smart Ring B-Platform Demo
echo ===============================

where node >nul 2>nul
if errorlevel 1 (
  echo X Node.js not found. Install from https://nodejs.org/
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing dependencies (about 200MB, 3-5 minutes)...
  call npm install
)

echo Starting dev server. Open http://127.0.0.1:5173 in your browser.
start "" "http://127.0.0.1:5173"
call npm run dev
pause
