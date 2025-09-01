# Backend Start Script with Error Logging
Write-Host "===================================" -ForegroundColor Cyan
Write-Host "   Backend Startup and Diagnostics" -ForegroundColor Cyan
Write-Host "===================================" -ForegroundColor Cyan
Write-Host ""

# Create logs directory if it doesn't exist
if (-not (Test-Path -Path "logs")) {
    New-Item -ItemType Directory -Path "logs" | Out-Null
    Write-Host "Created logs directory" -ForegroundColor Green
}

# Generate log filename with timestamp
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$logFile = "logs\backend-$timestamp.log"

# Check if Node.js is installed
try {
    $nodeVersion = node -v
    Write-Host "✓ Node.js detected: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found! Please install Node.js and try again." -ForegroundColor Red
    exit 1
}

# Check port 5000 availability
Write-Host "Checking if port 5000 is available..." -ForegroundColor Yellow
$portInUse = $null
try {
    $portInUse = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue
} catch {
    # Some versions of PowerShell might not have this cmdlet
    # We'll use a different approach
}

if ($portInUse) {
    Write-Host "❌ Port 5000 is already in use by process ID: $($portInUse.OwningProcess)" -ForegroundColor Red
    
    $processInfo = Get-Process -Id $portInUse.OwningProcess -ErrorAction SilentlyContinue
    if ($processInfo) {
        Write-Host "Process using the port: $($processInfo.ProcessName)" -ForegroundColor Red
    }
    
    $response = Read-Host "Do you want to kill this process and release port 5000? (y/n)"
    if ($response.ToLower() -eq "y") {
        try {
            Stop-Process -Id $portInUse.OwningProcess -Force
            Write-Host "Process terminated. Port 5000 should now be available." -ForegroundColor Green
        } catch {
            Write-Host "Failed to terminate process. Please close it manually or use a different port." -ForegroundColor Red
            exit 1
        }
    } else {
        Write-Host "Exiting without starting the backend." -ForegroundColor Yellow
        exit 1
    }
}

# Check if dependencies are installed
Write-Host "Checking for installed dependencies..." -ForegroundColor Yellow
if (-not (Test-Path -Path "node_modules")) {
    Write-Host "Node modules not found. Installing dependencies..." -ForegroundColor Yellow
    npm install
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install dependencies. Please check for errors above." -ForegroundColor Red
        exit 1
    }
    
    Write-Host "✓ Dependencies installed successfully." -ForegroundColor Green
} else {
    Write-Host "✓ Node modules found." -ForegroundColor Green
}

# Check for environment variables file
if (-not (Test-Path -Path ".env")) {
    Write-Host "⚠️ No .env file found!" -ForegroundColor Yellow
    Write-Host "Some features might not work without proper environment configuration." -ForegroundColor Yellow
    
    $createEnv = Read-Host "Would you like to create a basic .env file? (y/n)"
    if ($createEnv.ToLower() -eq "y") {
        @"
# Backend Environment Variables
PORT=5000
DATABASE_URL=sqlite::memory:
JWT_SECRET=development-jwt-secret-key
NODE_ENV=development
"@ | Out-File -FilePath ".env" -Encoding utf8
        Write-Host "✓ Created basic .env file with development settings." -ForegroundColor Green
    }
}

# Start the backend server
Write-Host ""
Write-Host "===================================" -ForegroundColor Cyan
Write-Host "Starting backend server..." -ForegroundColor Green
Write-Host "Log file: $logFile" -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host "===================================" -ForegroundColor Cyan
Write-Host ""

# Run the backend with logging
npm run dev | Tee-Object -FilePath $logFile
