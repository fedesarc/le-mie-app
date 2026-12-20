@echo off
chcp 65001 >nul
title SimDash
cd /d "%~dp0"
rem collegamento sul desktop con l'icona di SimDash (una volta sola)
if not exist "%~dp0icona.ok" (
  powershell -NoProfile -Command "$s=(New-Object -ComObject WScript.Shell).CreateShortcut([Environment]::GetFolderPath('Desktop')+'\SimDash.lnk'); $s.TargetPath='%~dp0AVVIA.bat'; $s.WorkingDirectory='%~dp0'; $s.IconLocation='%~dp0simdash.ico,0'; $s.Description='SimDash - cruscotto e pulsantiera per simulatori di guida'; $s.Save()" >nul 2>&1
  echo ok > "%~dp0icona.ok"
)
set "PY="
py -3 -c "import sys" >nul 2>&1 && set "PY=py -3"
if not defined PY python -c "import sys" >nul 2>&1 && set "PY=python"
if not defined PY for /d %%D in ("%LOCALAPPDATA%\Programs\Python\Python3*") do if exist "%%D\python.exe" set "PY="%%D\python.exe""
if not defined PY for /d %%D in ("%ProgramFiles%\Python3*") do if exist "%%D\python.exe" set "PY="%%D\python.exe""
if not defined PY (
  echo.
  echo  Python non e' installato: fai doppio clic su INSTALLA.bat
  echo.
  pause
  exit /b 1
)
%PY% simdash.py %*
pause
