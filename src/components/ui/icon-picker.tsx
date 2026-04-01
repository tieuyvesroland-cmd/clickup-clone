import React from 'react';
import { cn } from '@/lib/utils';
import { 
  Monitor, Cpu, TrendingUp, ShoppingCart, Megaphone, BarChart2, 
  Palette, DollarSign, Calculator, Users, UserCheck, Scale, 
  Shield, Package, Truck, Factory, Wrench, ClipboardList, Building2 
} from 'lucide-react';

interface IconPickerProps {
  selectedIcon: string;
  onIconSelect: (icon: string) => void;
  className?: string;
}

// Icônes existantes (emojis)
const emojiIcons = [
  '📁', '🏢', '🏭', '🏪', '🏬', '🏢', '🏛️', '🏗️', '🏘️', '🏚️', '🏠', '🏡', '🏢', '🏣', '🏤', '🏥', '🏦', '🏧', '🏨', '🏩', '🏪', '🏫', '🏬', '🏭', '🏮', '🏯', '🏰', '🏱', '🏲', '🏳', '🏴', '🏵', '🏶', '🏷', '🏸', '🏹', '🏺', '🏻', '🏼', '🏽', '🏾', '🏿'
];

// Nouvelles icônes spécifiques aux départements (lucide-react)
const departmentIcons = [
  { name: 'Monitor', component: Monitor, label: 'Informatique/IT' },
  { name: 'Cpu', component: Cpu, label: 'Développement' },
  { name: 'TrendingUp', component: TrendingUp, label: 'Commercial/Ventes' },
  { name: 'ShoppingCart', component: ShoppingCart, label: 'Commerce' },
  { name: 'Megaphone', component: Megaphone, label: 'Marketing' },
  { name: 'BarChart2', component: BarChart2, label: 'Analytics' },
  { name: 'Palette', component: Palette, label: 'Design/Créatif' },
  { name: 'DollarSign', component: DollarSign, label: 'Finance' },
  { name: 'Calculator', component: Calculator, label: 'Comptabilité' },
  { name: 'Users', component: Users, label: 'Ressources Humaines' },
  { name: 'UserCheck', component: UserCheck, label: 'Recrutement' },
  { name: 'Scale', component: Scale, label: 'Juridique' },
  { name: 'Shield', component: Shield, label: 'Sécurité' },
  { name: 'Package', component: Package, label: 'Logistique' },
  { name: 'Truck', component: Truck, label: 'Transport' },
  { name: 'Factory', component: Factory, label: 'Production' },
  { name: 'Wrench', component: Wrench, label: 'Maintenance' },
  { name: 'ClipboardList', component: ClipboardList, label: 'Administration' },
  { name: 'Building2', component: Building2, label: 'Direction' }
];

// Combiner les deux listes
const allIcons = [...emojiIcons, ...departmentIcons.map(icon => icon.name)];

export function IconPicker({ selectedIcon, onIconSelect, className }: IconPickerProps) {
  const getIconComponent = (iconName: string) => {
    const icon = departmentIcons.find(icon => icon.name === iconName);
    return icon ? icon.component : null;
  };

  return (
    <div className={cn("space-y-4", className)}>
      <label className="text-sm font-medium text-foreground">Icône</label>
      
      {/* Section des emojis existants */}
      <div>
        <p className="text-xs text-muted-foreground mb-2">Icônes générales</p>
        <div className="grid grid-cols-10 gap-2">
          {emojiIcons.map(icon => (
            <button
              key={icon}
              onClick={() => onIconSelect(icon)}
              className={cn(
                'p-3 text-lg rounded-lg border-2 transition-all',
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
      </div>
      
      {/* Section des nouvelles icônes de département */}
      <div>
        <p className="text-xs text-muted-foreground mb-2">Icônes spécifiques aux départements</p>
        <div className="grid grid-cols-5 gap-2">
          {departmentIcons.map(icon => {
            const IconComponent = icon.component;
            return (
              <button
                key={icon.name}
                onClick={() => onIconSelect(icon.name)}
                className={cn(
                  'p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-1',
                  selectedIcon === icon.name 
                    ? 'border-purple-600 bg-purple-50' 
                    : 'border-border hover:border-purple-300 hover:bg-purple-50/50'
                )}
                title={`Sélectionner l'icône ${icon.label}`}
              >
                <IconComponent className="h-6 w-6" />
                <span className="text-xs text-muted-foreground leading-tight text-center">
                  {icon.label.split('/')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
