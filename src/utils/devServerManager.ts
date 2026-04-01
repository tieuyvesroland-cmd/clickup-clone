// Development error recovery utility
import { exec } from 'child_process';
import { watch } from 'chokidar';
import { debounce } from 'lodash';

class DevServerManager {
  private serverProcess: any = null;
  private isRestarting = false;
  private restartCount = 0;
  private maxRestarts = 10;
  private watcher: any = null;

  constructor() {
    this.setupProcessHandlers();
  }

  private setupProcessHandlers() {
    // Handle process termination
    process.on('SIGINT', () => {
      console.log('\n🛑 Shutting down development server...');
      this.stopServer();
      process.exit(0);
    });

    process.on('SIGTERM', () => {
      console.log('\n🛑 Shutting down development server...');
      this.stopServer();
      process.exit(0);
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      console.error('💥 Uncaught Exception:', error);
      this.restartServer('Uncaught exception');
    });

    process.on('unhandledRejection', (reason, promise) => {
      console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
      this.restartServer('Unhandled rejection');
    });
  }

  private startServer() {
    if (this.serverProcess) {
      this.stopServer();
    }

    console.log('🚀 Starting development server...');
    
    this.serverProcess = exec('npm run dev', (error: any, stdout: any, stderr: any) => {
      if (error) {
        console.error('❌ Server error:', error.message);
        if (this.restartCount < this.maxRestarts) {
          this.restartServer('Server error');
        } else {
          console.error('💀 Max restart attempts reached. Please check your code and restart manually.');
        }
        return;
      }
    });

    this.serverProcess.stdout?.on('data', (data: string) => {
      console.log(data.toString());
    });

    this.serverProcess.stderr?.on('data', (data: string) => {
      const output = data.toString();
      
      // Check for specific error patterns that should trigger restart
      if (output.includes('TypeError') || 
          output.includes('ReferenceError') || 
          output.includes('SyntaxError') ||
          output.includes('Cannot read propert') ||
          output.includes('Failed to compile')) {
        console.error('🔥 Compilation error detected, scheduling restart...');
        this.scheduleRestart('Compilation error');
      } else {
        console.error(output);
      }
    });

    this.serverProcess.on('exit', (code: number) => {
      if (code !== 0 && !this.isRestarting) {
        console.log(`📴 Server exited with code ${code}`);
        if (this.restartCount < this.maxRestarts) {
          this.restartServer(`Server exit (code: ${code})`);
        }
      }
    });
  }

  private stopServer() {
    if (this.serverProcess) {
      console.log('🛑 Stopping current server...');
      this.serverProcess.kill('SIGTERM');
      this.serverProcess = null;
    }
  }

  private scheduleRestart(reason: string) {
    // Debounce restarts to avoid rapid cycling
    const debouncedRestart = debounce(() => {
      this.restartServer(reason);
    }, 1000);

    debouncedRestart();
  }

  private restartServer(reason: string) {
    if (this.isRestarting) {
      console.log('⏳ Restart already in progress...');
      return;
    }

    this.isRestarting = true;
    this.restartCount++;

    console.log(`🔄 Restarting server (${this.restartCount}/${this.maxRestarts}) - Reason: ${reason}`);

    setTimeout(() => {
      this.stopServer();
      this.startServer();
      this.isRestarting = false;
    }, 2000);
  }

  public start() {
    console.log('🎯 Development Server Manager Started');
    console.log('📁 Watching for file changes...');
    
    // Watch for file changes
    this.watcher = watch('src', {
      ignored: /node_modules/,
      persistent: true,
      ignoreInitial: true
    });

    this.watcher.on('change', (path: string) => {
      console.log(`📝 File changed: ${path}`);
    });

    this.watcher.on('add', (path: string) => {
      console.log(`➕ File added: ${path}`);
    });

    this.watcher.on('unlink', (path: string) => {
      console.log(`➖ File removed: ${path}`);
    });

    // Start the server
    this.startServer();
  }

  public stop() {
    console.log('🛑 Stopping Development Server Manager...');
    this.stopServer();
    if (this.watcher) {
      this.watcher.close();
    }
  }
}

// Start the development server manager
const manager = new DevServerManager();
manager.start();
