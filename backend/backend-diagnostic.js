// Backend Diagnostic Script
const express = require('express');
const http = require('http');
const net = require('net');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuration
const MAIN_PORT = 5000; // Default backend port
const TEST_PORT = 9000; // Port to use for test server
const TIMEOUT = 3000; // Timeout for connection attempts (ms)

console.log('===================================');
console.log('🔍 BACKEND DIAGNOSTIC SCRIPT');
console.log('===================================\n');

// Check if the specified port is in use
const isPortInUse = (port) => {
  return new Promise((resolve) => {
    const server = net.createServer();
    
    server.once('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        resolve(true); // Port is in use
      } else {
        resolve(false); // Other error
      }
    });
    
    server.once('listening', () => {
      server.close();
      resolve(false); // Port is available
    });
    
    server.listen(port);
  });
};

// Check for running Node processes
const checkNodeProcesses = () => {
  try {
    console.log('Checking for running Node processes...');
    const command = process.platform === 'win32' 
      ? 'powershell -Command "Get-Process node -ErrorAction SilentlyContinue | Select-Object Id,CPU,WorkingSet,Path"'
      : 'ps -eo pid,pcpu,pmem,comm,args | grep node';
    
    const result = execSync(command).toString();
    
    if (result.trim()) {
      console.log('Found Node.js processes running:');
      console.log(result);
    } else {
      console.log('No Node.js processes found running.');
    }
  } catch (err) {
    console.log('Error checking for Node processes:', err.message);
  }
};

// Check if project is properly installed
const checkProjectSetup = () => {
  try {
    console.log('Checking project setup...');
    
    // Check if package.json exists
    if (!fs.existsSync(path.join(__dirname, 'package.json'))) {
      console.log('❌ package.json not found in backend directory!');
      return false;
    }
    
    // Check if node_modules exists
    if (!fs.existsSync(path.join(__dirname, 'node_modules'))) {
      console.log('❌ node_modules not found! Dependencies may not be installed.');
      console.log('   Try running "npm install" in the backend directory.');
      return false;
    }
    
    // Read package.json to check scripts
    const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json')));
    
    if (!packageJson.scripts || !packageJson.scripts.dev) {
      console.log('❌ No "dev" script found in package.json!');
      return false;
    }
    
    console.log('✅ Project setup looks good.');
    return true;
  } catch (err) {
    console.log('Error checking project setup:', err.message);
    return false;
  }
};

// Check for required environment files
const checkEnvFiles = () => {
  try {
    console.log('Checking for environment configuration...');
    
    // Check if .env file exists
    if (!fs.existsSync(path.join(__dirname, '.env'))) {
      console.log('⚠️  No .env file found! This might be needed for configuration.');
    } else {
      console.log('✅ .env file exists.');
    }
    
    // Check for database configuration
    if (fs.existsSync(path.join(__dirname, 'src', 'database.ts'))) {
      const dbContent = fs.readFileSync(path.join(__dirname, 'src', 'database.ts'), 'utf8');
      if (dbContent.includes('process.env')) {
        console.log('⚠️  Database configuration appears to use environment variables.');
        console.log('   Make sure these are properly set in your .env file.');
      }
    }
  } catch (err) {
    console.log('Error checking environment files:', err.message);
  }
};

// Check if the backend server is running
const pingBackendServer = async () => {
  return new Promise((resolve) => {
    console.log(`Testing connection to backend server on port ${MAIN_PORT}...`);
    
    const req = http.request({
      method: 'GET',
      hostname: 'localhost',
      port: MAIN_PORT,
      path: '/',
      timeout: TIMEOUT
    }, (res) => {
      console.log(`✅ Backend server responded with status: ${res.statusCode}`);
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          console.log('Response:', parsed);
        } catch (e) {
          console.log('Response body:', data.substring(0, 100) + (data.length > 100 ? '...' : ''));
        }
        resolve(true);
      });
    });
    
    req.on('error', (err) => {
      console.log(`❌ Failed to connect to backend server: ${err.message}`);
      resolve(false);
    });
    
    req.on('timeout', () => {
      console.log('❌ Connection to backend server timed out');
      req.destroy();
      resolve(false);
    });
    
    req.end();
  });
};

// Start a test server to verify port availability
const startTestServer = async (port) => {
  return new Promise((resolve) => {
    try {
      const app = express();
      
      app.get('/', (req, res) => {
        res.json({ success: true, message: 'Test server is running!' });
      });
      
      const server = app.listen(port, () => {
        console.log(`✅ Successfully started test server on port ${port}`);
        resolve(true);
        
        // Auto-close the test server after 2 seconds
        setTimeout(() => {
          server.close(() => {
            console.log(`Test server on port ${port} closed`);
          });
        }, 2000);
      });
      
      server.on('error', (err) => {
        console.log(`❌ Failed to start test server on port ${port}: ${err.message}`);
        resolve(false);
      });
    } catch (err) {
      console.log(`❌ Error starting test server: ${err.message}`);
      resolve(false);
    }
  });
};

// Provide recommendations based on diagnostic results
const provideRecommendations = (portInUse, serverResponding) => {
  console.log('\n===================================');
  console.log('🩺 DIAGNOSIS SUMMARY');
  console.log('===================================');
  
  if (!serverResponding && portInUse) {
    console.log(`
    ⚠️  The backend port (${MAIN_PORT}) is in use, but the server is not responding correctly.
    
    Possible issues:
    1. Another application might be using port ${MAIN_PORT}
    2. The backend server might be running but has crashed or has errors
    3. There might be a firewall or security setting blocking connections
    
    Recommendations:
    1. Stop any existing Node.js processes: 
       - Windows: Open Task Manager and end Node.js processes
       - macOS/Linux: Run 'pkill node' in terminal
    2. Check the backend server logs for errors
    3. Try restarting the backend server with 'npm run dev'
    4. If issues persist, try changing the backend port in the configuration
    `);
  } else if (!serverResponding && !portInUse) {
    console.log(`
    ❌ The backend server is not running and port ${MAIN_PORT} is available.
    
    Recommendations:
    1. Start the backend server by running 'npm run dev' in the backend directory
    2. Check for any error messages during startup
    3. Make sure all dependencies are installed with 'npm install'
    4. Check if your database connection is properly configured
    `);
  } else if (serverResponding) {
    console.log(`
    ✅ Good news! The backend server appears to be running correctly.
    
    If you're still experiencing issues with your application:
    1. Check for CORS configuration issues
    2. Verify API endpoint paths are correct in your frontend code
    3. Check authentication requirements for API endpoints
    4. Examine browser console for any JavaScript errors
    `);
  }
};

// Main diagnostic function
const runDiagnostics = async () => {
  // Check project setup
  const setupOk = checkProjectSetup();
  
  // Check environment configuration
  checkEnvFiles();
  
  // Check for running Node processes
  checkNodeProcesses();
  
  console.log('\n--- Port and Connectivity Tests ---');
  
  // Check if the main port is in use
  const mainPortInUse = await isPortInUse(MAIN_PORT);
  console.log(`Port ${MAIN_PORT} status: ${mainPortInUse ? 'In use' : 'Available'}`);
  
  // Try to ping the server if the port is in use
  let serverResponding = false;
  if (mainPortInUse) {
    serverResponding = await pingBackendServer();
  }
  
  // Try to start a test server on an alternative port
  console.log(`\nTesting if we can start a server on port ${TEST_PORT}...`);
  await startTestServer(TEST_PORT);
  
  // Provide recommendations based on diagnostic results
  provideRecommendations(mainPortInUse, serverResponding);
  
  console.log('\n===================================');
  console.log('🏁 DIAGNOSTICS COMPLETED');
  console.log('===================================');
};

// Run the diagnostics
runDiagnostics();
