@echo off
title Phish or Keep
cd /d "%~dp0"

set PORT=8000

echo Starting local web server on port %PORT%...
start "Phish or Keep - server (close this window to stop)" /min py -m http.server %PORT%

timeout /t 2 /nobreak >nul

start "" "http://localhost:%PORT%/"

echo Game opened in your browser. Close this window when you are done.
