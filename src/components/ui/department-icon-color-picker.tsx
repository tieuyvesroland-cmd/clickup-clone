import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { 
  Monitor, Cpu, TrendingUp, ShoppingCart, Megaphone, BarChart2, 
  Palette, Pen, DollarSign, Calculator, Users, UserCheck, Scale, 
  Shield, Package, Truck, Factory, Wrench, ClipboardList, Building2 
} from 'lucide-react';

interface DepartmentIconColorPickerProps {
  selectedIcon: string;
  selectedColor: string;
  onIconChange: (icon: string) => void;
  onColorChange: (color: string) => void;
  trigger?: React.ReactNode;
}

const colorOptions = [
  { name: 'Purple', value: '#7C3AED' },
  { name: 'Blue', value: '#2563EB' },
  { name: 'Green', value: '#16A34A' },
  { name: 'Orange', value: '#EA580C' },
  { name: 'Red', value: '#DC2626' },
  { name: 'Pink', value: '#DB2777' },
  { name: 'Teal', value: '#0D9488' },
  { name: 'Yellow', value: '#CA8A04' }
];

const iconOptions = [
  { name: 'Monitor', component: Monitor, label: 'Informatique/IT' },
  { name: 'Cpu', component: Cpu, label: 'Développement' },
  { name: 'TrendingUp', component: TrendingUp, label: 'Commercial/Ventes' },
  { name: 'ShoppingCart', component: ShoppingCart, label: 'Commerce' },
  { name: 'Megaphone', component: Megaphone, label: 'Marketing' },
  { name: 'BarChart2', component: BarChart2, label: 'Analytics' },
  { name: 'Palette', component: Palette, label: 'Design/Créatif' },
  { name: 'Pen', component: Pen, label: 'Rédaction' },
  { name: 'DollarSign', component: DollarSign, label: 'Finance' },
  { name: 'Calculator', component: Calculator, label: 'Comptabilité' },
  { name: 'Users', component: Users, label: 'Ressources Humaines' },
  { name: 'UserCheck', component: UserCheck, label: 'RH/Recrutement' },
  { name: 'Scale', component: Scale, label: 'Juridique' },
  { name: 'Shield', component: Shield, label: 'Sécurité' },
  { name: 'Package', component: Package, label: 'Logistique' },
  { name: 'Truck', component: Truck, label: 'Transport' },
  { name: 'Factory', component: Factory, label: 'Production' },
  { name: 'Wrench', component: Wrench, label: 'Maintenance' },
  { name: 'ClipboardList', component: ClipboardList, label: 'Administration' },
  { name: 'Building2', component: Building2, label: 'Direction générale' }
];

export function DepartmentIconColorPicker({ 
  selectedIcon, 
  selectedColor, 
  onIconChange, 
  onColorChange,
  trigger 
}: DepartmentIconColorPickerProps) {
  const [open, setOpen] = useState(false);
  const [tempIcon, setTempIcon] = useState(selectedIcon);
  const [tempColor, setTempColor] = useState(selectedColor);

  const handleOpen = () => {
    setTempIcon(selectedIcon);
    setTempColor(selectedColor);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleConfirm = () => {
    onIconChange(tempIcon);
    onColorChange(tempColor);
    setOpen(false);
  };

  const getIconComponent = (iconName: string) => {
    const icon = iconOptions.find(opt => opt.name === iconName);
    return icon ? icon.component : Building2;
  };

  const IconComponent = getIconComponent(selectedIcon);

  const TriggerButton = trigger || (
    <Button
      type="button"
      variant="outline"
      onClick={handleOpen}
      className="h-12 w-12 p-0 border-2 border-dashed"
      style={{ backgroundColor: selectedColor + '20', borderColor: selectedColor }}
    >
      <IconComponent 
        className="h-6 w-6" 
        style={{ color: selectedColor }} 
      />
    </Button>
  );

  return (
    <>
      {TriggerButton}
      
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Choisir l'icône et la couleur du département</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* COLOR PICKER SECTION */}
            <div>
              <Label className="text-base font-semibold mb-3 block">Couleur</Label>
              <div className="grid grid-cols-8 gap-3">
                {colorOptions.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => setTempColor(color.value)}
                    className={cn(
                      "relative w-12 h-12 rounded-full border-2 transition-all hover:scale-110",
                      tempColor === color.value 
                        ? "border-purple-600 ring-2 ring-purple-200" 
                        : "border-gray-300 hover:border-gray-400"
                    )}
                    style={{ backgroundColor: color.value }}
                    title={color.name}
                  >
                    {tempColor === color.value && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
            
            {/* ICON PICKER SECTION */}
            <div>
              <Label className="text-base font-semibold mb-3 block">Icône</Label>
              <div className="grid grid-cols-5 gap-3">
                {iconOptions.map((icon) => {
                  const IconComponent = icon.component;
                  return (
                    <button
                      key={icon.name}
                      onClick={() => setTempIcon(icon.name)}
                      className={cn(
                        "flex flex-col items-center p-3 rounded-lg border-2 transition-all hover:scale-105",
                        tempIcon === icon.name 
                          ? "border-purple-600 bg-purple-50" 
                          : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                      )}
                      title={icon.label}
                    >
                      <IconComponent 
                        className="h-6 w-6 mb-1" 
                        style={{ color: tempColor }} 
                      />
                      <span className="text-xs text-gray-600 text-center leading-tight">
                        {icon.label.split('/')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            
            {/* PREVIEW */}
            <div>
              <Label className="text-base font-semibold mb-3 block">Aperçu</Label>
              <div className="flex items-center justify-center p-6 border-2 border-dashed border-gray-300 rounded-lg">
                <div 
                  className="w-16 h-16 rounded-xl flex items-center justify-center shadow-sm"
                  style={{ 
                    backgroundColor: tempColor + '15', 
                    border: `2px solid ${tempColor}`,
                    color: tempColor
                  }}
                >
                  {(() => {
                    const TempIconComponent = getIconComponent(tempIcon);
                    return <TempIconComponent className="h-8 w-8" />;
                  })()}
                </div>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={handleClose}>
              Annuler
            </Button>
            <Button onClick={handleConfirm} className="bg-purple-600 hover:bg-purple-700">
              Confirmer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
