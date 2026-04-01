// Development error handling utilities

export const setupDevErrorHandling = () => {
  if (process.env.NODE_ENV !== 'development') return;

  // Catch unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    console.error('🚨 Unhandled Promise Rejection:', event.reason);
    event.preventDefault();
    
    // Show user-friendly error in development
    if (event.reason instanceof Error) {
      console.group('🔍 Promise Rejection Details');
      console.error('Error:', event.reason);
      console.error('Stack:', event.reason.stack);
      console.groupEnd();
    }
  });

  // Catch uncaught errors
  window.addEventListener('error', (event) => {
    console.error('🚨 Uncaught Error:', event.error);
    console.group('🔍 Error Details');
    console.error('Message:', event.message);
    console.error('Filename:', event.filename);
    console.error('Line:', event.lineno);
    console.error('Column:', event.colno);
    console.error('Error Object:', event.error);
    console.groupEnd();
  });

  // Enhanced console logging in development
  const originalConsoleError = console.error;
  console.error = (...args: any[]) => {
    originalConsoleError.apply(console, args);
    
    // Add visual indicator for errors
    if (args.length > 0 && typeof args[0] === 'string') {
      if (args[0].includes('Error') || args[0].includes('error')) {
        console.log('🔥 Check the browser console for error details');
      }
    }
  };

  console.log('✅ Development error handling initialized');
};

export const logComponentError = (componentName: string, error: Error, additionalInfo?: any) => {
  console.group(`🚨 Component Error: ${componentName}`);
  console.error('Error:', error);
  console.error('Stack:', error.stack);
  if (additionalInfo) {
    console.error('Additional Info:', additionalInfo);
  }
  console.groupEnd();
};

export const logAsyncError = (operation: string, error: Error) => {
  console.group(`🔄 Async Error: ${operation}`);
  console.error('Operation:', operation);
  console.error('Error:', error);
  console.error('Stack:', error.stack);
  console.groupEnd();
};

// Development performance monitoring
export const setupPerformanceMonitoring = () => {
  if (process.env.NODE_ENV !== 'development') return;

  // Log slow renders
  let renderStartTime = performance.now();
  
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.name.includes('render') && entry.duration > 100) {
        console.warn(`⚠️ Slow render detected: ${entry.name} took ${entry.duration.toFixed(2)}ms`);
      }
    }
  });
  
  observer.observe({ entryTypes: ['measure', 'navigation'] });
  
  // Monitor memory usage
  if ('memory' in performance) {
    setInterval(() => {
      const memory = (performance as any).memory;
      const usedMB = (memory.usedJSHeapSize / 1048576).toFixed(2);
      const limitMB = (memory.jsHeapSizeLimit / 1048576).toFixed(2);
      
      if (parseFloat(usedMB) > parseFloat(limitMB) * 0.8) {
        console.warn(`⚠️ High memory usage: ${usedMB}MB / ${limitMB}MB`);
      }
    }, 10000); // Check every 10 seconds
  }
};

// Auto-recovery for common development errors
export const attemptErrorRecovery = (error: Error): boolean => {
  if (process.env.NODE_ENV !== 'development') return false;

  const errorMessage = error.message.toLowerCase();
  
  // Common recoverable errors
  if (errorMessage.includes('network') || errorMessage.includes('fetch')) {
    console.log('🔄 Attempting network error recovery...');
    setTimeout(() => {
      window.location.reload();
    }, 2000);
    return true;
  }
  
  if (errorMessage.includes('chunk') || errorMessage.includes('loading')) {
    console.log('🔄 Attempting chunk loading recovery...');
    setTimeout(() => {
      window.location.reload();
    }, 1000);
    return true;
  }
  
  return false;
};

// Development hot reload helper
export const setupHotReloadHelper = () => {
  if (process.env.NODE_ENV !== 'development') return;

  // Notify about successful hot reload
  let lastReload = Date.now();
  
  const checkForReload = () => {
    const currentTime = Date.now();
    if (currentTime - lastReload > 5000) { // 5 seconds
      console.log('🔥 Hot reload ready - making changes will update the app');
    }
  };
  
  setInterval(checkForReload, 1000);
  
  // Listen for HMR updates
  if (import.meta.hot) {
    import.meta.hot.on('vite:beforeUpdate', (event) => {
      console.log(`🔄 Hot updating: ${event.type}`);
      lastReload = Date.now();
    });
    
    import.meta.hot.on('vite:afterUpdate', (event) => {
      console.log(`✅ Hot updated: ${event.type}`);
    });

    // Handle HMR errors gracefully
    import.meta.hot.on('vite:error', (event) => {
      console.error('🔥 HMR Error:', event);
      console.log('💡 Try fixing the error and saving the file again');
    });

    // Accept self-reload for better resilience
    import.meta.hot.accept();
  }
};

// Development server health check
export const setupServerHealthCheck = () => {
  if (process.env.NODE_ENV !== 'development') return;

  let healthCheckInterval: NodeJS.Timeout;
  let consecutiveFailures = 0;
  const maxFailures = 3;

  const checkServerHealth = async () => {
    try {
      const response = await fetch('http://localhost:8080', {
        method: 'HEAD',
        mode: 'no-cors'
      });
      
      consecutiveFailures = 0;
    } catch (error) {
      consecutiveFailures++;
      console.warn(`⚠️ Server health check failed (${consecutiveFailures}/${maxFailures})`);
      
      if (consecutiveFailures >= maxFailures) {
        console.error('💀 Server appears to be down. Attempting recovery...');
        clearInterval(healthCheckInterval);
        
        // Attempt to notify user and suggest manual restart
        setTimeout(() => {
          console.log('🔄 Development server may need manual restart');
          console.log('💡 Try running: npm run dev or npm run dev:resilient');
        }, 2000);
      }
    }
  };

  // Start health checks after initial load
  setTimeout(() => {
    healthCheckInterval = setInterval(checkServerHealth, 10000); // Check every 10 seconds
  }, 5000);
};

// Development error recovery assistant
export const setupErrorRecoveryAssistant = () => {
  if (process.env.NODE_ENV !== 'development') return;

  // Track error patterns
  const errorPatterns: Record<string, number> = {};

  window.addEventListener('error', (event) => {
    const errorType = event.error?.name || 'Unknown';
    errorPatterns[errorType] = (errorPatterns[errorType] || 0) + 1;
    
    // Suggest solutions for common errors
    if (errorPatterns[errorType] > 2) {
      console.log(`💡 Multiple ${errorType} errors detected. Consider:`, {
        'TypeError': 'Check for undefined/null values and object property access',
        'ReferenceError': 'Verify variable declarations and imports',
        'SyntaxError': 'Check for typos, missing brackets, or invalid syntax',
        'NetworkError': 'Check network connectivity and API endpoints'
      }[errorType] || 'Review recent code changes');
    }
  });

  // Provide helpful hints for common development issues
  const originalConsoleWarn = console.warn;
  console.warn = (...args: any[]) => {
    originalConsoleWarn.apply(console, args);
    
    const message = args.join(' ').toLowerCase();
    
    if (message.includes('deprecated')) {
      console.log('💡 Consider updating deprecated APIs for better compatibility');
    }
    
    if (message.includes('performance')) {
      console.log('💡 Consider optimizing performance-critical code');
    }
  };
};
