@echo off
setlocal
cd /d "%LOCALAPPDATA%\Typo-Veyra\service" || exit /b 1
echo Open Veyra Server.html in the private Typo-Veyra folder. Leave this window open.
node serve.mjs
if errorlevel 1 pause
