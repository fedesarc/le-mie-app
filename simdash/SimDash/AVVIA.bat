@echo off
rem Avvia SimDash senza finestra nera: compare l'icona vicino all'orologio.
cd /d "%~dp0"
rem il collegamento sul desktop lo controlla e ripara SimDash stesso a ogni avvio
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
