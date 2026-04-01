import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { IconPickerPopup } from './icon-picker-popup';
import { cn } from '@/lib/utils';

interface IconButtonProps {
  selectedIcon: string;
  onIconSelect: (icon: string) => void;
  className?: string;
  disabled?: boolean;
}

export function IconButton({ selectedIcon, onIconSelect, className, disabled = false }: IconButtonProps) {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <Button
        ref={buttonRef}
        type="button"
        variant="outline"
        onClick={() => setIsPopupOpen(true)}
        disabled={disabled}
        className={cn(
          "w-12 h-12 text-2xl p-0 border-2",
          "hover:border-purple-300 hover:bg-purple-50/50",
          "transition-all duration-200",
          className
        )}
      >
        {selectedIcon || '📁'}
      </Button>
      
      <IconPickerPopup
        selectedIcon={selectedIcon}
        onIconSelect={onIconSelect}
        isOpen={isPopupOpen}
        onClose={() => setIsPopupOpen(false)}
        triggerRef={buttonRef}
      />
    </>
  );
}
