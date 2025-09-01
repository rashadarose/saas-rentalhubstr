# Simple Backend Starter
Write-Host "===================================" -ForegroundColor Cyan
Write-Host "   Starting Backend Server" -ForegroundColor Cyan
Write-Host "===================================" -ForegroundColor Cyan
Write-Host ""

# Check if port 5000 is in use
try {
    $portCheck = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue
    if ($portCheck) {
        Write-Host "Port 5000 is already in use!" -ForegroundColor Red
        Write-Host "Process ID: $($portCheck.OwningProcess)" -ForegroundColor Red
        
        $killProcess = Read-Host "Do you want to kill this process? (y/n)"
        if ($killProcess.ToLower() -eq "y") {
            Stop-Process -Id $portCheck.OwningProcess -Force
            Write-Host "Process terminated." -ForegroundColor Green
        } else {
            Write-Host "Exiting without starting the server." -ForegroundColor Yellow
            exit
        }
    } else {
        Write-Host "Port 5000 is available." -ForegroundColor Green
    }
} catch {
    # If Get-NetTCPConnection is not available, use netstat
    $netstat = netstat -ano | Select-String ":5000" | Select-String "LISTENING"
    if ($netstat) {
        Write-Host "Port 5000 is already in use!" -ForegroundColor Red
        Write-Host "Run as administrator to kill the process." -ForegroundColor Yellow
        $continue = Read-Host "Continue anyway? (y/n)"
        if ($continue.ToLower() -ne "y") {
            exit
        }
    } else {
        Write-Host "Port 5000 appears to be available." -ForegroundColor Green
    }
}

# Check if node_modules exists
if (-not (Test-Path -Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Failed to install dependencies." -ForegroundColor Red
        exit
    }
}

# Start the server
Write-Host ""
Write-Host "Starting backend server..." -ForegroundColor Green
npm run dev
