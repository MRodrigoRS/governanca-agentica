@echo off
setlocal
where node >nul 2>nul
if errorlevel 1 (
  echo [governanca] Node.js nao encontrado no PATH. Instale Node.js 20+ para abrir o painel.
  pause
  exit /b 1
)

node "%~dp0template\scripts\painel-projeto.mjs" --lan --no-https --port=4173 --cwd "%~dp0." %*
