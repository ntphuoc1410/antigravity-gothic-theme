@echo off
setlocal
if exist "%~dp0silent-start.vbs" (
    start "" wscript.exe "%~dp0silent-start.vbs"
)
set "EXE=%LOCALAPPDATA%\Programs\antigravity\Antigravity.exe"
if not exist "%EXE%" set "EXE=%LOCALAPPDATA%\Programs\Antigravity\Antigravity.exe"
if not exist "%EXE%" (
    echo [Antigravity] Khong tim thay Antigravity.exe trong %LOCALAPPDATA%\Programs
    pause
    exit /b 1
)
start "" "%EXE%" --remote-debugging-port=0
