@echo off
echo.
echo ========================================
echo   Smart Expense Tracker
echo ========================================
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies...
    echo.
    call npm install
    if errorlevel 1 (
        echo.
        echo Error: Failed to install dependencies
        echo Please make sure Node.js is installed
        echo Visit: https://nodejs.org/
        pause
        exit /b 1
    )
    echo.
)

echo Starting Smart Expense Tracker...
echo.
echo Opening http://localhost:5000 in your browser...
echo.
echo Server is running. Press Ctrl+C to stop.
echo.

REM Start the server
call npm start

pause
