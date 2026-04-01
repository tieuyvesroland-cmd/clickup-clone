import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface RoleBadgeProps {
  member: {
    id: string;
    name: string;
    avatar: string;
    role: 'editor' | 'reader' | 'commenter';
  };
  size?: 'xs' | 'sm' | 'md';
  showName?: boolean;
}

const roleConfig = {
  editor: { icon: '👑', label: 'Éditeur', color: 'bg-blue-100 text-blue-700' },
  reader: { icon: '👁️', label: 'Lecteur', color: 'bg-gray-100 text-gray-700' },
  commenter: { icon: '💬', label: 'Commentateur', color: 'bg-green-100 text-green-700' },
};

export const RoleBadge: React.FC<RoleBadgeProps> = ({
  member,
  size = 'sm',
  showName = false
}) => {
  const config = roleConfig[member.role] || roleConfig.reader;
  
  const sizeClasses = {
    xs: 'h-4 w-4 text-xs',
    sm: 'h-6 w-6 text-xs',
    md: 'h-8 w-8 text-sm'
  };

  return (
    <div className={`flex items-center gap-1 ${config.color} px-2 py-1 rounded-full`}>
      <Avatar className={sizeClasses[size]}>
        <AvatarImage src={member.avatar} />
        <AvatarFallback className="text-xs">
          {member.name.split(' ').map(n => n[0]).join('').toUpperCase()}
        </AvatarFallback>
      </Avatar>
      {showName && (
        <span className="text-xs font-medium">{member.name}</span>
      )}
      <span className="text-xs">{config.icon}</span>
    </div>
  );
};
