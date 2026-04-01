import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import { getInitials, roleLabels, UserRole } from '@/data/mockData';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { RemoveMemberButton } from '@/components/RemoveMemberButton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Mail, Phone, MoreHorizontal, Eye, Edit, MessageSquare, Trash2, Plus, Briefcase, Calendar, Users, CheckSquare, PhoneCall, X } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { CustomDropdown } from '@/components/ui/custom-dropdown';
import { DepartmentAvatar } from '@/components/DepartmentAvatar';
import { toast } from 'sonner';

const roleBadgeVariant: Record<UserRole, 'admin' | 'editor' | 'commenter' | 'reader'> = {
  super_admin: 'admin', editor: 'editor', commenter: 'commenter', reader: 'reader',
};

export default function TeamsPage() {
  const navigate = useNavigate();
  const { getWorkspaceUsers, departments, tasks, projects } = useApp();
  const users = getWorkspaceUsers();

  // Modal states
  const [addMemberModalOpen, setAddMemberModalOpen] = useState(false);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [callModalOpen, setCallModalOpen] = useState(false);

  // Selected user states
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedUserForRole, setSelectedUserForRole] = useState<any>(null);
  const [selectedUserForDelete, setSelectedUserForDelete] = useState<any>(null);

  // Form states
  const [emailForm, setEmailForm] = useState({ to: '', subject: '', message: '' });
  const [newRole, setNewRole] = useState<UserRole>('reader');

  // Handle functions
  const handleEmailClick = (user: any) => {
    setSelectedUser(user);
    setEmailForm({
      to: `${user.name} <${user.email}>`,
      subject: '',
      message: ''
    });
    setEmailModalOpen(true);
  };

  const handleSendEmail = () => {
    setEmailModalOpen(false);
    toast.success('Email envoyé avec succès');
  };

  const handleCallClick = (user: any) => {
    setSelectedUser(user);
    setCallModalOpen(true);
    // Navigate to inbox and open conversation
    navigate('/inbox');
    // In a real app, you would also trigger the conversation opening
  };

  const handleViewProfile = (user: any) => {
    setSelectedUser(user);
    setProfileModalOpen(true);
  };

  const handleEditRole = (user: any) => {
    setSelectedUserForRole(user);
    setNewRole(user.role);
    setRoleModalOpen(true);
  };

  const handleSaveRole = () => {
    if (selectedUserForRole) {
      // Simulate role update - in real app would call updateUserRole
      console.log('Updating role for', selectedUserForRole.name, 'to', newRole);
      setRoleModalOpen(false);
      setSelectedUserForRole(null);
      toast.success('Rôle modifié avec succès');
    }
  };

  const handleSendMessage = (user: any) => {
    navigate('/inbox');
    // In a real app, you would open the conversation with this user
  };

  const handleDeleteUser = (user: any) => {
    setSelectedUserForDelete(user);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (selectedUserForDelete) {
      // Simulate user removal - in real app would call removeUserFromWorkspace
      console.log('Removing user', selectedUserForDelete.name);
      setDeleteModalOpen(false);
      setSelectedUserForDelete(null);
      toast.success('Membre supprimé avec succès');
    }
  };

  const handleEndCall = () => {
    setCallModalOpen(false);
    setSelectedUser(null);
  };

  return (
    <div translate="no" className="notranslate space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Équipes</h1>
          <p className="text-sm text-muted-foreground mt-1">{users.length} membres</p>
        </div>
        <Button 
          onClick={() => setAddMemberModalOpen(true)}
          className="bg-purple-600 hover:bg-purple-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Ajouter un membre
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {users.map(u => {
          const dept = departments.find(d => d.id === u.department);
          const userTasks = tasks.filter(t => t.assigneeId === u.id).length;
          const userProjects = projects.filter(p => {
  // Count projects where user is involved (you might need to adjust this logic based on your data structure)
  return true; // Placeholder - adjust based on actual project-user relationship
}).length;
          return (
            <div key={u.id} className="stat-card relative">
              <RemoveMemberButton
                memberName={u.name}
                memberId={u.id}
                context="team"
                onRemove={(memberId) => {
                  // Handle team member removal logic
                  console.log(`Removing team member: ${memberId}`);
                  // Add actual removal logic here
                }}
                className="absolute top-2 right-2"
              />
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary font-heading">
                      {getInitials(u.name)}
                    </div>
                    <div className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-card ${u.status === 'active' ? 'bg-progress-high' : 'bg-muted-foreground'}`} />
                  </div>
                  <div>
                    <p className="font-heading font-semibold text-foreground">{u.name}</p>
                    <Badge variant={roleBadgeVariant[u.role]}>{roleLabels[u.role]}</Badge>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => handleViewProfile(u)}>
                      <Eye className="h-4 w-4 mr-2" /> Voir profil
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleEditRole(u)}>
                      <Edit className="h-4 w-4 mr-2" /> Modifier le rôle
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleSendMessage(u)}>
                      <MessageSquare className="h-4 w-4 mr-2" /> Envoyer un message
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => handleDeleteUser(u)} className="text-destructive">
                      <Trash2 className="h-4 w-4 mr-2" /> Supprimer du workspace
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p className="flex items-center gap-2"><Mail className="h-3 w-3" /> {u.email}</p>
                {dept && <p className="flex items-center gap-2">
                  <DepartmentAvatar 
                    iconName={dept?.icon} 
                    color={dept?.color} 
                    size="sm" 
                  /> 
                  {dept.name}
                </p>}
                <p>{userTasks} tâche(s) assignée(s)</p>
                <p className="text-xs">Rejoint le {new Date(u.joinDate).toLocaleDateString('fr-FR')}</p>
              </div>
              <div className="flex gap-2 mt-4">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1"
                  onClick={() => handleEmailClick(u)}
                >
                  <Mail className="h-3 w-3 mr-1" /> Email
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1"
                  onClick={() => handleCallClick(u)}
                >
                  <Phone className="h-3 w-3 mr-1" /> Appel
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Email Modal */}
      <Dialog open={emailModalOpen} onOpenChange={setEmailModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Envoyer un email</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="to">À</Label>
              <Input
                id="to"
                value={emailForm.to}
                onChange={(e) => setEmailForm(prev => ({ ...prev, to: e.target.value }))}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="subject">Objet</Label>
              <Input
                id="subject"
                value={emailForm.subject}
                onChange={(e) => setEmailForm(prev => ({ ...prev, subject: e.target.value }))}
                placeholder="Objet de l'email"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                value={emailForm.message}
                onChange={(e) => setEmailForm(prev => ({ ...prev, message: e.target.value }))}
                placeholder="Tapez votre message ici..."
                rows={8}
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEmailModalOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleSendEmail} className="bg-purple-600 hover:bg-purple-700">
              Envoyer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Profile Modal */}
      <Dialog open={profileModalOpen} onOpenChange={setProfileModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Profil du membre</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-6">
              <div className="flex flex-col items-center text-center">
                <div className="relative">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src={selectedUser.avatar} />
                    <AvatarFallback className="text-2xl">
                      {getInitials(selectedUser.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className={`absolute bottom-0 right-0 h-6 w-6 rounded-full border-4 border-card ${selectedUser.status === 'active' ? 'bg-progress-high' : 'bg-muted-foreground'}`} />
                </div>
                <h3 className="mt-4 text-xl font-bold text-foreground">{selectedUser.name}</h3>
                <Badge variant={roleBadgeVariant[selectedUser.role]} className="mt-2">
                  {roleLabels[selectedUser.role]}
                </Badge>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{selectedUser.email}</span>
                </div>
                {selectedUser.phone && (
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedUser.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-3 text-sm">
                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                  <span>{departments.find(d => d.id === selectedUser.department)?.name || 'Non assigné'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>Rejoint le {new Date(selectedUser.joinDate).toLocaleDateString('fr-FR')}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <CheckSquare className="h-4 w-4 text-muted-foreground" />
                  <span>{tasks.filter(t => t.assigneeId === selectedUser.id).length} tâches assignées</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>{projects.length} projets</span>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button 
                  onClick={() => handleSendMessage(selectedUser)} 
                  className="flex-1 bg-purple-600 hover:bg-purple-700"
                >
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Envoyer un message
                </Button>
                <Button variant="outline" onClick={() => setProfileModalOpen(false)}>
                  Fermer
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Role Modal */}
      <Dialog open={roleModalOpen} onOpenChange={setRoleModalOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Modifier le rôle</DialogTitle>
          </DialogHeader>
          {selectedUserForRole && (
            <div className="space-y-4">
              <div className="text-center">
                <p className="font-medium text-foreground">{selectedUserForRole.name}</p>
                <p className="text-sm text-muted-foreground">Rôle actuel: {roleLabels[selectedUserForRole.role]}</p>
              </div>
              <div>
                <Label>Nouveau rôle</Label>
                <CustomDropdown
                  value={newRole}
                  onValueChange={(value: UserRole) => setNewRole(value)}
                  placeholder="Sélectionner un rôle"
                  options={[
                    { id: 'super_admin', name: 'Super Admin' },
                    { id: 'editor', name: 'Éditeur' },
                    { id: 'commenter', name: 'Commentateur' },
                    { id: 'reader', name: 'Lecteur' }
                  ]}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleModalOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleSaveRole} className="bg-purple-600 hover:bg-purple-700">
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Supprimer du workspace</DialogTitle>
          </DialogHeader>
          {selectedUserForDelete && (
            <div className="text-center py-4">
              <Trash2 className="h-12 w-12 text-destructive mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                Êtes-vous sûr de vouloir supprimer{' '}
                <strong>{selectedUserForDelete.name}</strong> du workspace ?
              </p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteModalOpen(false)}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              Confirmer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Call Modal */}
      <Dialog open={callModalOpen} onOpenChange={setCallModalOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Appel en cours</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="text-center py-8">
              <div className="relative mx-auto w-20 h-20 mb-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={selectedUser.avatar} />
                  <AvatarFallback className="text-2xl">
                    {getInitials(selectedUser.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-green-500 animate-pulse" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">
                Appel en cours avec {selectedUser.name}
              </h3>
              <p className="text-sm text-muted-foreground mt-2">00:00</p>
              <Button 
                onClick={handleEndCall} 
                variant="destructive" 
                size="lg"
                className="mt-6"
              >
                <X className="h-4 w-4 mr-2" />
                Raccrocher
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Member Modal */}
      <Dialog open={addMemberModalOpen} onOpenChange={setAddMemberModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Ajouter un membre</DialogTitle>
          </DialogHeader>
          <div className="text-center py-8">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-sm text-muted-foreground">
              Sélectionnez un membre à ajouter depuis la liste dropdown
            </p>
            {/* In a real app, you would add a member selection dropdown here */}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddMemberModalOpen(false)}>
              Annuler
            </Button>
            <Button className="bg-purple-600 hover:bg-purple-700">
              Ajouter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
