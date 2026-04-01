import { useState, useCallback } from 'react';

interface ErrorState {
  error: Error | null;
  hasError: boolean;
}

export const useErrorHandler = () => {
  const [errorState, setErrorState] = useState<ErrorState>({
    error: null,
    hasError: false
  });

  const handleError = useCallback((error: Error | string) => {
    const errorObj = typeof error === 'string' ? new Error(error) : error;
    
    console.error('🚨 Error caught by useErrorHandler:', errorObj);
    
    setErrorState({
      error: errorObj,
      hasError: true
    });

    // Auto-retry logic for network errors
    if (errorObj.message.includes('fetch') || errorObj.message.includes('network')) {
      setTimeout(() => {
        setErrorState({ error: null, hasError: false });
      }, 3000);
    }
  }, []);

  const clearError = useCallback(() => {
    setErrorState({
      error: null,
      hasError: false
    });
  }, []);

  const retry = useCallback(async (fn: () => Promise<any>, maxRetries = 3) => {
    let lastError: Error;
    
    for (let i = 0; i < maxRetries; i++) {
      try {
        const result = await fn();
        clearError();
        return result;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        console.warn(`Retry ${i + 1}/${maxRetries} failed:`, lastError);
        
        // Wait before retrying (exponential backoff)
        if (i < maxRetries - 1) {
          await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
        }
      }
    }
    
    handleError(lastError!);
    throw lastError;
  }, [handleError, clearError]);

  return {
    error: errorState.error,
    hasError: errorState.hasError,
    handleError,
    clearError,
    retry
  };
};

// Safe async wrapper
export const safeAsync = async <T>(
  asyncFn: () => Promise<T>,
  errorHandler?: (error: Error) => void
): Promise<T | null> => {
  try {
    return await asyncFn();
  } catch (error) {
    const errorObj = error instanceof Error ? error : new Error(String(error));
    console.error('🚨 Safe async error:', errorObj);
    
    if (errorHandler) {
      errorHandler(errorObj);
    }
    
    return null;
  }
};

// Safe wrapper for any function
export const safeFn = <T extends (...args: any[]) => any>(
  fn: T,
  errorHandler?: (error: Error) => void
): T => {
  return ((...args: Parameters<T>) => {
    try {
      return fn(...args);
    } catch (error) {
      const errorObj = error instanceof Error ? error : new Error(String(error));
      console.error('🚨 Safe function error:', errorObj);
      
      if (errorHandler) {
        errorHandler(errorObj);
      }
      
      return null;
    }
  }) as T;
};
