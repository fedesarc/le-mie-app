@echo off
chcp 65001 >nul
title SimDash - installazione
setlocal EnableDelayedExpansion

rem --- serve come amministratore per impostare il firewall: se non lo è, si riavvia chiedendo il permesso ---
net session >nul 2>&1
if %errorlevel% neq 0 (
  echo Chiedo il permesso di amministratore per impostare il firewall...
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)
cd /d "%~dp0"

echo.
echo  ==========================================================
echo    INSTALLAZIONE DI SIMDASH
echo  ==========================================================
echo.

rem --- 1) Python ---
call :trova_python
if defined PY (
  echo [1/3] Python e' gia' installato: !PY!
  goto firewall
)
echo [1/3] Installo Python 3 (qualche minuto)...
where winget >nul 2>&1
if %errorlevel%==0 (
  winget install -e --id Python.Python.3.12 --silent --accept-package-agreements --accept-source-agreements
) else (
  echo       winget non c'e': scarico Python da python.org...
  powershell -NoProfile -Command "Invoke-WebRequest -UseBasicParsing 'https://www.python.org/ftp/python/3.12.8/python-3.12.8-amd64.exe' -OutFile \"$env:TEMP\python-setup.exe\""
  "%TEMP%\python-setup.exe" /quiet InstallAllUsers=0 PrependPath=1 Include_launcher=1
)
call :trova_python
if not defined PY (
  echo.
  echo  Non sono riuscito a installare Python da solo.
  echo  Installalo da python.org spuntando "Add python.exe to PATH",
  echo  poi rilancia INSTALLA.bat.
  start https://www.python.org/downloads/windows/
  pause
  exit /b 1
)
echo       Python installato: !PY!

:firewall
rem --- 2) firewall: apre la porta 8800 solo sulle reti private (casa) ---
echo [2/3] Imposto il firewall di Windows (porta 8800, reti private)...
netsh advfirewall firewall delete rule name="SimDash" >nul 2>&1
netsh advfirewall firewall add rule name="SimDash" dir=in action=allow protocol=TCP localport=8800 profile=private,domain >nul
if %errorlevel%==0 (echo       Fatto.) else (echo       Non riuscito: alla prima apertura consenti l'accesso alle reti private.)

rem --- 3) collegamento sul desktop ---
echo [3/3] Creo il collegamento "SimDash" sul desktop...
powershell -NoProfile -Command "$s=(New-Object -ComObject WScript.Shell).CreateShortcut([Environment]::GetFolderPath('Desktop')+'\SimDash.lnk'); $s.TargetPath='%~dp0AVVIA.bat'; $s.WorkingDirectory='%~dp0'; $s.IconLocation='%~dp0simdash.ico,0'; $s.WindowStyle=7; $s.Description='SimDash - cruscotto e pulsantiera per simulatori di guida'; $s.Save()" >nul 2>&1
echo ok > "%~dp0icona2.ok"

echo.
echo  Tutto pronto. Da ora basta il collegamento "SimDash" sul desktop.
echo  SimDash parte senza finestre: la sua icona compare vicino all'orologio.
echo.
echo  Nota: se l'iPad non si collega, in Impostazioni ^> Rete e Internet
echo  imposta la tua rete WiFi come "Rete privata".
echo.
choice /c SN /m "Avvio SimDash adesso"
if %errorlevel%==1 call "%~dp0AVVIA.bat" --mostra
exit /b 0

:trova_python
set "PY="
py -3 -c "import sys" >nul 2>&1 && set "PY=py -3" && exit /b 0
python -c "import sys" >nul 2>&1 && set "PY=python" && exit /b 0
for /d %%D in ("%LOCALAPPDATA%\Programs\Python\Python3*") do if exist "%%D\python.exe" set "PY=%%D\python.exe"
for /d %%D in ("%ProgramFiles%\Python3*") do if exist "%%D\python.exe" set "PY=%%D\python.exe"
exit /b 0
