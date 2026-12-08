@echo off
title Aura Relay - Remember what matters
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required to run Aura Relay. Opening nodejs.org...
  start https://nodejs.org/
  pause
  exit /b 1
)
start "" http://127.0.0.1:4173/
node server.mjs
