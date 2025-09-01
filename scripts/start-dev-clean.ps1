# PowerShell script to safely start development servers
Write-Host "Cleaning up processes..." -ForegroundColor Yellow

# Function to kill processes on specific ports
function Kill-ProcessOnPort($port) {
    try {
        $processes = netstat -ano | findstr ":$port " | Where-Object { $_ -match "LISTENING" }
        foreach ($line in $processes) {
            $parts = $line -split '\s+'
            $pid = $parts[-1]
            if ($pid -and $pid -match '^\d+$') {
                try {
                    taskkill /F /PID $pid 2>$null | Out-Null
                    Write-Host "Killed process on port $port (PID: $pid)" -ForegroundColor Green
                } catch {
                    # Process might already be dead
                }
            }
        }
    } catch {
        # Port not in use
    }
}

# Kill processes on development ports
@(3000, 3001, 5000) | ForEach-Object { Kill-ProcessOnPort $_ }

# Wait a moment
Start-Sleep -Seconds 2

# Check if any ports are still busy
$busyPorts = @()
@(3000, 3001, 5000) | ForEach-Object {
    $port = $_
    try {
        $result = netstat -ano | findstr ":$port " | Where-Object { $_ -match "LISTENING" }
        if ($result) {
            $busyPorts += $port
        }
    } catch {
        # Port is free
    }
}

if ($busyPorts.Count -gt 0) {
    Write-Host "Ports still busy: $($busyPorts -join ', '). Doing aggressive cleanup..." -ForegroundColor Yellow
    try {
        taskkill /F /IM node.exe 2>$null | Out-Null
        Write-Host "Killed all Node.js processes" -ForegroundColor Red
    } catch {
        Write-Host "No Node.js processes to kill" -ForegroundColor Blue
    }
    Start-Sleep -Seconds 2
}

# Verify MySQL database connection
Write-Host "Checking MySQL connection on port 3306..." -ForegroundColor Cyan
$mysqlRunning = $false
try {
    $result = netstat -ano | findstr ":3306 " | Where-Object { $_ -match "LISTENING" }
    if ($result) {
        Write-Host "✅ MySQL database is running on port 3306" -ForegroundColor Green
        $mysqlRunning = $true
    } else {
        Write-Host "⚠️ MySQL database is not detected on port 3306" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️ Could not verify MySQL connection" -ForegroundColor Yellow
}

if (-not $mysqlRunning) {
    $startXampp = Read-Host "Do you want to continue without verified MySQL connection? (y/n)"
    if ($startXampp.ToLower() -ne "y") {
        Write-Host "Exiting. Please start XAMPP MySQL service manually." -ForegroundColor Red
        exit
    }
}

Write-Host "Cleanup complete! Starting development servers..." -ForegroundColor Green

# Start the development servers
npm run dev
