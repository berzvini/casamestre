@echo off
cd /d "%~dp0"
call npm ci || (pause & exit /b 1)
call npm test || (pause & exit /b 1)
call npm run build || (pause & exit /b 1)
echo Pronto: pasta dist
pause
