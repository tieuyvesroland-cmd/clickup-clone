#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

let serverProcess = null;
let restartCount = 0;
const MAX_RESTARTS = 10;

function startServer() {
  console.log(`🚀 Starting development server (restart #${restartCount + 1})...`);
  
  serverProcess = spawn('npm', ['run', 'dev'], {
    stdio: 'inherit',
    shell: true,
    cwd: path.resolve(__dirname, '..')
  });

  serverProcess.on('close', (code) => {
    console.log(`❌ Server process exited with code: ${code}`);
    
    if (code !== 0 && restartCount < MAX_RESTARTS) {
      console.log(`🔄 Restarting server (${restartCount + 1}/${MAX_RESTARTS})...`);
      restartCount++;
      setTimeout(startServer, 2000); // Wait 2 seconds before restart
    } else if (restartCount >= MAX_RESTARTS) {
      console.log(`🛑 Max restarts reached (${MAX_RESTARTS}). Stopping auto-restart.`);
      process.exit(1);
    } else {
      console.log('✅ Server stopped normally');
      process.exit(0);
    }
  });

  serverProcess.on('error', (error) => {
    console.error('❌ Server error:', error);
    
    if (restartCount < MAX_RESTARTS) {
      console.log(`🔄 Restarting server due to error (${restartCount + 1}/${MAX_RESTARTS})...`);
      restartCount++;
      setTimeout(startServer, 2000);
    } else {
      console.log(`🛑 Max restarts reached (${MAX_RESTARTS}). Stopping auto-restart.`);
      process.exit(1);
    }
  });
}

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n🛑 Received SIGINT. Shutting down server...');
  if (serverProcess) {
    serverProcess.kill('SIGINT');
  }
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Received SIGTERM. Shutting down server...');
  if (serverProcess) {
    serverProcess.kill('SIGTERM');
  }
  process.exit(0);
});

// Start the server
startServer();
