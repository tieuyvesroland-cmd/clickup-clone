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

interface IconColorPickerProps {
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
  { name: 'Monitor', component: Monitor, category: 'IT' },
  { name: 'Cpu', component: Cpu, category: 'Développement' },
  { name: 'TrendingUp', component: TrendingUp, category: 'Commercial' },
  { name: 'ShoppingCart', component: ShoppingCart, category: 'Commerce' },
  { name: 'Megaphone', component: Megaphone, category: 'Marketing' },
  { name: 'BarChart2', component: BarChart2, category: 'Analytics' },
  { name: 'Palette', component: Palette, category: 'Design' },
  { name: 'Pen', component: Pen, category: 'Rédaction' },
  { name: 'DollarSign', component: DollarSign, category: 'Finance' },
  { name: 'Calculator', component: Calculator, category: 'Comptabilité' },
  { name: 'Users', component: Users, category: 'RH' },
  { name: 'UserCheck', component: UserCheck, category: 'Recrutement' },
  { name: 'Scale', component: Scale, category: 'Juridique' },
  { name: 'Shield', component: Shield, category: 'Sécurité' },
  { name: 'Package', component: Package, category: 'Logistique' },
  { name: 'Truck', component: Truck, category: 'Transport' },
  { name: 'Factory', component: Factory, category: 'Production' },
  { name: 'Wrench', component: Wrench, category: 'Maintenance' },
  { name: 'ClipboardList', component: ClipboardList, category: 'Administration' },
  { name: 'Building2', component: Building2, category: 'Direction' }
];

export function IconColorPicker({ 
  selectedIcon, 
  selectedColor, 
  onIconChange, 
  onColorChange,
  trigger 
}: IconColorPickerProps) {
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
            <DialogTitle>Choisir l'icône et la couleur</DialogTitle>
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
                      title={icon.category}
                    >
                      <IconComponent 
                        className="h-6 w-6 mb-1" 
                        style={{ color: tempColor }} 
                      />
                      <span className="text-xs text-gray-600">{icon.category}</span>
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
                  className="w-16 h-16 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: tempColor + '20', border: `2px solid ${tempColor}` }}
                >
                  {(() => {
                    const TempIconComponent = getIconComponent(tempIcon);
                    return <TempIconComponent className="h-8 w-8" style={{ color: tempColor }} />;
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
