@echo off
cd /d "%~dp0"
where node >nul || (echo Install Node.js 22 or newer & pause & exit /b 1)
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:4137"
node server.mjs
pause
