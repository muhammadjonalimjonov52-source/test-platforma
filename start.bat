@echo off
title Test Platforma Server
set "PATH=C:\Program Files\nodejs;%PATH%"
cd /d "%~dp0"

if not exist "frontend\dist\index.html" (
  echo Frontend yig'ilmoqda...
  call npm.cmd --prefix frontend run build
)

echo Test Platforma ishga tushirilmoqda: http://localhost:5000
echo Brauzer avtomatik ochiladi...
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:5000"
node backend\src\server.js
pause
