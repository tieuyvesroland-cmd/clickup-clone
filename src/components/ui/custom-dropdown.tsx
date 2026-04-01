import React, { useState, useRef, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, ChevronDown, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getInitials } from '@/data/mockData';

interface CustomDropdownProps {
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  items?: Array<{
    value: string;
    label: string;
    icon?: string;
    color?: string;
  }>;
  options?: Array<{
    id: string;
    name: string;
    avatar?: string;
    emoji?: string;
    icon?: React.ReactNode;
    color?: string;
  }>;
  className?: string;
  disabled?: boolean;
}

interface CustomMultiDropdownProps {
  value: string[];
  onValueChange: (value: string[]) => void;
  placeholder?: string;
  items?: Array<{
    value: string;
    label: string;
    icon?: string;
  }>;
  className?: string;
  disabled?: boolean;
}

export function CustomDropdown({ 
  value, 
  onValueChange, 
  placeholder = "Sélectionner...", 
  items, 
  options, 
  className,
  disabled = false 
}: CustomDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Support both formats: items (new) and options (old)
  const dropdownItems = items || options?.map(opt => ({
    value: opt.id,
    label: opt.name,
    icon: opt.emoji || opt.icon,
    color: opt.color
  })) || [];

  const selectedItem = dropdownItems.find(item => item.value === value);
  const filteredItems = dropdownItems.filter(item =>
    item.label.toLowerCase().includes(searchQuery.toLowerCase())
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

  const handleSelect = (itemValue: string) => {
    onValueChange(itemValue);
    setIsOpen(false);
    setSearchQuery('');
  };

  return (
    <div ref={dropdownRef} className={cn("relative", className)}>
      {/* Trigger Button */}
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          if (!disabled) {
            setIsOpen(!isOpen);
          }
        }}
        disabled={disabled}
        className={cn(
          "w-full justify-between text-left font-normal",
          !selectedItem && "text-muted-foreground",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        <div className="flex items-center gap-2 flex-1">
          {selectedItem?.icon && (
            <span className="text-lg">{selectedItem.icon}</span>
          )}
          <span className="truncate">
            {selectedItem?.label || placeholder}
          </span>
        </div>
        <ChevronDown className={cn(
          "h-4 w-4 transition-transform",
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
            {filteredItems.length === 0 ? (
              <div className="p-3 text-center text-sm text-muted-foreground">
                Aucun résultat trouvé
              </div>
            ) : (
              filteredItems.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => handleSelect(item.value)}
                  className={cn(
                    "w-full px-3 py-2 text-left hover:bg-accent hover:text-accent-foreground transition-colors",
                    "flex items-center gap-3",
                    value === item.value && "bg-accent text-accent-foreground"
                  )}
                >
                  {item.icon && (
                    <span className="text-lg">{item.icon}</span>
                  )}
                  <span className="flex-1 truncate">{item.label}</span>
                  {value === item.value && (
                    <X className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function CustomMultiDropdown({ 
  value, 
  onValueChange, 
  placeholder = "Sélectionner...", 
  items = [],
  className,
  disabled = false 
}: CustomMultiDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedItems = items.filter(item => value.includes(item.value));
  const filteredItems = items.filter(item =>
    item.label.toLowerCase().includes(searchQuery.toLowerCase()) && !value.includes(item.value)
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

  const handleAddItem = (itemValue: string) => {
    const newValue = [...value, itemValue];
    onValueChange(newValue);
    setSearchQuery('');
  };

  const handleRemoveItem = (itemValue: string) => {
    const newValue = value.filter(v => v !== itemValue);
    onValueChange(newValue);
  };

  return (
    <div ref={dropdownRef} className={cn("relative", className)}>
      {/* Trigger Button */}
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          if (!disabled) {
            setIsOpen(!isOpen);
          }
        }}
        disabled={disabled}
        className={cn(
          "w-full justify-between text-left font-normal",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        <div className="flex items-center gap-2 flex-1">
          {selectedItems.length > 0 ? (
            <span className="truncate">
              {selectedItems.length} élément{selectedItems.length > 1 ? 's' : ''} sélectionné{selectedItems.length > 1 ? 's' : ''}
            </span>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
        </div>
        <ChevronDown className={cn(
          "h-4 w-4 transition-transform",
          isOpen && "rotate-180"
        )} />
      </Button>

      {/* Selected Items */}
      {selectedItems.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {selectedItems.map(item => (
            <div
              key={item.value}
              className="flex items-center gap-1 px-2 py-1 bg-accent text-accent-foreground rounded text-sm"
            >
              {item.icon && <span className="text-xs">{item.icon}</span>}
              <span className="truncate">{item.label}</span>
              <button
                onClick={() => handleRemoveItem(item.value)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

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
            {filteredItems.length === 0 ? (
              <div className="p-3 text-center text-sm text-muted-foreground">
                {searchQuery ? 'Aucun résultat trouvé' : 'Tous les éléments sont sélectionnés'}
              </div>
            ) : (
              filteredItems.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => handleAddItem(item.value)}
                  className="w-full px-3 py-2 text-left hover:bg-accent hover:text-accent-foreground transition-colors flex items-center gap-3"
                >
                  {item.icon && <span className="text-lg">{item.icon}</span>}
                  <span className="flex-1 truncate">{item.label}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
