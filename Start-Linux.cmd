@echo off
setlocal
cd /d "%~dp0" || exit /b 1
echo Open Linux Lab.html in the private Typo-Veyra folder after startup. Leave this window open.
node server\lab\local.mjs
if errorlevel 1 pause
