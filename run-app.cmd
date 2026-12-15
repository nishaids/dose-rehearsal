@echo off
set "PROJECT_ROOT=%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -NoExit -File "%PROJECT_ROOT%scripts\run-all.ps1" %*
