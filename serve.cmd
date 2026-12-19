@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"

rem Do not start a second copy if Stepwise is already listening.
netstat -ano | findstr /C:"127.0.0.1:4317" | findstr /C:"LISTENING" >nul
if not errorlevel 1 exit /b 0

set "NODE_BIN=node"
where node >nul 2>nul
if errorlevel 1 (
  if exist "%USERPROFILE%\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe" (
    set "NODE_BIN=%USERPROFILE%\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
  )
)

"%NODE_BIN%" --version >nul 2>nul
if errorlevel 1 exit /b 1

rem Keep a small append-only log for diagnostics.
"%NODE_BIN%" server.mjs >> server.out.log 2>> server.err.log
