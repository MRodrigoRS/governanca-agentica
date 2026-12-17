@echo off
setlocal
where node >nul 2>nul
if errorlevel 1 (
  echo [governanca] Node.js nao encontrado no PATH. Instale Node.js 20+ para abrir o painel.
  pause
  exit /b 1
)

if exist "%~dp0scripts\painel-projeto.mjs" (
  node "%~dp0scripts\painel-projeto.mjs" --lan --no-https --port=4173 --cwd "%~dp0." %*
) else if exist "%~dp0template\scripts\painel-projeto.mjs" (
  node "%~dp0template\scripts\painel-projeto.mjs" --lan --no-https --port=4173 --cwd "%~dp0." %*
) else (
  echo [governanca] Script painel-projeto.mjs nao encontrado em "%~dp0".
  pause
  exit /b 1
)
