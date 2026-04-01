import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { X } from 'lucide-react';
import { toast } from 'sonner';

interface RemoveMemberButtonProps {
  memberName: string;
  memberId: string;
  context: 'team' | 'department' | 'project' | 'group' | 'task';
  onRemove: (memberId: string) => void;
  showConfirmation?: boolean;
  className?: string;
}

export const RemoveMemberButton: React.FC<RemoveMemberButtonProps> = ({
  memberName,
  memberId,
  context,
  onRemove,
  showConfirmation = true,
  className = ""
}) => {
  const [showConfirm, setShowConfirm] = useState(false);

  const getConfirmationMessage = () => {
    switch (context) {
      case 'team':
        return `Êtes-vous sûr de vouloir retirer ${memberName} de l'équipe ?`;
      case 'department':
        return `Êtes-vous sûr de vouloir retirer ${memberName} de ce département ?`;
      case 'project':
        return `Êtes-vous sûr de vouloir retirer ${memberName} de ce projet ?`;
      case 'group':
        return `Êtes-vous sûr de vouloir retirer ${memberName} du groupe ?`;
      case 'task':
        return `Êtes-vous sûr de vouloir retirer ${memberName} des assignés ?`;
      default:
        return `Êtes-vous sûr de vouloir retirer ${memberName} ?`;
    }
  };

  const getSuccessMessage = () => {
    switch (context) {
      case 'team':
        return 'Membre retiré avec succès';
      case 'department':
        return 'Membre retiré avec succès';
      case 'project':
        return 'Membre retiré avec succès';
      case 'group':
        return 'Membre retiré du groupe avec succès';
      case 'task':
        return 'Assigné retiré avec succès';
      default:
        return 'Membre retiré avec succès';
    }
  };

  const handleRemove = () => {
    if (showConfirmation) {
      setShowConfirm(true);
    } else {
      // Remove immediately without confirmation (for task assignees)
      onRemove(memberId);
      toast.success(getSuccessMessage());
    }
  };

  const confirmRemove = () => {
    onRemove(memberId);
    toast.success(getSuccessMessage());
    setShowConfirm(false);
  };

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        className={`w-5 h-5 p-0 bg-red-500 hover:bg-red-600 text-white rounded-full ${className}`}
        onClick={handleRemove}
      >
        <X className="h-3 w-3" />
      </Button>

      {showConfirmation && (
        <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold">Confirmer le retrait</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p className="text-center text-muted-foreground">
                {getConfirmationMessage()}
              </p>
            </div>
            <DialogFooter className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowConfirm(false)}
                className="flex-1"
              >
                Annuler
              </Button>
              <Button
                onClick={confirmRemove}
                className="flex-1 bg-red-600 hover:bg-red-700"
              >
                Confirmer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};
