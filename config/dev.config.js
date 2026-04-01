// Configuration for resilient development server
module.exports = {
  // Development server configuration
  server: {
    port: 8080,
    host: true,
    open: true,
    cors: true
  },
  
  // Error handling and recovery
  errorHandling: {
    maxRestarts: 10,
    restartDelay: 2000,
    retryAttempts: 3
  },
  
  // File watching
  watch: {
    extensions: ['ts', 'tsx', 'js', 'jsx'],
    ignored: ['node_modules', 'dist', '.git'],
    usePolling: false
  },
  
  // Build optimization for development
  build: {
    sourcemap: true,
    minify: false,
    target: 'esnext'
  }
};
