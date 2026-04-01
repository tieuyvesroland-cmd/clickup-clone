import { useState, useCallback, useRef } from 'react';
import { toast } from 'sonner';

interface UseAutoSaveOptions {
  onSave?: (value: any) => void;
  delay?: number;
  showNotification?: boolean;
}

export function useAutoSave<T>({ onSave, delay = 1000, showNotification = true }: UseAutoSaveOptions) {
  const [isSaving, setIsSaving] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const save = useCallback((value: T) => {
    // Clear previous timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set loading state
    setIsSaving(true);

    // Set new timeout for auto-save
    timeoutRef.current = setTimeout(() => {
      try {
        if (onSave) {
          onSave(value);
        }
        if (showNotification) {
          toast.success('Enregistré ✓', { duration: 2000 });
        }
      } catch (error) {
        toast.error('Erreur lors de la sauvegarde');
        console.error('Auto-save error:', error);
      } finally {
        setIsSaving(false);
      }
    }, delay);
  }, [onSave, delay, showNotification]);

  const saveImmediately = useCallback((value: T) => {
    // Clear any pending timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    setIsSaving(true);
    try {
      if (onSave) {
        onSave(value);
      }
      if (showNotification) {
        toast.success('Enregistré ✓', { duration: 2000 });
      }
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde');
      console.error('Immediate save error:', error);
    } finally {
      setIsSaving(false);
    }
  }, [onSave, showNotification]);

  // Cleanup on unmount
  const cleanup = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  }, []);

  return {
    save,
    saveImmediately,
    isSaving,
    cleanup
  };
}
