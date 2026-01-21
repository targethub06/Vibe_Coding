@echo off
echo ========================================
echo   CivicConnect Enhanced UI Demo
echo ========================================
echo.
echo Starting the enhanced CivicConnect platform...
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if MySQL is running
echo Checking MySQL service...
sc query MySQL80 | find "RUNNING" >nul
if %ERRORLEVEL% NEQ 0 (
    echo WARNING: MySQL service is not running!
    echo Starting MySQL service...
    net start MySQL80
    if %ERRORLEVEL% NEQ 0 (
        echo ERROR: Failed to start MySQL service
        echo Please start MySQL manually
        pause
        exit /b 1
    )
)

echo MySQL is running ✓
echo.

REM Navigate to backend directory
cd backend

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo ERROR: Failed to install dependencies
        pause
        exit /b 1
    )
)

REM Check if .env exists
if not exist ".env" (
    echo Creating .env file...
    copy .env.example .env
    echo.
    echo IMPORTANT: Please edit backend\.env and set your MySQL password!
    echo Then run this script again.
    pause
    exit /b 0
)

echo.
echo ========================================
echo   Starting Server...
echo ========================================
echo.
echo Server will start on: http://localhost:3000
echo.
echo RECOMMENDED ENTRY POINTS:
echo   Landing Page: http://localhost:3000/landing.html
echo   Citizen Portal: http://localhost:3000/index.html
echo   Office Portal: http://localhost:3000/office-login.html
echo.
echo DEMO CREDENTIALS:
echo   Department: Roads ^& Infrastructure
echo   Employee ID: EMP-ROADS-001
echo   Password: password123
echo.
echo ========================================
echo.

REM Start the server
npm start

REM If server stops, pause to show any errors
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Server failed to start
    echo Please check the error messages above
    pause
)
