@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

set "NODE_BIN=node"
where node >nul 2>nul
if errorlevel 1 set "NODE_BIN=%USERPROFILE%\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"

"%NODE_BIN%" --version >nul 2>nul
if errorlevel 1 (
  echo Node.js 20+ not found. Install Node.js or put node.exe on PATH.
  pause
  exit /b 1
)

start "" wscript.exe //B "%~dp0serve.vbs"

set "READY="
for /l %%i in (1,1,20) do (
  netstat -ano | findstr /C:"127.0.0.1:4317" | findstr /C:"LISTENING" >nul && (set "READY=1" & goto :ready)
  ping -n 2 127.0.0.1 >nul
)
:ready
if not defined READY (
  echo Server did not start on port 4317. Check server.err.log.
  pause
  exit /b 1
)
start "" "http://127.0.0.1:4317"
exit /b 0