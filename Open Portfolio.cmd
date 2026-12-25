@echo off
setlocal
cd /d "%~dp0"
title Portfolio editor
echo Portfolio editor - http://127.0.0.1:3000/admin
echo Keep this window open while editing.
if not exist ".portfolio-admin\owner.json" (
  call npm.cmd run admin:setup
  if errorlevel 1 goto failed
)
powershell.exe -NoProfile -Command "try { $r = Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:3000/admin' -TimeoutSec 4; if ($r.Content.Contains('Portfolio editor')) { Start-Process 'http://127.0.0.1:3000/admin'; exit 0 } } catch {} exit 1"
if not errorlevel 1 exit /b 0
start "" /b powershell.exe -NoProfile -Command "for ($i = 0; $i -lt 25; $i++) { Start-Sleep -Seconds 1; try { $r = Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:3000/admin' -TimeoutSec 5; if ($r.Content.Contains('Portfolio editor')) { Start-Process 'http://127.0.0.1:3000/admin'; break } } catch {} }"
call npm.cmd run dev -- --port 3000
if not errorlevel 1 exit /b 0
:failed
echo Unable to start the editor. Check the errors above and verify that Node.js and npm are installed.
pause
