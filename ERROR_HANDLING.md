# Error Handling and Development Server Stability

This document outlines the comprehensive error handling system implemented to ensure the development server stays running and TypeScript errors don't crash the application.

## 🛡️ Error Boundaries

### Global Error Boundary
- **Location**: `src/components/ErrorBoundary.tsx`
- **Purpose**: Catches all React component errors and prevents app crashes
- **Features**:
  - Retry mechanism (up to 3 attempts)
  - Selective data reset (only app-specific data)
  - French error messages
  - Development error details
  - Custom fallback support

### Route-Level Error Boundaries
- **Location**: `src/App.tsx`
- **Purpose**: Wraps each route component with individual error boundaries
- **Components Protected**:
  - Dashboard, Inbox, Departments, Projects
  - Tasks, Teams, Calendar, Settings
  - All other pages and layouts

## 🔧 Development Error Handling

### Automatic Error Recovery
```typescript
// Setup in main.tsx
setupDevErrorHandling();        // Catches unhandled promises/errors
setupPerformanceMonitoring();   // Monitors slow renders and memory
setupHotReloadHelper();        // Enhances HMR experience
```

### Error Logging
- **Component Errors**: `logComponentError()`
- **Async Errors**: `logAsyncError()`
- **Network Errors**: Auto-recovery with page reload
- **Chunk Loading Errors**: Automatic recovery

## 🚀 Development Server Scripts

### Available Scripts
```bash
npm run dev          # Standard development server
npm run dev:watch    # Enhanced file watching
npm run dev:restart  # Auto-restart on file changes (via nodemon)
```

### Auto-Restart Features
- **File Watching**: Monitors `src/**/*.{ts,tsx,js,jsx}`
- **Auto-Restart**: Restarts server when files change
- **Error Recovery**: Recovers from crashes automatically
- **Dependencies**: Uses nodemon for process management

## 🔄 React Query Error Handling

### Query Configuration
```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,                    // Retry failed requests 3 times
      retryDelay: exponential,     // Exponential backoff
      staleTime: 5 * 60 * 1000,    // 5 minutes cache
      refetchOnWindowFocus: false, // Prevent unnecessary refetches
    },
    mutations: {
      retry: 1,                   // Retry mutations once
    },
  },
});
```

### Safe Async Operations
```typescript
// Use the safeAsync wrapper
const result = await safeAsync(
  () => apiCall(),
  (error) => handleError(error)
);

// Or use the useErrorHandler hook
const { handleError, retry } = useErrorHandler();
```

## 📊 Performance Monitoring

### Development Mode Features
- **Slow Render Detection**: Warns about renders >100ms
- **Memory Monitoring**: Alerts when memory usage >80%
- **Hot Reload Tracking**: Logs HMR updates
- **Component Error Tracking**: Detailed error logging

### Performance Metrics
```typescript
// Automatic monitoring in development
- Render time tracking
- Memory usage alerts
- Network error recovery
- Chunk loading optimization
```

## 🛠️ Error Recovery Strategies

### 1. Component-Level Recovery
```typescript
// Automatic retry with error boundary
<ErrorBoundary>
  <MyComponent />
</ErrorBoundary>
```

### 2. Async Operation Recovery
```typescript
// Retry mechanism for failed operations
const { retry } = useErrorHandler();
await retry(apiCall, 3); // Max 3 retries
```

### 3. Network Error Recovery
```typescript
// Automatic recovery for network issues
if (error.message.includes('network')) {
  setTimeout(() => window.location.reload(), 2000);
}
```

### 4. Chunk Loading Recovery
```typescript
// Handle dynamic import failures
if (error.message.includes('chunk')) {
  window.location.reload(); // Soft reload
}
```

## 🐛 Debugging Features

### Development Console
- **Enhanced Error Logging**: Grouped and formatted errors
- **Component Stack Traces**: Detailed React error information
- **Performance Warnings**: Slow render and memory alerts
- **Hot Reload Notifications**: HMR status updates

### Error Details in Development
```typescript
// Automatic error details display
- Error message and stack trace
- Component stack information
- Retry count and attempts
- Recovery suggestions
```

## 📝 Best Practices

### For Developers
1. **Use Error Boundaries**: Wrap components that might fail
2. **Safe Async Operations**: Use `safeAsync` or `useErrorHandler`
3. **TypeScript Safety**: Fix type errors to prevent runtime issues
4. **Error Logging**: Log errors with context for debugging

### Error Handling Patterns
```typescript
// ✅ Good: Safe async with error handling
const result = await safeAsync(() => {
  return await api.getData();
}, handleError);

// ✅ Good: Component with error boundary
const SafeComponent = withErrorBoundary(MyComponent);

// ❌ Bad: Unsafe async without error handling
const data = await api.getData(); // Might crash
```

## 🔄 Hot Module Replacement (HMR)

### Enhanced HMR Features
- **Fast Refresh**: Automatic component updates
- **State Preservation**: Maintains component state during updates
- **Error Recovery**: Recovers from HMR failures
- **Update Notifications**: Console logging for HMR events

### HMR Error Handling
```typescript
// Automatic HMR error recovery
if (import.meta.hot) {
  import.meta.hot.on('vite:error', (error) => {
    console.error('HMR Error:', error);
    // Attempt recovery
  });
}
```

## 🚨 Emergency Recovery

### Last Resort Options
1. **Soft Reload**: `window.location.reload()`
2. **Hard Reset**: Clear localStorage + reload
3. **Full Reset**: Clear all data + reload

### Recovery Triggers
- Multiple component errors (>3 retries)
- Network errors with no recovery
- Chunk loading failures
- Memory usage warnings

## 📈 Monitoring and Alerts

### Development Alerts
- **High Memory Usage**: >80% of limit
- **Slow Renders**: >100ms render time
- **Failed Requests**: Network errors
- **TypeScript Errors**: Compilation issues

### Production Considerations
- Error reporting service integration
- User-friendly error messages
- Graceful degradation
- Performance monitoring

---

## 🔧 Quick Start

1. **Start Development Server**:
   ```bash
   npm run dev:restart  # Auto-restart enabled
   ```

2. **Add Error Boundaries**:
   ```typescript
   import { withErrorBoundary } from '@/components/ErrorBoundary';
   const SafeComponent = withErrorBoundary(MyComponent);
   ```

3. **Handle Async Errors**:
   ```typescript
   import { useErrorHandler } from '@/hooks/useErrorHandler';
   const { handleError, retry } = useErrorHandler();
   ```

4. **Monitor Performance**:
   - Check console for performance warnings
   - Monitor memory usage alerts
   - Watch for HMR notifications

This comprehensive error handling system ensures that the development server remains stable and provides excellent debugging capabilities throughout the development process.
