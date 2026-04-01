import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { X, Search, Building2, Users, FolderOpen, Settings, Mail, Calendar, Star, Heart, MessageSquare, Phone, Briefcase, CheckSquare, TrendingUp, BarChart3, Clock, AlertTriangle, CheckCircle } from 'lucide-react';
import { DepartmentIconColorPicker } from '@/components/ui/department-icon-color-picker';
import { DepartmentAvatar } from '@/components/DepartmentAvatar';
import { useApp } from '@/contexts/AppContext';
import { getInitials } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface DepartmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function DepartmentModal({ open, onOpenChange }: DepartmentModalProps) {
  const { users, addDepartment, currentWorkspace } = useApp();
  
  // Form state
  const [deptName, setDeptName] = useState('');
  const [deptDescription, setDeptDescription] = useState('');
  const [deptIcon, setDeptIcon] = useState('Building2');
  const [deptColor, setDeptColor] = useState('#7C3AED');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  const handleCreateDepartment = () => {
    if (!deptName.trim()) {
      toast.error('Le nom du département est requis');
      return;
    }

    try {
      addDepartment({
        name: deptName,
        description: deptDescription,
        icon: deptIcon,
        color: deptColor,
        workspaceId: currentWorkspace?.id || ''
      });

      toast.success('Département créé avec succès');
      
      // Reset form
      setDeptName('');
      setDeptDescription('');
      setDeptIcon('Building2');
      setDeptColor('#7C3AED');
      setSelectedMembers([]);
      
      onOpenChange(false);
    } catch (error) {
      toast.error('Erreur lors de la création du département');
    }
  };

  const handleAddMember = (memberId: string) => {
    setSelectedMembers(prev => [...prev, memberId]);
  };

  const handleRemoveSelectedMember = (memberId: string) => {
    setSelectedMembers(prev => prev.filter(id => id !== memberId));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Créer un nouveau département</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Department Name */}
          <div>
            <Label htmlFor="deptName">Nom du département *</Label>
            <Input
              id="deptName"
              value={deptName}
              onChange={(e) => setDeptName(e.target.value)}
              placeholder="Entrez le nom du département..."
              className="mt-1"
            />
          </div>
          
          {/* Description */}
          <div>
            <Label htmlFor="deptDescription">Description</Label>
            <Textarea
              id="deptDescription"
              value={deptDescription}
              onChange={(e) => setDeptDescription(e.target.value)}
              placeholder="Décrivez le département..."
              className="mt-1"
              rows={3}
            />
          </div>
          
          {/* Department Design Section */}
          <div className="space-y-6">
            {/* Aperçu en temps réel */}
            <div className="flex flex-col items-center space-y-4">
              <Label className="text-base font-semibold">Aperçu du département</Label>
              <div className="relative">
                <DepartmentAvatar
                  iconName={deptIcon}
                  color={deptColor}
                  size="xl"
                />
                {deptName && (
                  <div className="text-center mt-3">
                    <p className="font-semibold text-lg text-foreground">{deptName}</p>
                    {deptDescription && (
                      <p className="text-sm text-muted-foreground mt-1 max-w-xs text-center">
                        {deptDescription}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
            
            {/* Combined Icon and Color Picker */}
            <div>
              <Label>Icône et couleur du département</Label>
              <div className="mt-2">
                <DepartmentIconColorPicker
                  selectedIcon={deptIcon}
                  selectedColor={deptColor}
                  onIconChange={setDeptIcon}
                  onColorChange={setDeptColor}
                />
              </div>
            </div>
          </div>
            
            {/* Grille de choix d'icônes */}
            <div>
              <Label className="text-base font-semibold">Icône du département</Label>
              <div className="grid grid-cols-6 gap-3 mt-2">
                {['Building2', 'Users', 'FolderOpen', 'Settings', 'Mail', 'Calendar', 'Star', 'Heart', 'MessageSquare', 'Phone', 'Briefcase', 'CheckSquare', 'TrendingUp', 'BarChart3', 'Clock', 'AlertTriangle', 'CheckCircle'].map((iconName, index) => {
                  const isSelected = deptIcon === iconName;
                  return (
                    <button
                      key={iconName}
                      type="button"
                      onClick={() => setDeptIcon(iconName)}
                      className={cn(
                        "flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all hover:border-purple-500 hover:shadow-md",
                        isSelected 
                          ? "border-purple-500 bg-purple-50 shadow-lg ring-2 ring-purple-500 ring-offset-2" 
                          : "border-gray-200 hover:border-gray-300"
                      )}
                    >
                      <div className="text-2xl mb-1">
                        {iconName === 'Building2' && <Building2 size={24} className={cn("transition-colors", isSelected ? "text-purple-600" : "text-gray-600")} />}
                        {iconName === 'Users' && <Users size={24} className={cn("transition-colors", isSelected ? "text-purple-600" : "text-gray-600")} />}
                        {iconName === 'FolderOpen' && <FolderOpen size={24} className={cn("transition-colors", isSelected ? "text-purple-600" : "text-gray-600")} />}
                        {iconName === 'Settings' && <Settings size={24} className={cn("transition-colors", isSelected ? "text-purple-600" : "text-gray-600")} />}
                        {iconName === 'Mail' && <Mail size={24} className={cn("transition-colors", isSelected ? "text-purple-600" : "text-gray-600")} />}
                        {iconName === 'Calendar' && <Calendar size={24} className={cn("transition-colors", isSelected ? "text-purple-600" : "text-gray-600")} />}
                        {iconName === 'Star' && <Star size={24} className={cn("transition-colors", isSelected ? "text-purple-600" : "text-gray-600")} />}
                        {iconName === 'Heart' && <Heart size={24} className={cn("transition-colors", isSelected ? "text-purple-600" : "text-gray-600")} />}
                        {iconName === 'MessageSquare' && <MessageSquare size={24} className={cn("transition-colors", isSelected ? "text-purple-600" : "text-gray-600")} />}
                        {iconName === 'Phone' && <Phone size={24} className={cn("transition-colors", isSelected ? "text-purple-600" : "text-gray-600")} />}
                        {iconName === 'Briefcase' && <Briefcase size={24} className={cn("transition-colors", isSelected ? "text-purple-600" : "text-gray-600")} />}
                        {iconName === 'CheckSquare' && <CheckSquare size={24} className={cn("transition-colors", isSelected ? "text-purple-600" : "text-gray-600")} />}
                        {iconName === 'TrendingUp' && <TrendingUp size={24} className={cn("transition-colors", isSelected ? "text-purple-600" : "text-gray-600")} />}
                        {iconName === 'BarChart3' && <BarChart3 size={24} className={cn("transition-colors", isSelected ? "text-purple-600" : "text-gray-600")} />}
                        {iconName === 'Clock' && <Clock size={24} className={cn("transition-colors", isSelected ? "text-purple-600" : "text-gray-600")} />}
                        {iconName === 'AlertTriangle' && <AlertTriangle size={24} className={cn("transition-colors", isSelected ? "text-purple-600" : "text-gray-600")} />}
                        {iconName === 'CheckCircle' && <CheckCircle size={24} className={cn("transition-colors", isSelected ? "text-purple-600" : "text-gray-600")} />}
                      </div>
                      <span className="text-xs text-gray-600 mt-1">{iconName}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            
            {/* Members Selector */}
          <div>
            <Label>Membres</Label>
            <div className="relative mt-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                placeholder="Rechercher un membre..."
                onChange={e => {
                  const val = e.target.value.toLowerCase();
                  const items = document.querySelectorAll('[data-member-item]');
                  items.forEach((item: any) => {
                    item.style.display = item.dataset.name?.toLowerCase().includes(val) ? '' : 'none';
                  });
                }}
                className="w-full pl-9 pr-3 py-2 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div className="space-y-1 max-h-40 overflow-y-auto border rounded-lg p-1 mt-2">
              {users.filter(u => !selectedMembers.includes(u.id)).map(u => (
                <button
                  key={u.id}
                  data-member-item
                  data-name={u.name}
                  onClick={() => handleAddMember(u.id)}
                  className="w-full flex items-center gap-3 p-2 rounded-md text-left text-sm hover:bg-muted/50 transition-colors"
                >
                  <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                    {getInitials(u.name)}
                  </div>
                  <div>
                    <p className="font-medium">{u.name}</p>
                    <p className="text-xs text-muted-foreground">{u.role}</p>
                  </div>
                </button>
              ))}
            </div>
            
            {/* Selected Members */}
            {selectedMembers.length > 0 && (
              <div className="mt-3">
                <Label>Membres sélectionnés</Label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {selectedMembers.map(memberId => {
                    const member = users.find(u => u.id === memberId);
                    if (!member) return null;
                    
                    return (
                      <div key={memberId} className="flex items-center gap-2 bg-muted px-3 py-1.5 rounded-full text-sm">
                        <Avatar className="h-5 w-5">
                          <AvatarImage src={member.avatar} />
                          <AvatarFallback className="text-[8px]">
                            {getInitials(member.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span>{member.name}</span>
                        <button
                          onClick={() => handleRemoveSelectedMember(memberId)}
                          className="text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button onClick={handleCreateDepartment} disabled={!deptName.trim()}>
            Créer le département
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
