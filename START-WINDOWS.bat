@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Install Node.js 24 LTS from nodejs.org first. & pause & exit /b 1)
node server/start.mjs
pause
