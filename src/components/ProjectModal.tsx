import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CustomDropdown } from '@/components/ui/custom-dropdown';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Eye, EyeOff } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useApp } from '@/contexts/AppContext';
import { DepartmentAvatar } from '@/components/DepartmentAvatar';

interface ProjectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const emojis = ['📁', '🚀', '💼', '🎯', '📊', '🔧', '💡', '🌟', '🏆', '📈'];
const colors = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#6366F1', '#14B8A6'];

export function ProjectModal({ open, onOpenChange }: ProjectModalProps) {
  const navigate = useNavigate();
  const { addProject, departments, currentWorkspace } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    emoji: '📁',
    color: '#8B5CF6',
    departmentId: '',
    startDate: undefined as Date | undefined,
    endDate: undefined as Date | undefined,
    visibility: 'public' as 'public' | 'private'
  });

  const [iconColorPickerOpen, setIconColorPickerOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    addProject({
      name: formData.name,
      description: formData.description,
      emoji: formData.emoji,
      color: formData.color,
      spaceId: 'default', // Default space since we removed spaces
      departmentId: formData.departmentId || undefined,
      workspaceId: currentWorkspace.id,
      isFavorite: false
    });

    onOpenChange(false);
    setFormData({
      name: '',
      description: '',
      emoji: '📁',
      color: '#8B5CF6',
      departmentId: '',
      startDate: undefined,
      endDate: undefined,
      visibility: 'public',
      members: []
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Créer un nouveau projet</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Nom du projet *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Entrez le nom du projet"
                required
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Décrivez votre projet..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Icône/Couleur</Label>
                <div className="flex items-center gap-3 mt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setFormData({ ...formData, showEmojiColorPicker: !formData.showEmojiColorPicker });
                    }}
                    className="flex items-center gap-2 px-3 py-2"
                  >
                    {formData.departmentId && departments.find(d => d.id === formData.departmentId) ? (
                      <DepartmentAvatar 
                        iconName={departments.find(d => d.id === formData.departmentId)?.icon} 
                        color={departments.find(d => d.id === formData.departmentId)?.color} 
                        size="sm" 
                      />
                    ) : (
                      <span className="text-base">📁</span>
                    )}
                    <span>Icône/Couleur</span>
                  </Button>
                </div>
              </div>

              <div>
                <Label>Département</Label>
                <CustomDropdown
                  value={formData.departmentId}
                  onValueChange={(value) => setFormData({ ...formData, departmentId: value })}
                  placeholder="Sélectionner un département"
                  options={departments.filter(d => d.workspaceId === currentWorkspace.id).map((dept) => ({
                    id: dept.id,
                    name: dept.name,
                    icon: (
                      <div className="flex items-center gap-2">
                        <DepartmentAvatar 
                          iconName={dept?.icon} 
                          color={dept?.color} 
                          size="sm" 
                        />
                        <span>{dept.name}</span>
                      </div>
                    )
                  }))}
                  className="mt-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Date de début</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.startDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.startDate ? format(formData.startDate, "PPP", { locale: fr }) : "Sélectionner une date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.startDate}
                      onSelect={(date) => setFormData({ ...formData, startDate: date })}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div>
                <Label>Date de fin</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.endDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.endDate ? format(formData.endDate, "PPP", { locale: fr }) : "Sélectionner une date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.endDate}
                      onSelect={(date) => setFormData({ ...formData, endDate: date })}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div>
              <Label>Visibilité</Label>
              <div className="flex gap-4 mt-2">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    value="public"
                    checked={formData.visibility === 'public'}
                    onChange={(e) => setFormData({ ...formData, visibility: e.target.value as 'public' | 'private' })}
                  />
                  <Eye className="h-4 w-4" />
                  <span className="text-sm">Public</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    value="private"
                    checked={formData.visibility === 'private'}
                    onChange={(e) => setFormData({ ...formData, visibility: e.target.value as 'public' | 'private' })}
                  />
                  <EyeOff className="h-4 w-4" />
                  <span className="text-sm">Privé</span>
                </label>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button type="submit" className="bg-primary">
              + Créer le projet
            </Button>
          </DialogFooter>
        </form>

        {/* Icon/Color Picker Modal */}
        <Dialog open={iconColorPickerOpen} onOpenChange={setIconColorPickerOpen}>
          <DialogContent className="max-w-2xl" style={{ zIndex: 9999 }}>
            <DialogHeader>
              <DialogTitle>Choisir l'icône et la couleur</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              {/* Icon Picker */}
              <div>
                <label className="text-sm font-medium mb-3 block">Choisir une icône</label>
                <div className="grid grid-cols-8 gap-2 max-h-48 overflow-y-auto p-2 border rounded-lg">
                  {emojis.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setFormData({ ...formData, emoji })}
                      className={cn(
                        "w-8 h-8 text-lg rounded hover:bg-muted transition-colors",
                        formData.emoji === emoji && "bg-purple-100 border-2 border-purple-600"
                      )}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Picker */}
              <div>
                <label className="text-sm font-medium mb-3 block">Choisir une couleur</label>
                <div className="grid grid-cols-8 gap-2">
                  {colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData({ ...formData, color })}
                      className={cn(
                        "w-8 h-8 rounded border-2 hover:scale-110 transition-transform",
                        formData.color === color && "border-purple-600"
                      )}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              {/* Preview */}
              <div>
                <label className="text-sm font-medium mb-3 block">Aperçu</label>
                <div className="flex items-center gap-3 p-4 border rounded-lg">
                  <div 
                    className="flex h-12 w-12 items-center justify-center rounded-xl text-2xl"
                    style={{ backgroundColor: formData.color + '20' }}
                  >
                    {formData.emoji}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">{formData.name || 'Nom du projet'}</h3>
                    <p className="text-sm text-muted-foreground">{formData.description || 'Description du projet'}</p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIconColorPickerOpen(false)}>
                  Annuler
                </Button>
                <Button onClick={() => setIconColorPickerOpen(false)} className="bg-purple-600 hover:bg-purple-700">
                  Appliquer
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
}
