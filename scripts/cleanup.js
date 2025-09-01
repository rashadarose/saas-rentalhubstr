#!/usr/bin/env node

const { execSync } = require('child_process');
const os = require('os');

console.log('🧹 Cleaning up existing processes...');

function killProcessesOnPorts() {
  const ports = [3000, 3001, 5000];
  
  ports.forEach(port => {
    try {
      if (os.platform() === 'win32') {
        // Windows
        const result = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
        const lines = result.split('\n').filter(line => line.includes('LISTENING'));
        
        lines.forEach(line => {
          const parts = line.trim().split(/\s+/);
          const pid = parts[parts.length - 1];
          if (pid && !isNaN(pid)) {
            try {
              execSync(`taskkill /F /PID ${pid}`, { stdio: 'ignore' });
              console.log(`✅ Killed process on port ${port} (PID: ${pid})`);
            } catch (e) {
              // Process might already be dead
            }
          }
        });
      } else {
        // Unix/Linux/macOS
        try {
          const pid = execSync(`lsof -ti:${port}`, { encoding: 'utf8' }).trim();
          if (pid) {
            execSync(`kill -9 ${pid}`, { stdio: 'ignore' });
            console.log(`✅ Killed process on port ${port} (PID: ${pid})`);
          }
        } catch (e) {
          // No process on this port
        }
      }
    } catch (error) {
      // Port not in use, which is fine
    }
  });
}

function killNodeProcesses() {
  try {
    if (os.platform() === 'win32') {
      // Kill all node processes (be careful!)
      execSync('taskkill /F /IM node.exe', { stdio: 'ignore' });
      console.log('💀 Killed all Node.js processes');
    } else {
      execSync('pkill -f node', { stdio: 'ignore' });
      console.log('💀 Killed all Node.js processes');
    }
  } catch (error) {
    console.log('ℹ️  No Node.js processes to kill');
  }
}

// First try gentle port cleanup
killProcessesOnPorts();

// Wait a moment
setTimeout(() => {
  // If ports are still busy, do aggressive cleanup
  const stillBusy = [3000, 3001, 5000].some(port => {
    try {
      if (os.platform() === 'win32') {
        const result = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
        return result.includes('LISTENING');
      } else {
        const result = execSync(`lsof -ti:${port}`, { encoding: 'utf8' });
        return result.trim().length > 0;
      }
    } catch (e) {
      return false;
    }
  });

  if (stillBusy) {
    console.log('⚠️  Some ports still busy, doing aggressive cleanup...');
    killNodeProcesses();
  }

  console.log('✅ Cleanup complete!');
}, 1000);
