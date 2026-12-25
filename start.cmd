@echo off
rem Bấm đúp để chạy website trên máy. Đóng cửa sổ này để tắt.
cd /d "%~dp0"
if exist "%USERPROFILE%\tools\node\node.exe" set "PATH=%USERPROFILE%\tools\node;%PATH%"
where npm >nul 2>nul || (echo Chua cai Node.js. Tai tai https://nodejs.org & pause & exit /b 1)
if not exist node_modules call npm install
start "" /b cmd /c "timeout /t 8 >nul & start http://localhost:5500/"
call npm run local
pause
