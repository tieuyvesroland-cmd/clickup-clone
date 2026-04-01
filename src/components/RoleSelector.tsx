import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface RoleSelectorProps {
  member: {
    id: string;
    name: string;
    avatar: string;
    role: 'editor' | 'reader' | 'commenter';
  };
  onRoleChange: (memberId: string, role: 'editor' | 'reader' | 'commenter') => void;
  onRemove: (memberId: string) => void;
  showRemove?: boolean;
  size?: 'sm' | 'md';
}

const roleOptions = [
  { value: 'editor', label: 'Éditeur', icon: '👑', color: 'bg-blue-100 text-blue-700 hover:bg-blue-200' },
  { value: 'reader', label: 'Lecteur', icon: '👁️', color: 'bg-gray-100 text-gray-700 hover:bg-gray-200' },
  { value: 'commenter', label: 'Commentateur', icon: '💬', color: 'bg-green-100 text-green-700 hover:bg-green-200' },
];

export const RoleSelector: React.FC<RoleSelectorProps> = ({
  member,
  onRoleChange,
  onRemove,
  showRemove = true,
  size = 'md'
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const getRoleBadge = () => {
    const roleOption = roleOptions.find(r => r.value === member.role);
    return roleOption || roleOptions[1]; // Default to reader
  };

  const handleRoleSelect = (role: 'editor' | 'reader' | 'commenter') => {
    onRoleChange(member.id, role);
    setIsDropdownOpen(false);
  };

  const dropdownId = `role-dropdown-${member.id}`;

  return (
    <div className={`flex items-center gap-2 ${getRoleBadge().color} px-3 py-${size === 'sm' ? '1' : '2'} rounded-lg`}>
      <Avatar className={`h-${size === 'sm' ? '6' : '8'} w-${size === 'sm' ? '6' : '8'}`}>
        <AvatarImage src={member.avatar} />
        <AvatarFallback className={`text-${size === 'sm' ? 'xs' : 'sm'}`}>
          {member.name.split(' ').map(n => n[0]).join('').toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <span className={`text-${size === 'sm' ? 'sm' : 'base'} font-medium`}>{member.name}</span>
      
      {/* Individual role dropdown for this member */}
      <div className="ml-auto relative">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            const dropdown = document.getElementById(dropdownId);
            if (dropdown) {
              // Close all other dropdowns first
              document.querySelectorAll('[id^="role-dropdown-"]').forEach(el => {
                if (el.id !== dropdownId) {
                  (el as HTMLElement).style.display = 'none';
                }
              });
              dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
            }
          }}
          className={`h-${size === 'sm' ? '6' : '8'} px-2 text-${size === 'sm' ? 'xs' : 'sm'} bg-white text-gray-700 hover:bg-gray-50 border border-gray-200`}
        >
          <span className="mr-1">{getRoleBadge().icon}</span>
          <span>{getRoleBadge().label}</span>
          <span className="ml-1">▼</span>
        </Button>
        <div
          id={dropdownId}
          className="absolute right-0 top-7 z-50 w-40 bg-white border border-gray-200 rounded-md shadow-lg hidden"
        >
          {roleOptions.map((role) => (
            <button
              key={role.value}
              type="button"
              onClick={() => handleRoleSelect(role.value as 'editor' | 'reader' | 'commenter')}
              className="w-full px-3 py-2 text-left hover:bg-gray-100 flex items-center gap-2 text-sm"
            >
              <span>{role.icon}</span>
              <span>{role.label}</span>
            </button>
          ))}
        </div>
      </div>
      
      {showRemove && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onRemove(member.id)}
          className={`h-${size === 'sm' ? '6' : '8'} w-${size === 'sm' ? '6' : '8'} p-0 text-gray-700 hover:text-red-700`}
        >
          <X className={`h-${size === 'sm' ? '3' : '4'} w-${size === 'sm' ? '3' : '4'}`} />
        </Button>
      )}
    </div>
  );
};
