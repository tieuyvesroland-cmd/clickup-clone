import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { 
  MoreHorizontal, 
  Edit, 
  Star, 
  Trash2 
} from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '@/contexts/AppContext';
import { Task } from '@/data/mockData';

interface TaskCardMenuProps {
  task: Task;
  onEdit?: () => void;
}

export const TaskCardMenu: React.FC<TaskCardMenuProps> = ({ task, onEdit }) => {
  const { updateTask, deleteTask } = useApp();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleEdit = () => {
    setShowDropdown(false);
    if (onEdit) {
      onEdit();
    }
  };

  const handleToggleFavorite = () => {
    const isFavorite = task.isFavorite || false;
    const updatedTask = { ...task, isFavorite: !isFavorite };
    updateTask(task.id, { isFavorite: !isFavorite });
    
    if (!isFavorite) {
      toast.success('Tâche ajoutée aux favoris ✓');
    } else {
      toast.success('Tâche retirée des favoris');
    }
    setShowDropdown(false);
  };

  const handleDelete = () => {
    setShowDropdown(false);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    deleteTask(task.id);
    toast.success('Tâche supprimée avec succès');
    setShowDeleteConfirm(false);
  };

  return (
    <>
      <div className="relative">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 hover:bg-purple-100"
          onClick={() => setShowDropdown(!showDropdown)}
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>

        {showDropdown && (
          <>
            {/* Overlay to close dropdown when clicking outside */}
            <div 
              className="fixed inset-0 z-10" 
              onClick={() => setShowDropdown(false)}
            />
            
            {/* Dropdown menu */}
            <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 min-w-[200px]">
              <div className="py-1">
                <button
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-purple-50 transition-colors"
                  onClick={handleEdit}
                >
                  <Edit className="h-4 w-4 text-purple-600" />
                  <span>Modifier</span>
                </button>
                
                <button
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-purple-50 transition-colors"
                  onClick={handleToggleFavorite}
                >
                  <Star className={`h-4 w-4 ${task.isFavorite ? 'text-yellow-500 fill-yellow-500' : 'text-purple-600'}`} />
                  <span>{task.isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}</span>
                </button>
                
                <button
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-red-50 transition-colors text-red-600"
                  onClick={handleDelete}
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Supprimer</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">Confirmer la suppression</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-center text-muted-foreground">
              Êtes-vous sûr de vouloir supprimer cette tâche ? Cette action est irréversible.
            </p>
          </div>
          <DialogFooter className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setShowDeleteConfirm(false)}
              className="flex-1"
            >
              Annuler
            </Button>
            <Button
              onClick={confirmDelete}
              className="flex-1 bg-red-600 hover:bg-red-700"
            >
              Confirmer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
