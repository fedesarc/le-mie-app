@echo off
chcp 65001 >nul
title SimDash - installazione
setlocal EnableDelayedExpansion

rem --- se è stato aperto da dentro lo zip, i file del programma non ci sono ---
if not exist "%~dp0simdash.py" (
  echo.
  echo  Prima estrai lo zip: tasto destro su SimDash.zip ^> "Estrai tutto",
  echo  poi apri la cartella estratta e fai doppio clic su INSTALLA.bat.
  echo.
  pause
  exit /b 1
)

rem --- serve come amministratore per impostare il firewall: se non lo è, si riavvia chiedendo il permesso ---
net session >nul 2>&1
if %errorlevel% neq 0 (
  echo Chiedo il permesso di amministratore per impostare il firewall...
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)
cd /d "%~dp0"

rem SimDash va sempre nella stessa cartella: il collegamento non si perde mai
set "DEST=%LOCALAPPDATA%\SimDash"

echo.
echo  ==========================================================
echo    INSTALLAZIONE DI SIMDASH
echo  ==========================================================
echo.

rem --- 1) Python ---
call :trova_python
if defined PY (
  echo [1/5] Python e' gia' installato: !PY!
  goto copia
)
echo [1/5] Installo Python 3 (qualche minuto)...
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

:copia
rem --- 2) copia nella cartella fissa, tenendo le tue schermate ---
echo [2/5] Copio SimDash in %DEST% ...
rem chiude SimDash se è aperto (anche una versione vecchia)
powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*simdash.py*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }" >nul 2>&1
rem cartella della versione precedente, dal vecchio collegamento sul desktop
set "OLD="
for /f "usebackq delims=" %%T in (`powershell -NoProfile -Command "$p=[Environment]::GetFolderPath('Desktop')+'\SimDash.lnk'; if(Test-Path -LiteralPath $p){ $t=(New-Object -ComObject WScript.Shell).CreateShortcut($p).TargetPath; if($t){ Split-Path -Parent $t } }"`) do set "OLD=%%T"
if not exist "%DEST%" mkdir "%DEST%"
if /i not "%~dp0"=="%DEST%\" (
  robocopy "%~dp0." "%DEST%" /E /NFL /NDL /NJH /NJS /NP /R:2 /W:1 /XF config.json simdash.log simdash-cert.pem simdash-key.pem simdash-cert.ip /XD registrazioni _versione_precedente __pycache__ >nul
  if not exist "%DEST%\config.json" if exist "%~dp0config.json" copy /y "%~dp0config.json" "%DEST%\" >nul
  if not exist "%DEST%\config.json" if defined OLD if exist "!OLD!\config.json" copy /y "!OLD!\config.json" "%DEST%\" >nul
  if defined OLD if exist "!OLD!\registrazioni" if not exist "%DEST%\registrazioni" robocopy "!OLD!\registrazioni" "%DEST%\registrazioni" /E /NFL /NDL /NJH /NJS /NP >nul
)
if not exist "%DEST%\simdash.py" (
  echo       Copia non riuscita: chiudi SimDash e riprova.
  pause
  exit /b 1
)
if exist "%DEST%\config.json" (echo       Fatto. Le tue schermate sono state mantenute.) else (echo       Fatto.)

rem --- 3) firewall: apre la porta 8800 solo sulle reti private (casa) ---
echo [3/5] Imposto il firewall di Windows (porta 8800, reti private)...
netsh advfirewall firewall delete rule name="SimDash" >nul 2>&1
netsh advfirewall firewall add rule name="SimDash" dir=in action=allow protocol=TCP localport=8800 profile=private,domain >nul
if %errorlevel%==0 (echo       Fatto.) else (echo       Non riuscito: alla prima apertura consenti l'accesso alle reti private.)

rem --- 4) plugin di telemetria per Euro Truck Simulator 2 / American Truck Simulator ---
echo [4/5] Plugin per i giochi di camion e mod per BeamNG.drive (se installati)...
if "!PY!"=="py -3" (py -3 "%DEST%\simdash.py" --installa-plugin) else ("!PY!" "%DEST%\simdash.py" --installa-plugin)
echo       Fatto.

rem --- 5) collegamenti sul desktop e nel menu Start ---
echo [5/5] Creo il collegamento "SimDash" sul desktop e nel menu Start...
powershell -NoProfile -Command "$ws=New-Object -ComObject WScript.Shell; foreach($p in @(([Environment]::GetFolderPath('Desktop')+'\SimDash.lnk'),([Environment]::GetFolderPath('Programs')+'\SimDash.lnk'))){ $s=$ws.CreateShortcut($p); $s.TargetPath=$env:DEST+'\AVVIA.bat'; $s.Arguments='--mostra'; $s.WorkingDirectory=$env:DEST; $s.IconLocation=$env:DEST+'\simdash.ico,0'; $s.WindowStyle=7; $s.Description='SimDash - cruscotto e pulsantiera per simulatori di guida'; $s.Save() }" >nul 2>&1
echo ok > "%DEST%\icona2.ok"

echo.
echo  Tutto pronto: avvio SimDash. Da ora basta il collegamento "SimDash" sul desktop.
echo  SimDash parte senza finestre: la sua icona compare vicino all'orologio.
echo  Si aggiorna da solo: non serve piu' scaricare lo zip.
echo  La cartella da cui hai lanciato l'installazione ora si puo' cancellare.
echo.
echo  Nota: se l'iPad non si collega, in Impostazioni ^> Rete e Internet
echo  imposta la tua rete WiFi come "Rete privata".
echo.
rem avvia SimDash subito, come utente normale (non da amministratore), mostrando la sua finestra
echo ok > "%DEST%\mostra-finestra.flag"
explorer.exe "%DEST%\AVVIA.bat"
timeout /t 4 >nul
exit /b 0

:trova_python
set "PY="
py -3 -c "import sys" >nul 2>&1 && set "PY=py -3" && exit /b 0
python -c "import sys" >nul 2>&1 && set "PY=python" && exit /b 0
for /d %%D in ("%LOCALAPPDATA%\Programs\Python\Python3*") do if exist "%%D\python.exe" set "PY=%%D\python.exe"
for /d %%D in ("%ProgramFiles%\Python3*") do if exist "%%D\python.exe" set "PY=%%D\python.exe"
exit /b 0
