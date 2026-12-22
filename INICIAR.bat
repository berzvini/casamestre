@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Instale o Node.js 22 em https://nodejs.org e tente de novo. & pause & exit /b 1)
if not exist node_modules call npm ci || (pause & exit /b 1)
if not exist dist call npm run build || (pause & exit /b 1)
call npm run preview -- --open
pause
