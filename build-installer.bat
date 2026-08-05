@echo off
setlocal enabledelayedexpansion
title PalPanel - Build Installer

REM ── Run from this script's own folder, wherever it was double-clicked from ──
cd /d "%~dp0"

echo ============================================================
echo   PalPanel - build the Windows installer
echo ============================================================
echo.

REM ── 1. Check Node / npm are installed ───────────────────────
where node >nul 2>nul
if errorlevel 1 (
  echo [X] Node.js was not found on this machine.
  echo     Install the LTS build from https://nodejs.org/ then run this again.
  echo.
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo [X] npm was not found ^(it ships with Node.js^).
  echo     Reinstall Node.js from https://nodejs.org/ then run this again.
  echo.
  pause
  exit /b 1
)

for /f "delims=" %%v in ('node -v') do set NODEVER=%%v
echo [OK] Node.js !NODEVER! detected.
echo.

REM ── 2. Install dependencies ─────────────────────────────────
echo ------------------------------------------------------------
echo   Step 1 of 2: installing dependencies ^(npm install^)...
echo ------------------------------------------------------------
call npm install
if errorlevel 1 (
  echo.
  echo [X] npm install failed. Scroll up to see the error.
  echo.
  pause
  exit /b 1
)
echo.
echo [OK] Dependencies installed.
echo.

REM ── 3. Build the installer ──────────────────────────────────
echo ------------------------------------------------------------
echo   Step 2 of 2: building the installer ^(npm run build^)...
echo   ^(This compiles the app and packages the NSIS setup .exe.^)
echo ------------------------------------------------------------
call npm run build
if errorlevel 1 (
  echo.
  echo [X] Build failed. Scroll up to see the error.
  echo.
  pause
  exit /b 1
)

echo.
echo ============================================================
echo   DONE - installer built successfully.
echo ============================================================
echo.
echo   Look in the "dist" folder for:
echo     PalPanel-Setup-1.0.0.exe
echo.

REM ── Open the dist folder in Explorer if it exists ───────────
if exist "%~dp0dist" (
  start "" explorer "%~dp0dist"
)

pause
exit /b 0
