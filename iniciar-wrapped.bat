@echo off
title Lauluphine Wrapped 2026
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\serve.ps1"
if errorlevel 1 (
  echo No se pudo iniciar la vista previa del Wrapped.
  pause
)
