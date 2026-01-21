@echo off
echo ========================================
echo CivicConnect - Setup Script
echo ========================================
echo.

echo [1/4] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)
echo ✓ Node.js is installed
echo.

echo [2/4] Checking MySQL installation...
mysql --version >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: MySQL command not found in PATH
    echo Please ensure MySQL is installed and running
    echo.
)
echo.

echo [3/4] Installing backend dependencies...
cd backend
if not exist "node_modules" (
    echo Installing npm packages...
    call npm install
    if %errorlevel% neq 0 (
        echo ERROR: Failed to install dependencies
        pause
        exit /b 1
    )
    echo ✓ Dependencies installed
) else (
    echo ✓ Dependencies already installed
)
echo.

echo [4/4] Setting up environment...
if not exist ".env" (
    echo Creating .env file from template...
    copy .env.example .env
    echo.
    echo ⚠ IMPORTANT: Please edit backend\.env and set your MySQL password
    echo.
) else (
    echo ✓ .env file already exists
)
echo.

cd ..

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Edit backend\.env and set your MySQL password
echo 2. Run the database script:
echo    mysql -u root -p ^< backend\database.sql
echo 3. Start the server:
echo    cd backend
echo    npm start
echo 4. Open http://localhost:3000 in your browser
echo.
echo For detailed instructions, see README.md or QUICKSTART.md
echo.
pause
