import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface SaveIndicatorProps {
  show: boolean;
  message?: string;
}

export function SaveIndicator({ show, message = 'Enregistré ✓' }: SaveIndicatorProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (show) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [show]);

  if (!isVisible) return null;

  return (
    <div className={cn(
      "fixed top-4 right-4 z-50 bg-green-600 text-white px-3 py-2 rounded-lg shadow-lg",
      "text-sm font-medium animate-fade-in transition-all duration-200"
    )}>
      {message}
    </div>
  );
}
