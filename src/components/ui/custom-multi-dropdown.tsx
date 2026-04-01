import React, { useState, useRef, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, ChevronDown, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getInitials } from '@/data/mockData';

interface CustomMultiDropdownProps {
  value: string[];
  onValueChange: (value: string[]) => void;
  placeholder: string;
  options: Array<{
    id: string;
    name: string;
    avatar?: string;
    role?: string;
  }>;
  className?: string;
  disabled?: boolean;
}

export function CustomMultiDropdown({ 
  value, 
  onValueChange, 
  placeholder, 
  options, 
  className,
  disabled = false 
}: CustomMultiDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOptions = options.filter(option => value.includes(option.id));
  const availableOptions = options.filter(option => !value.includes(option.id));
  const filteredOptions = availableOptions.filter(option =>
    option.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAdd = (optionId: string) => {
    onValueChange([...value, optionId]);
    setSearchQuery('');
  };

  const handleRemove = (optionId: string) => {
    onValueChange(value.filter(id => id !== optionId));
  };

  return (
    <div ref={dropdownRef} className={cn("relative", className)}>
      {/* Trigger Button */}
      <Button
        type="button"
        variant="outline"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={cn(
          "w-full justify-between text-left font-normal h-auto min-h-[40px] py-2",
          selectedOptions.length === 0 && "text-muted-foreground",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        <div className="flex items-center gap-2 flex-1 flex-wrap">
          {selectedOptions.length === 0 ? (
            <span>{placeholder}</span>
          ) : (
            selectedOptions.map((option) => (
              <div
                key={option.id}
                className="flex items-center gap-1 bg-accent px-2 py-1 rounded-full text-xs"
              >
                {option.avatar && (
                  <Avatar className="h-4 w-4">
                    <AvatarImage src={option.avatar} />
                    <AvatarFallback className="text-[6px]">
                      {getInitials(option.name)}
                    </AvatarFallback>
                  </Avatar>
                )}
                <span className="text-foreground">{option.name}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemove(option.id);
                  }}
                  className="text-muted-foreground hover:text-foreground transition-colors ml-1"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))
          )}
        </div>
        <ChevronDown className={cn(
          "h-4 w-4 transition-transform flex-shrink-0",
          isOpen && "rotate-180"
        )} />
      </Button>

      {/* Dropdown Content */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-60 overflow-hidden">
          {/* Search Bar */}
          <div className="p-2 border-b">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-8"
                autoFocus
              />
            </div>
          </div>

          {/* Options List */}
          <div className="max-h-48 overflow-y-auto">
            {filteredOptions.length === 0 ? (
              <div className="p-3 text-center text-sm text-muted-foreground">
                {searchQuery ? 'Aucun résultat trouvé' : 'Tous les membres ont été sélectionnés'}
              </div>
            ) : (
              filteredOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleAdd(option.id)}
                  className="w-full px-3 py-2 text-left hover:bg-accent hover:text-accent-foreground transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {option.avatar && (
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={option.avatar} />
                        <AvatarFallback className="text-xs">
                          {getInitials(option.name)}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <div className="flex-1">
                      <div className="font-medium">{option.name}</div>
                      {option.role && (
                        <div className="text-xs text-muted-foreground">{option.role}</div>
                      )}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
