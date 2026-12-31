@echo off
title ArmourDillo Studio v8.0 Launcher
cd /d "%~dp0"
echo ===================================================
echo   ArmourDillo Shorts Studio v8.0 — Starting...
echo ===================================================
where python >nul 2>&1
if %errorlevel%==0 (
  echo [OK] Python detected. Launching local server on http://localhost:8080
  start "" "http://localhost:8080/index.html"
  python -m http.server 8080
  goto :eof
)
where py >nul 2>&1
if %errorlevel%==0 (
  echo [OK] Py launcher detected. Launching local server on http://localhost:8080
  start "" "http://localhost:8080/index.html"
  py -m http.server 8080
  goto :eof
)
echo [INFO] Python not found — opening index.html directly in browser!
start "" "%~dp0index.html"
pause