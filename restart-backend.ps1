# Backend Restart Script - Root Level
Write-Host "===================================" -ForegroundColor Cyan
Write-Host "   Backend Restart Script" -ForegroundColor Cyan
Write-Host "===================================" -ForegroundColor Cyan
Write-Host ""

# Function to find processes using a specific port
function Find-ProcessByPort {
    param (
        [int]$Port
    )
    
    $processes = netstat -ano | findstr ":$Port" | Where-Object { $_ -match "LISTENING" }
    $result = @()
    
    if ($processes) {
        foreach ($line in $processes) {
            $parts = $line -split '\s+'
            $pid = $parts[-1]
            if ($pid -and $pid -match '^\d+$') {
                $result += @{
                    Pid = $pid
                    Port = $Port
                }
            }
        }
    }
    
    return $result
}

# Check for processes on port 5000 (backend)
Write-Host "Checking for processes on port 5000..." -ForegroundColor Yellow
$backendProcesses = Find-ProcessByPort -Port 5000

if ($backendProcesses) {
    Write-Host "Found process(es) using port 5000:" -ForegroundColor Yellow
    foreach ($process in $backendProcesses) {
        $pid = $process.Pid
        try {
            $processInfo = Get-Process -Id $pid -ErrorAction SilentlyContinue
            if ($processInfo) {
                Write-Host "  - Process: $($processInfo.ProcessName) (PID: $pid)" -ForegroundColor Yellow
            } else {
                Write-Host "  - Unknown Process (PID: $pid)" -ForegroundColor Yellow
            }
        } catch {
            Write-Host "  - Unknown Process (PID: $pid)" -ForegroundColor Yellow
        }
        
        $killProcess = Read-Host "Do you want to kill this process? (y/n)"
        if ($killProcess.ToLower() -eq "y") {
            try {
                taskkill /F /PID $pid 2>$null | Out-Null
                Write-Host "✓ Killed process on port 5000 (PID: $pid)" -ForegroundColor Green
            } catch {
                Write-Host "❌ Could not kill process $pid" -ForegroundColor Red
                Write-Host "  Try running this script as Administrator" -ForegroundColor Yellow
            }
        }
    }
} else {
    Write-Host "✓ No processes found using port 5000" -ForegroundColor Green
}

# Start backend
Write-Host ""
Write-Host "===================================" -ForegroundColor Cyan
Write-Host "Starting backend server..." -ForegroundColor Cyan
Write-Host "===================================" -ForegroundColor Cyan

# Navigate to backend directory
Set-Location backend

# Check if node_modules exists
if (-not (Test-Path -Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
        exit 1
    }
    
    Write-Host "✓ Dependencies installed" -ForegroundColor Green
}

# Start the server
Write-Host "Running npm run dev..." -ForegroundColor Green
npm run dev
