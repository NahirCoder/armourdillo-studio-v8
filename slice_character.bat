@echo off
title ArmourDillo v8.0 — Exact Character Rig Slicer
cd /d "%~dp0"
echo ===================================================
echo   ArmourDillo v8.0 — Slicing Exact Character Rig
echo ===================================================
if not exist "assets\mascot\armourdillo_master.png" (
  echo [ERROR] Please put your exact PNG at:
  echo   assets\mascot\armourdillo_master.png
  pause
  goto :eof
)
python tools\rig_slicer.py
if %errorlevel% neq 0 (
  echo [INFO] Installing pillow and numpy or trying py launcher...
  py -m pip install pillow numpy
  py tools\rig_slicer.py
)
echo.
echo [DONE] Check assets\rig\ and js\rig_assets_embedded.js!
pause