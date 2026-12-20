@echo off
rem Avvia SimDash senza finestra nera: compare l'icona vicino all'orologio.
cd /d "%~dp0"
if not exist "%~dp0icona2.ok" (
  powershell -NoProfile -Command "$s=(New-Object -ComObject WScript.Shell).CreateShortcut([Environment]::GetFolderPath('Desktop')+'\SimDash.lnk'); $s.TargetPath='%~dp0AVVIA.bat'; $s.WorkingDirectory='%~dp0'; $s.IconLocation='%~dp0simdash.ico,0'; $s.WindowStyle=7; $s.Description='SimDash - cruscotto e pulsantiera per simulatori di guida'; $s.Save()" >nul 2>&1
  echo ok > "%~dp0icona2.ok"
)
set "PYW="
py -3 -c "import sys" >nul 2>&1 && set "PYW=pyw -3"
if not defined PYW python -c "import sys" >nul 2>&1 && for /f "delims=" %%P in ('python -c "import sys,os;print(os.path.join(os.path.dirname(sys.executable),'pythonw.exe'))"') do set "PYW="%%P""
if not defined PYW for /d %%D in ("%LOCALAPPDATA%\Programs\Python\Python3*") do if exist "%%D\pythonw.exe" set "PYW="%%D\pythonw.exe""
if not defined PYW for /d %%D in ("%ProgramFiles%\Python3*") do if exist "%%D\pythonw.exe" set "PYW="%%D\pythonw.exe""
if not defined PYW (
  echo.
  echo  Python non e' installato: fai doppio clic su INSTALLA.bat
  echo.
  pause
  exit /b 1
)
start "" %PYW% "%~dp0simdash.py" %*
exit /b 0
