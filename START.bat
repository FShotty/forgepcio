@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed or not on PATH.
  echo Install it from https://nodejs.org then run this file again.
  pause
  exit /b 1
)
echo.
echo  Forge PCs
echo  After you see "Ready", open in your browser:
echo.
echo     http://127.0.0.1:3000
echo.
echo  Keep this window open while you use the app. Press Ctrl+C to stop.
echo.
npm run dev
pause
