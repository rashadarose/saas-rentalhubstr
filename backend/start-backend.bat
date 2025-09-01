@echo off
echo ===================================
echo Starting Backend Server with Debug
echo ===================================

:: Create logs directory if it doesn't exist
if not exist logs mkdir logs

:: Get current date and time for log file name
for /f "tokens=2 delims==" %%a in ('wmic OS Get localdatetime /value') do set datetime=%%a
set logfile=logs\backend-%datetime:~0,8%-%datetime:~8,6%.log

echo.
echo Log file will be saved to: %logfile%
echo.

:: Run backend with output to console and log file
echo Starting backend server...
echo Press Ctrl+C to stop the server
echo.

:: Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo ERROR: Node.js is not installed or not in PATH
  echo Please install Node.js and try again
  exit /b 1
)

:: Check if backend dependencies are installed
if not exist node_modules (
  echo Installing dependencies...
  call npm install
  
  if %ERRORLEVEL% NEQ 0 (
    echo Failed to install dependencies. Please run 'npm install' manually and try again.
    exit /b 1
  )
  
  echo Dependencies installed successfully.
)

:: Run the server
call npm run dev > %logfile% 2>&1

echo Backend server stopped.
echo Log file is available at: %logfile%
