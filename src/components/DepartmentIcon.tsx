import React from 'react';
import { 
  Monitor, Cpu, TrendingUp, ShoppingCart, Megaphone, BarChart2, 
  Palette, Pen, DollarSign, Calculator, Users, UserCheck, Scale, 
  Shield, Package, Truck, Factory, Wrench, ClipboardList, Building2 
} from 'lucide-react';

interface DepartmentIconProps {
  iconName: string;
  color: string;
  size?: number;
  className?: string;
}

const iconMap = {
  Monitor,
  Cpu,
  TrendingUp,
  ShoppingCart,
  Megaphone,
  BarChart2,
  Palette,
  Pen,
  DollarSign,
  Calculator,
  Users,
  UserCheck,
  Scale,
  Shield,
  Package,
  Truck,
  Factory,
  Wrench,
  ClipboardList,
  Building2
};

export function DepartmentIcon({ iconName, color, size = 16, className = "" }: DepartmentIconProps) {
  const IconComponent = iconMap[iconName as keyof typeof iconMap] || Building2;
  
  return (
    <div 
      className={`inline-flex items-center justify-center rounded ${className}`}
      style={{ 
        backgroundColor: color + '20', 
        color: color,
        width: size * 1.5,
        height: size * 1.5
      }}
    >
      <IconComponent size={size} />
    </div>
  );
}

export function getDepartmentIcon(iconName: string) {
  return iconMap[iconName as keyof typeof iconMap] || Building2;
}
