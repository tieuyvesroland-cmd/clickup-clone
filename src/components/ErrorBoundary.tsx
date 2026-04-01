import React, { Component, ErrorInfo, ReactNode, Suspense } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
  retryCount: number;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, retryCount: 0 };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    // Enhanced error logging
    if (process.env.NODE_ENV === 'development') {
      console.group('🚨 React Error Boundary');
      console.error('Error:', error);
      console.error('Error Info:', errorInfo);
      console.error('Component Stack:', errorInfo.componentStack);
      console.groupEnd();
      
      // Log additional error details
      console.error('Error Timestamp:', new Date().toISOString());
      console.error('User Agent:', navigator.userAgent);
      console.error('URL:', window.location.href);
    }

    // Call custom error handler if provided
    if (this.props.onError) {
      try {
        this.props.onError(error, errorInfo);
      } catch (handlerError) {
        console.error('Error in custom error handler:', handlerError);
      }
    }

    // Update state with error info
    this.setState({ errorInfo });
  }

  handleRetry = () => {
    const { retryCount } = this.state;
    
    // Limit retry attempts to prevent infinite loops
    if (retryCount < 3) {
      this.setState(prevState => ({
        hasError: false,
        error: undefined,
        errorInfo: undefined,
        retryCount: prevState.retryCount + 1
      }));
    } else {
      // After 3 retries, suggest a full reload
      this.handleFullReset();
    }
  };

  handleReset = () => {
    // Clear only app-specific data, not everything
    const keysToRemove = Object.keys(localStorage).filter(key => 
      key.startsWith('taskflow-') || key.startsWith('app-')
    );
    
    keysToRemove.forEach(key => {
      try {
        localStorage.removeItem(key);
      } catch (e) {
        console.warn('Failed to remove localStorage key:', key, e);
      }
    });
    
    // Reset state and reload
    this.setState({ hasError: false, error: undefined, errorInfo: undefined, retryCount: 0 }, () => {
      window.location.reload();
    });
  };

  handleFullReset = () => {
    try {
      localStorage.clear();
    } catch (e) {
      console.warn('Failed to clear localStorage:', e);
    }
    window.location.reload();
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="max-w-md w-full mx-4 p-6 rounded-xl border border-border bg-card shadow-lg">
            <div className="text-center">
              <div className="mb-4">
                <div className="mx-auto h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
                  <svg className="h-6 w-6 text-destructive" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
              </div>
              
              <h1 className="text-xl font-bold text-foreground mb-2">
                Une erreur est survenue
              </h1>
              
              <p className="text-sm text-muted-foreground mb-6">
                L'application a rencontré une erreur. Essayez de réessayer ou rechargez la page.
              </p>

              <div className="space-y-3">
                {this.state.retryCount < 3 && (
                  <button
                    onClick={this.handleRetry}
                    className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
                  >
                    Réessayer {this.state.retryCount > 0 && `(${this.state.retryCount}/3)`}
                  </button>
                )}
                
                <button
                  onClick={this.handleReset}
                  className="w-full px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/90 transition-colors font-medium"
                >
                  Réinitialiser les données
                </button>
                
                <button
                  onClick={this.handleReload}
                  className="w-full px-4 py-2 bg-muted text-muted-foreground rounded-lg hover:bg-muted/90 transition-colors font-medium"
                >
                  Recharger la page
                </button>
              </div>

              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details className="mt-6 text-left">
                  <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground mb-2">
                    🐛 Détails de l'erreur (Développement)
                  </summary>
                  <div className="space-y-2">
                    <div className="text-xs bg-muted p-3 rounded-lg overflow-auto">
                      <strong>Error:</strong>
                      <pre className="mt-1 text-red-600 whitespace-pre-wrap break-words">
                        {this.state.error?.toString()}
                      </pre>
                    </div>
                    {this.state.errorInfo && (
                      <div className="text-xs bg-muted p-3 rounded-lg overflow-auto">
                        <strong>Component Stack:</strong>
                        <pre className="mt-1 text-blue-600 whitespace-pre-wrap break-words">
                          {this.state.errorInfo.componentStack}
                        </pre>
                      </div>
                    )}
                    <div className="text-xs bg-muted p-3 rounded-lg">
                      <strong>Retry Count:</strong> {this.state.retryCount}/3
                    </div>
                  </div>
                </details>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Enhanced Error Boundary for async operations and hooks
export const withErrorBoundary = <P extends object>(
  Component: React.ComponentType<P>,
  fallback?: ReactNode,
  onError?: (error: Error, errorInfo: ErrorInfo) => void
) => {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary fallback={fallback} onError={onError}>
      <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <p className="mt-2 text-sm text-muted-foreground">Chargement...</p>
          </div>
        </div>
      }>
        <Component {...props} />
      </Suspense>
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;
  
  return WrappedComponent;
};

// Async Error Boundary for promises and async operations
export const AsyncErrorBoundary = ({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) => {
  return (
    <ErrorBoundary fallback={fallback}>
      <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <p className="mt-2 text-sm text-muted-foreground">Chargement...</p>
          </div>
        </div>
      }>
        {children}
      </Suspense>
    </ErrorBoundary>
  );
};
