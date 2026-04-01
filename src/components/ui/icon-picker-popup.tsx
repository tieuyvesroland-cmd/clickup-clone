import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface IconPickerPopupProps {
  selectedIcon: string;
  onIconSelect: (icon: string) => void;
  isOpen: boolean;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLButtonElement>;
}

// Catégories d'icônes
const iconCategories = {
  tous: [
    '📁', '🏢', '🏭', '🏪', '🏬', '🏛️', '🏗️', '🏘️', '🏚️', '🏠', '🏡', '🏣', '🏤', '🏥', '🏦', '🏧', '🏨', '🏩', '🏫', '🏮', '🏯', '🏰', '🏱', '🏲', '🏳', '🏴', '🏵', '🏶', '🏷', '🏸', '🏹', '🏺', '🏻', '🏼', '🏽', '🏾', '🏿'
  ],
  travail: [
    '🏢', '🏭', '🏪', '🏬', '🏛️', '🏗️', '🏘️', '🏚️', '🏣', '🏤', '🏥', '🏦', '🏧', '🏨', '🏩', '🏫', '🏮', '🏯', '🏰', '🏱', '🏲', '🏷', '🏸', '🏹', '🏺'
  ],
  personnes: [
    '👤', '👥', '👨', '👩', '👧', '👦', '👴', '👵', '👶', '👱', '👲', '👳', '👴', '👵', '👶', '👷', '👸', '👹', '👺', '👻', '👼', '👽', '👾', '👿', '💀', '☠️', '👹', '👺', '👻', '👼', '👽', '👾', '👿'
  ],
  nature: [
    '🌳', '🌲', '🌴', '🌵', '🌾', '🌿', '🍀', '🍁', '🍂', '🍃', '🍄', '🌰', '🌱', '🌼', '🌻', '🌺', '🌸', '🌷', '🌹', '🥀', '🌽', '🌾', '🌿', '🍀', '🍁', '🍂', '🍃', '🍄', '🌰', '🌱', '🌼', '🌻', '🌺'
  ],
  objets: [
    '📁', '📂', '📃', '📄', '📅', '📆', '📇', '📈', '📉', '📊', '📋', '📌', '📍', '📎', '📏', '📐', '📑', '📒', '📓', '📔', '📕', '📗', '📘', '📙', '📚', '📛', '📜', '📝', '📞', '📟', '📠', '📡', '📢', '📣', '📤', '📥'
  ]
};

const categoryLabels = {
  tous: 'Tous',
  travail: 'Travail',
  personnes: 'Personnes',
  nature: 'Nature',
  objets: 'Objets'
};

export function IconPickerPopup({ selectedIcon, onIconSelect, isOpen, onClose, triggerRef }: IconPickerPopupProps) {
  const [activeCategory, setActiveCategory] = useState<keyof typeof iconCategories>('tous');
  const [searchQuery, setSearchQuery] = useState('');
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const popupRef = useRef<HTMLDivElement>(null);

  // Positionnement du popup
  useEffect(() => {
    if (isOpen && triggerRef?.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const popupHeight = 400; // hauteur approximative
      const popupWidth = 400; // largeur approximative
      
      let top = rect.bottom + 8;
      let left = rect.left;
      
      // Ajustement si le popup dépasse en bas
      if (top + popupHeight > window.innerHeight) {
        top = rect.top - popupHeight - 8;
      }
      
      // Ajustement si le popup dépasse à droite
      if (left + popupWidth > window.innerWidth) {
        left = window.innerWidth - popupWidth - 16;
      }
      
      setPosition({ top, left });
    }
  }, [isOpen, triggerRef]);

  // Filtrage des icônes
  const getFilteredIcons = () => {
    let icons = iconCategories[activeCategory];
    
    if (searchQuery.trim()) {
      icons = icons.filter(icon => 
        icon.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    return icons;
  };

  // Fermeture au clic extérieur
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node) &&
          triggerRef?.current && !triggerRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen, onClose, triggerRef]);

  if (!isOpen) return null;

  const filteredIcons = getFilteredIcons();

  return (
    <div
      ref={popupRef}
      className="fixed z-50 bg-card border border-border rounded-lg shadow-lg p-4 w-96 max-h-96 overflow-hidden"
      style={{ top: `${position.top}px`, left: `${position.left}px` }}
    >
      {/* Barre de recherche */}
      <div className="mb-3">
        <Input
          placeholder="Rechercher une icône..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full"
        />
      </div>

      {/* Onglets de catégories */}
      <div className="flex gap-1 mb-3 overflow-x-auto pb-1">
        {Object.entries(categoryLabels).map(([key, label]) => (
          <Button
            key={key}
            variant={activeCategory === key ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveCategory(key as keyof typeof iconCategories)}
            className="text-xs px-2 py-1 whitespace-nowrap"
          >
            {label}
          </Button>
        ))}
      </div>

      {/* Grille d'icônes */}
      <div className="overflow-y-auto max-h-64">
        <div className="grid grid-cols-8 gap-2">
          {filteredIcons.map(icon => (
            <button
              key={icon}
              onClick={() => {
                onIconSelect(icon);
                onClose();
              }}
              className={cn(
                'p-2 text-lg rounded border-2 transition-all hover:scale-110',
                selectedIcon === icon
                  ? 'border-purple-600 bg-purple-50'
                  : 'border-border hover:border-purple-300 hover:bg-purple-50/50'
              )}
              title={`Sélectionner l'icône ${icon}`}
            >
              {icon}
            </button>
          ))}
        </div>
        
        {filteredIcons.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <p>Aucune icône trouvée</p>
            <p className="text-sm mt-1">Essayez une autre recherche ou catégorie</p>
          </div>
        )}
      </div>
    </div>
  );
}
