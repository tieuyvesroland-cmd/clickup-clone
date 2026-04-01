import React from 'react';
import { cn } from '@/lib/utils';
import { DepartmentIcon } from '@/components/DepartmentIcon';

interface DepartmentAvatarProps {
  iconName: string;
  color: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showBorder?: boolean;
  onClick?: () => void;
}

const sizeClasses = {
  sm: 'w-8 h-8',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-20 h-20'
};

const iconSizes = {
  sm: 16,
  md: 24,
  lg: 32,
  xl: 40
};

export function DepartmentAvatar({
  iconName,
  color,
  size = 'md',
  className,
  showBorder = false,
  onClick
}: DepartmentAvatarProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-center rounded-2xl transition-all duration-200',
        sizeClasses[size],
        className,
        onClick && 'cursor-pointer hover:scale-105',
        showBorder && 'border-2'
      )}
      style={{
        backgroundColor: `${color}15`,
        borderColor: showBorder ? `${color}40` : undefined,
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)'
      }}
      onClick={onClick}
    >
      {/* ✅ UTILISE DepartmentIcon au lieu d'afficher le texte */}
      <DepartmentIcon 
        iconName={iconName} 
        color={color} 
        size={iconSizes[size]} 
      />
    </div>
  );
}