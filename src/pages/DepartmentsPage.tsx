import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import { Users, FolderOpen, CheckSquare, Plus, X, Mail, Phone, Calendar, AlertCircle, UserPlus, Briefcase, Clock, Flag, MoreHorizontal, Pencil, Trash2, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { IconPicker } from '@/components/ui/icon-picker';
import { IconColorPicker } from '@/components/ui/icon-color-picker';
import { DepartmentIconColorPicker } from '@/components/ui/department-icon-color-picker';
import { TaskCardMenu } from '@/components/TaskCardMenu';
import { DepartmentIcon } from '@/components/DepartmentIcon';
import { DepartmentAvatar } from '@/components/DepartmentAvatar';
import { getInitials } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function DepartmentsPage() {
  const navigate = useNavigate();
  const { getWorkspaceDepartments, users, getWorkspaceProjects, getDepartmentTasks, addDepartment, deleteDepartment, updateDepartment, updateUser, updateProject, updateTask, currentWorkspace } = useApp();
  const departments = getWorkspaceDepartments();
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [deptName, setDeptName] = useState('');
  const [deptDescription, setDeptDescription] = useState('');
  const [deptIcon, setDeptIcon] = useState('Building2');
  const [deptColor, setDeptColor] = useState('#7C3AED');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  // Edit / delete department
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editDeptId, setEditDeptId] = useState<string | null>(null);
  const [editDeptName, setEditDeptName] = useState('');
  const [editDeptDescription, setEditDeptDescription] = useState('');
  const [editDeptIcon, setEditDeptIcon] = useState('Building2');
  const [editDeptColor, setEditDeptColor] = useState('#7C3AED');
  const [editDeptMembers, setEditDeptMembers] = useState<string[]>([]);
  const [deleteDeptModalOpen, setDeleteDeptModalOpen] = useState(false);
  const [deleteDeptId, setDeleteDeptId] = useState<string | null>(null);

  // Force update state
  const [updateTrigger, setUpdateTrigger] = useState(0);

  // Modal states for members, projects, tasks
  const [membersModalOpen, setMembersModalOpen] = useState(false);
  const [projectsModalOpen, setProjectsModalOpen] = useState(false);
  const [tasksModalOpen, setTasksModalOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<string | null>(null);
  const [removeMemberModalOpen, setRemoveMemberModalOpen] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<any>(null);

  // Search states
  const [memberSearch, setMemberSearch] = useState('');
  const [projectSearch, setProjectSearch] = useState('');
  const [taskSearch, setTaskSearch] = useState('');
  const [memberToAddId, setMemberToAddId] = useState('');
  const [projectToAddId, setProjectToAddId] = useState('');
  const [taskToAddId, setTaskToAddId] = useState('');
  
  // Color options
  const colorOptions = [
    '#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899',
    '#6366F1', '#14B8A6', '#F97316', '#84CC16', '#06B6D4', '#8B5A2B'
  ];
  
  const handleCreateDepartment = () => {
    if (!deptName.trim()) return;
    
    const newDept = {
      id: `dept_${Date.now()}`,
      name: deptName,
      description: deptDescription,
      icon: deptIcon,
      color: deptColor,
      workspaceId: currentWorkspace.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    addDepartment(newDept);
    
    // Add selected members to department
    selectedMembers.forEach(memberId => {
      updateUser(memberId, { department: newDept.id });
    });
    
    setModalOpen(false);
    setDeptName('');
    setDeptDescription('');
    setDeptIcon('Building2');
    setDeptColor('#7C3AED');
    setSelectedMembers([]);
    toast.success('Département créé avec succès');
  };

  const handleOpenEdit = (deptId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const dept = departments.find(d => d.id === deptId);
    if (!dept) return;
    
    setEditDeptId(deptId);
    setEditDeptName(dept.name);
    setEditDeptDescription(dept.description || '');
    setEditDeptIcon(dept.icon);
    setEditDeptColor(dept.color);
    
    const deptMembers = users.filter(u => u.department === deptId).map(u => u.id);
    setEditDeptMembers(deptMembers);
    setEditModalOpen(true);
  };

  const handleUpdateDepartment = () => {
    if (!editDeptId || !editDeptName.trim()) return;
    
    updateDepartment(editDeptId, {
      name: editDeptName,
      description: editDeptDescription,
      icon: editDeptIcon,
      color: editDeptColor
    });
    
    // Update members
    const currentMembers = users.filter(u => u.department === editDeptId).map(u => u.id);
    const membersToAdd = editDeptMembers.filter(id => !currentMembers.includes(id));
    const membersToRemove = currentMembers.filter(id => !editDeptMembers.includes(id));
    
    membersToAdd.forEach(memberId => {
      updateUser(memberId, { department: editDeptId });
    });
    
    membersToRemove.forEach(memberId => {
      updateUser(memberId, { department: null });
    });
    
    setEditModalOpen(false);
    setEditDeptId(null);
    setEditDeptName('');
    setEditDeptDescription('');
    setEditDeptIcon('📁');
    setEditDeptColor('#8B5CF6');
    setEditDeptMembers([]);
    setUpdateTrigger(prev => prev + 1);
    toast.success('Département mis à jour');
  };

  const handleDeleteDepartment = (deptId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteDeptId(deptId);
    setDeleteDeptModalOpen(true);
  };

  const confirmDeleteDepartment = () => {
    if (!deleteDeptId) return;
    
    // Remove department from all users
    users.filter(u => u.department === deleteDeptId).forEach(user => {
      updateUser(user.id, { department: null });
    });
    
    deleteDepartment(deleteDeptId);
    setDeleteDeptModalOpen(false);
    setDeleteDeptId(null);
    setUpdateTrigger(prev => prev + 1);
    toast.success('Département supprimé');
  };

  const handleOpenMembersModal = (deptId: string) => {
    setSelectedDepartment(deptId);
    setMemberToAddId('');
    setMembersModalOpen(true);
  };

  const handleOpenProjectsModal = (deptId: string) => {
    setSelectedDepartment(deptId);
    setProjectToAddId('');
    setProjectsModalOpen(true);
  };

  const handleOpenTasksModal = (deptId: string) => {
    setSelectedDepartment(deptId);
    setTaskToAddId('');
    setTasksModalOpen(true);
  };

  const handleRemoveMember = (member: any) => {
    setMemberToRemove(member);
    setRemoveMemberModalOpen(true);
  };

  const confirmRemoveMember = () => {
    if (!memberToRemove || !selectedDepartment) return;
    updateUser(memberToRemove.id, { department: null });
    setRemoveMemberModalOpen(false);
    setMemberToRemove(null);
    toast.success('Membre retiré avec succès');
  };

  const handleAddMember = (memberId: string) => {
    setSelectedMembers(prev => [...prev, memberId]);
  };

  const handleRemoveSelectedMember = (memberId: string) => {
    setSelectedMembers(prev => prev.filter(id => id !== memberId));
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'super_admin': return 'bg-red-100 text-red-800 border-red-200';
      case 'editor': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'commenter': return 'bg-green-100 text-green-800 border-green-200';
      case 'reader': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div translate="no" className="notranslate space-y-6 animate-fade-in">
      {/* Header with Add Button */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Départements</h1>
          <p className="text-sm text-muted-foreground mt-1">Gérez vos départements et leurs équipes</p>
        </div>
        <Button onClick={() => setModalOpen(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Ajouter un département
        </Button>
      </div>

      {/* Department Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {departments.map(d => {
          const deptUsers = users.filter(u => u.department === d.id);
          const deptProjects = getWorkspaceProjects().filter(p => p.departmentId === d.id);
          const deptTasks = getDepartmentTasks(d.id);
          const activeTasks = deptTasks.filter(t => t.status !== 'done').length;
          
          return (
            <div key={d.id + updateTrigger} className="stat-card relative group">
              {/* Menu "..." en haut à droite */}
              <div className="absolute top-3 right-3 z-10" onClick={e => e.stopPropagation()}>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={e => handleOpenEdit(d.id, e)}>
                      <Pencil className="h-4 w-4 mr-2" />
                      Renommer
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={e => handleDeleteDepartment(d.id, e)}>
                      <Trash2 className="h-4 w-4 mr-2" />
                      Supprimer
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              
              {/* Icon et nom */}
              <div className="flex items-center gap-4 mb-4">
                <DepartmentAvatar
                  iconName={d.icon}
                  color={d.color}
                  size="lg"
                  className="cursor-pointer hover:scale-105 transition-transform"
                  onClick={() => navigate(`/departments/${d.id}`)}
                />
                <div className="flex-1 min-w-0">
                  <h3 
                    className="font-semibold text-lg cursor-pointer hover:text-primary transition-colors truncate"
                    onClick={() => navigate(`/departments/${d.id}`)}
                  >
                    {d.name}
                  </h3>
                  {d.description && (
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{d.description}</p>
                  )}
                </div>
              </div>
              
              {/* Stats */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    handleOpenMembersModal(d.id); 
                  }}
                  className="rounded-lg bg-muted/50 p-2 hover:bg-muted transition-colors"
                >
                  <Users className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
                  <span className="text-sm font-semibold text-foreground">{deptUsers.length}</span>
                  <p className="text-[10px] text-muted-foreground">Membres</p>
                </button>
                <button
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    handleOpenProjectsModal(d.id); 
                  }}
                  className="rounded-lg bg-muted/50 p-2 hover:bg-muted transition-colors"
                >
                  <FolderOpen className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
                  <span className="text-sm font-semibold text-foreground">{deptProjects.length}</span>
                  <p className="text-[10px] text-muted-foreground">Projets</p>
                </button>
                <button
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    handleOpenTasksModal(d.id); 
                  }}
                  className="rounded-lg bg-muted/50 p-2 hover:bg-muted transition-colors"
                >
                  <CheckSquare className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
                  <span className="text-sm font-semibold text-foreground">{activeTasks}</span>
                  <p className="text-[10px] text-muted-foreground">Tâches</p>
                </button>
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Department Creation Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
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
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleCreateDepartment} disabled={!deptName.trim()}>
              Créer le département
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Department Modal */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Modifier le département</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Department Name */}
            <div>
              <Label htmlFor="editDeptName">Nom du département *</Label>
              <Input
                id="editDeptName"
                value={editDeptName}
                onChange={(e) => setEditDeptName(e.target.value)}
                placeholder="Entrez le nom du département..."
                className="mt-1"
              />
            </div>
            
            {/* Description */}
            <div>
              <Label htmlFor="editDeptDescription">Description</Label>
              <Textarea
                id="editDeptDescription"
                value={editDeptDescription}
                onChange={(e) => setEditDeptDescription(e.target.value)}
                placeholder="Décrivez le département..."
                className="mt-1"
                rows={3}
              />
            </div>
            
            {/* Combined Icon and Color Picker */}
            <div>
              <Label>Icône et couleur du département</Label>
              <div className="mt-2">
                <DepartmentIconColorPicker
                  selectedIcon={editDeptIcon}
                  selectedColor={editDeptColor}
                  onIconChange={setEditDeptIcon}
                  onColorChange={setEditDeptColor}
                />
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditModalOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleUpdateDepartment} disabled={!editDeptName.trim()}>
              Mettre à jour
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Department Confirmation Modal */}
      <Dialog open={deleteDeptModalOpen} onOpenChange={setDeleteDeptModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Êtes-vous sûr de vouloir supprimer ce département ? Les membres seront retirés mais ne seront pas supprimés.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDeleteDeptModalOpen(false)}>
                Annuler
              </Button>
              <Button onClick={confirmDeleteDepartment} className="bg-red-600 hover:bg-red-700">
                Supprimer
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Department Members Modal */}
      <Dialog open={membersModalOpen} onOpenChange={setMembersModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedDepartment && (() => {
                const dept = departments.find(d => d.id === selectedDepartment);
                return dept ? `Membres de ${dept.name}` : 'Membres';
              })()}
            </DialogTitle>
          </DialogHeader>
          
          {selectedDepartment && (() => {
            const dept = departments.find(d => d.id === selectedDepartment);
            if (!dept) return null;
            
            const deptUsers = users.filter(u => u.department === dept.id);
            
            return (
              <div className="space-y-6">
                {/* Members Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {deptUsers.map(user => (
                    <div key={user.id} className="bg-card border rounded-lg p-4 hover:shadow-md transition-shadow relative group">
                      <button
                        onClick={() => handleRemoveMember(user)}
                        className="absolute top-2 right-2 w-5 h-5 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="relative">
                          <Avatar className="h-12 w-12">
                            <AvatarImage src={user.avatar} />
                            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                          </Avatar>
                          <div className={cn(
                            'absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-background',
                            user.status === 'active' ? 'bg-green-500' : 'bg-gray-400'
                          )} />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-foreground">{user.name}</h4>
                          <Badge className={cn('text-xs', getRoleBadgeColor(user.role))}>
                            {user.role === 'super_admin' ? 'Super Admin' :
                             user.role === 'editor' ? 'Éditeur' :
                             user.role === 'commenter' ? 'Commentateur' : 'Lecteur'}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Mail className="h-4 w-4" />
                          <span>{user.email}</span>
                        </div>
                        {user.phone && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Phone className="h-4 w-4" />
                            <span>{user.phone}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Briefcase className="h-4 w-4" />
                          <span>{dept.name}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="border-t pt-4 space-y-3">
                  <Label className="text-sm font-medium">Ajouter un membre</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      value={memberSearch}
                      onChange={e => setMemberSearch(e.target.value)}
                      placeholder="Rechercher un membre..."
                      className="w-full pl-9 pr-3 py-2 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div className="space-y-1 max-h-40 overflow-y-auto border rounded-lg p-1">
                    {users.filter(u => u.department !== dept.id && u.name.toLowerCase().includes(memberSearch.toLowerCase())).map(u => (
                      <button
                        key={u.id}
                        onClick={() => setMemberToAddId(u.id)}
                        className={cn(
                          'w-full flex items-center gap-3 p-2 rounded-md text-left text-sm transition-colors',
                          memberToAddId === u.id ? 'bg-primary/10 text-primary border border-primary/30' : 'hover:bg-muted/50'
                        )}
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
                    {users.filter(u => u.department !== dept.id).length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-3">Tous les membres sont déjà dans ce département</p>
                    )}
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => { setMembersModalOpen(false); setMemberToAddId(''); setMemberSearch(''); }}>Fermer</Button>
                  <Button
                    onClick={() => {
                      if (!memberToAddId) return;
                      updateUser(memberToAddId, { department: dept.id });
                      setMemberToAddId('');
                      setMemberSearch('');
                      toast.success('Membre ajouté');
                    }}
                    disabled={!memberToAddId}
                  >
                    <UserPlus className="h-4 w-4 mr-1" />Ajouter
                  </Button>
                </DialogFooter>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Department Projects Modal */}
      <Dialog open={projectsModalOpen} onOpenChange={setProjectsModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedDepartment && (() => {
                const dept = departments.find(d => d.id === selectedDepartment);
                return dept ? `Projets de ${dept.name}` : 'Projets';
              })()}
            </DialogTitle>
          </DialogHeader>
          
          {selectedDepartment && (() => {
            const dept = departments.find(d => d.id === selectedDepartment);
            if (!dept) return null;
            
            const deptProjects = getWorkspaceProjects().filter(p => p.departmentId === dept.id);
            
            return (
              <div className="space-y-6">
                {/* Projects Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {deptProjects.map(project => (
                    <div key={project.id} className="bg-card border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-lg">
                          📁
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-foreground">{project.name}</h4>
                          <Badge variant="outline" className="text-xs">
                            {project.status || 'Actif'}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Users className="h-4 w-4" />
                          <span>{project.members?.length || 0} membres</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <CheckSquare className="h-4 w-4" />
                          <span>{getWorkspaceTasks(project.id).length || 0} tâches</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="border-t pt-4 space-y-3">
                  <Label className="text-sm font-medium">Ajouter un projet</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      value={projectSearch}
                      onChange={e => setProjectSearch(e.target.value)}
                      placeholder="Rechercher un projet..."
                      className="w-full pl-9 pr-3 py-2 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div className="space-y-1 max-h-40 overflow-y-auto border rounded-lg p-1">
                    {getWorkspaceProjects().filter(p => p.departmentId !== dept.id && p.name.toLowerCase().includes(projectSearch.toLowerCase())).map(p => (
                      <button
                        key={p.id}
                        onClick={() => setProjectToAddId(p.id)}
                        className={cn(
                          'w-full flex items-center gap-3 p-2 rounded-md text-left text-sm transition-colors',
                          projectToAddId === p.id ? 'bg-primary/10 text-primary border border-primary/30' : 'hover:bg-muted/50'
                        )}
                      >
                        <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                          📁
                        </div>
                        <div>
                          <p className="font-medium">{p.name}</p>
                          <p className="text-xs text-muted-foreground">{p.status}</p>
                        </div>
                      </button>
                    ))}
                    {getWorkspaceProjects().filter(p => p.departmentId !== dept.id).length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-3">Tous les projets sont déjà dans ce département</p>
                    )}
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => { setProjectsModalOpen(false); setProjectToAddId(''); setProjectSearch(''); }}>Fermer</Button>
                  <Button
                    onClick={() => {
                      if (!projectToAddId) return;
                      updateProject(projectToAddId, { departmentId: dept.id });
                      setProjectToAddId('');
                      setProjectSearch('');
                      toast.success('Projet ajouté');
                    }}
                    disabled={!projectToAddId}
                  >
                    <Plus className="h-4 w-4 mr-1" />Ajouter
                  </Button>
                </DialogFooter>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Department Tasks Modal */}
      <Dialog open={tasksModalOpen} onOpenChange={setTasksModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedDepartment && (() => {
                const dept = departments.find(d => d.id === selectedDepartment);
                return dept ? `Tâches de ${dept.name}` : 'Tâches';
              })()}
            </DialogTitle>
          </DialogHeader>
          
          {selectedDepartment && (() => {
            const dept = departments.find(d => d.id === selectedDepartment);
            if (!dept) return null;
            
            const deptTasks = getDepartmentTasks(dept.id);
            
            return (
              <div className="space-y-6">
                {/* Tasks List */}
                <div className="space-y-2">
                  {deptTasks.map(task => (
                    <div key={task.id} className="bg-card border rounded-lg p-3 hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-3">
                        <CheckSquare className="h-4 w-4 text-muted-foreground" />
                        <div className="flex-1">
                          <h4 className="font-medium text-foreground">{task.title}</h4>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {task.status}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {task.dueDate}
                            </span>
                          </div>
                        </div>
                        <TaskCardMenu 
                          task={task} 
                          onEdit={() => {/* Open task detail modal */}}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="border-t pt-4 space-y-3">
                  <Label className="text-sm font-medium">Ajouter une tâche</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      value={taskSearch}
                      onChange={e => setTaskSearch(e.target.value)}
                      placeholder="Rechercher une tâche..."
                      className="w-full pl-9 pr-3 py-2 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div className="space-y-1 max-h-40 overflow-y-auto border rounded-lg p-1">
                    {getDepartmentTasks('').filter(t => t.departmentId !== dept.id && t.title.toLowerCase().includes(taskSearch.toLowerCase())).map(t => (
                      <button
                        key={t.id}
                        onClick={() => setTaskToAddId(t.id)}
                        className={cn(
                          'w-full flex items-center gap-3 p-2 rounded-md text-left text-sm transition-colors',
                          taskToAddId === t.id ? 'bg-primary/10 text-primary border border-primary/30' : 'hover:bg-muted/50'
                        )}
                      >
                        <CheckSquare className="h-4 w-4 text-muted-foreground shrink-0" />
                        <div>
                          <p className="font-medium">{t.title}</p>
                          <p className="text-xs text-muted-foreground">{t.status}</p>
                        </div>
                      </button>
                    ))}
                    {getDepartmentTasks('').filter(t => t.departmentId !== dept.id).length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-3">Toutes les tâches sont déjà dans ce département</p>
                    )}
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => { setTasksModalOpen(false); setTaskToAddId(''); setTaskSearch(''); }}>Fermer</Button>
                  <Button
                    onClick={() => {
                      if (!taskToAddId) return;
                      updateTask(taskToAddId, { departmentId: dept.id });
                      setTaskToAddId('');
                      setTaskSearch('');
                      toast.success('Tâche ajoutée');
                    }}
                    disabled={!taskToAddId}
                  >
                    <Plus className="h-4 w-4 mr-1" />Ajouter
                  </Button>
                </DialogFooter>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Remove Member Confirmation Modal */}
      <Dialog open={removeMemberModalOpen} onOpenChange={(open) => !open && setRemoveMemberModalOpen(false)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmer le retrait</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Êtes-vous sûr de vouloir retirer {memberToRemove?.name} de ce département ?
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRemoveMemberModalOpen(false)}>
                Annuler
              </Button>
              <Button onClick={confirmRemoveMember} className="bg-red-600 hover:bg-red-700">
                Retirer
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
