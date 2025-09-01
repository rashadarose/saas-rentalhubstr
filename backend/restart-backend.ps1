# Backend Restart Script
Write-Host "===================================" -ForegroundColor Cyan
Write-Host "   Backend Restart Script" -ForegroundColor Cyan
Write-Host "===================================" -ForegroundColor Cyan
Write-Host ""

# Function to check if running as admin
function Test-Admin {
    $currentUser = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
    return $currentUser.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

# Kill existing Node processes
Write-Host "Looking for Node.js processes..." -ForegroundColor Yellow
$nodeProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue

if ($nodeProcesses) {
    Write-Host "Found $($nodeProcesses.Count) Node.js processes running:" -ForegroundColor Yellow
    
    foreach ($process in $nodeProcesses) {
        Write-Host "  - Process ID: $($process.Id), CPU: $($process.CPU), Memory: $([math]::Round($process.WorkingSet / 1MB, 2)) MB" -ForegroundColor Yellow
    }
    
    $killAll = Read-Host "Do you want to kill all Node.js processes? (y/n)"
    
    if ($killAll.ToLower() -eq "y") {
        try {
            if (Test-Admin) {
                Stop-Process -Name "node" -Force
                Write-Host "✓ All Node.js processes terminated." -ForegroundColor Green
            } else {
                Write-Host "Attempting to kill processes without admin privileges..." -ForegroundColor Yellow
                Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
                
                # Check if any Node processes are still running
                $remainingProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue
                if ($remainingProcesses) {
                    Write-Host "⚠️ Some processes could not be terminated. Try running as administrator." -ForegroundColor Red
                } else {
                    Write-Host "✓ All Node.js processes terminated." -ForegroundColor Green
                }
            }
        } catch {
            Write-Host "❌ Failed to terminate processes: $_" -ForegroundColor Red
            Write-Host "Try running this script as Administrator." -ForegroundColor Yellow
            exit 1
        }
    } else {
        Write-Host "Continuing without killing Node.js processes..." -ForegroundColor Yellow
    }
} else {
    Write-Host "✓ No Node.js processes found running." -ForegroundColor Green
}

# Check if port 5000 is still in use
Write-Host "Checking if port 5000 is available..." -ForegroundColor Yellow
$portInUse = $null
try {
    $portInUse = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue
} catch {
    # Some versions of PowerShell might not have this cmdlet
}

if ($portInUse) {
    Write-Host "❌ Port 5000 is still in use by process ID: $($portInUse.OwningProcess)" -ForegroundColor Red
    
    $processInfo = Get-Process -Id $portInUse.OwningProcess -ErrorAction SilentlyContinue
    if ($processInfo) {
        Write-Host "Process using the port: $($processInfo.ProcessName)" -ForegroundColor Red
    }
    
    Write-Host "Please close this process before starting the backend." -ForegroundColor Yellow
    exit 1
} else {
    Write-Host "✓ Port 5000 is available." -ForegroundColor Green
}

# Start the backend
Write-Host ""
Write-Host "===================================" -ForegroundColor Cyan
Write-Host "Starting backend server..." -ForegroundColor Green
Write-Host "===================================" -ForegroundColor Cyan

# Change to backend directory if not already there
if (-not (Test-Path -Path "package.json")) {
    if (Test-Path -Path "..\backend\package.json") {
        Set-Location -Path "..\backend"
        Write-Host "Changed directory to backend folder." -ForegroundColor Yellow
    } else {
        Write-Host "❌ Couldn't find backend directory. Please run this script from the backend folder." -ForegroundColor Red
        exit 1
    }
}

# Start the backend server
Write-Host "Running 'npm run dev'..." -ForegroundColor Yellow
npm run dev
