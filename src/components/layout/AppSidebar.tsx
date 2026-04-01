import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import {
  LayoutDashboard, Inbox, Building2, CheckSquare, Users, Calendar,
  Star, UserCog, Settings, ChevronDown, ChevronRight, Plus, MoreHorizontal,
  FolderOpen, Trash2, Heart, Palette, Copy, Edit, Folder, AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { RemoveMemberButton } from '@/components/RemoveMemberButton';
import { DepartmentAvatar } from '@/components/DepartmentAvatar';
import { getProgressColor, getInitials } from '@/data/mockData';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { ProjectModal } from '@/components/ProjectModal';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';

export default function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    workspaces, currentWorkspace, setCurrentWorkspace, addWorkspace,
    getWorkspaceDepartments, getWorkspaceProjects,
    getWorkspaceUsers, getProjectProgress, addDepartment, addProject,
    deleteProject, toggleFavorite, duplicateProject, currentUser,
    tasks, getWorkspaceTasks,
  } = useApp();

  const [deptOpen, setDeptOpen] = useState(true);
  const [teamOpen, setTeamOpen] = useState(false);

  // Modals
  const [wsModal, setWsModal] = useState(false);
  const [deptModal, setDeptModal] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);

  // New workspace form
  const [newWsName, setNewWsName] = useState('');
  const [newWsColor, setNewWsColor] = useState('#3B82F6');

  // New department form
  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptIcon, setNewDeptIcon] = useState('📁');
  const [newDeptColor, setNewDeptColor] = useState('#3B82F6');
  const [newDeptDesc, setNewDeptDesc] = useState('');

  const departments = getWorkspaceDepartments();
  const wProjects = getWorkspaceProjects();
  const wUsers = getWorkspaceUsers();
  const wTasks = getWorkspaceTasks();

  const role = currentUser?.role || 'reader';
  const canCreate = role === 'super_admin' || role === 'editor';

  const isActive = (path: string) => location.pathname === path;

  const menuItems = [
    { label: 'Tableau de bord', icon: LayoutDashboard, path: '/dashboard', roles: ['super_admin', 'editor', 'commenter', 'reader'] },
    { label: 'Boîte de réception', icon: Inbox, path: '/inbox', roles: ['super_admin', 'editor', 'commenter'] },
    { label: 'Départements', icon: Building2, path: '/departments', roles: ['super_admin', 'editor'] },
    { label: 'Projets', icon: Folder, path: '/projects', roles: ['super_admin', 'editor', 'commenter', 'reader'] },
  ];

  const secondaryItems = [
    // Empty now - all items moved to main menu
  ];

  const bottomItems = [
    { label: 'Équipes', icon: Users, path: '/teams', roles: ['super_admin', 'editor'] },
    { label: 'Calendrier', icon: Calendar, path: '/calendar', roles: ['super_admin', 'editor', 'commenter', 'reader'] },
    { label: 'Favoris', icon: Star, path: '/favorites', roles: ['super_admin', 'editor'] },
    { label: 'Gestion des Utilisateurs', icon: UserCog, path: '/users', roles: ['super_admin'] },
    { label: 'Paramètres', icon: Settings, path: '/settings', roles: ['super_admin'] },
  ];

  const getDeptTaskCount = (deptId: string) => wTasks.filter(t => t.departmentId === deptId && t.status !== 'done').length;

  const handleCreateWs = () => {
    if (!newWsName.trim()) return;
    addWorkspace({ name: newWsName, theme: newWsName.toLowerCase().replace(/\s+/g, '-'), color: newWsColor });
    setWsModal(false);
    setNewWsName('');
  };

  const handleCreateDept = () => {
    if (!newDeptName.trim()) return;
    addDepartment({ name: newDeptName, icon: newDeptIcon, color: newDeptColor, description: newDeptDesc, workspaceId: currentWorkspace.id });
    setDeptModal(false);
    setNewDeptName('');
    setNewDeptDesc('');
  };

  return (
    <>
      <aside className="flex h-screen w-64 flex-col overflow-y-auto border-r" style={{ background: 'hsl(var(--sidebar-bg))' }}>
        {/* Workspace Selector */}
        <div className="p-3 border-b" style={{ borderColor: 'hsl(var(--sidebar-muted))' }}>
          <DropdownMenu>
            <DropdownMenuTrigger className="flex w-full items-center gap-3 rounded-lg p-2 transition-colors" style={{ color: 'hsl(var(--sidebar-foreground))' }}>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold" style={{ background: currentWorkspace.color, color: '#fff' }}>
                {currentWorkspace.name[0]}
              </div>
              <div className="flex-1 text-left">
                <div className="text-sm font-semibold truncate">{currentWorkspace.name}</div>
              </div>
              <ChevronDown className="h-4 w-4 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              {workspaces.map(ws => (
                <DropdownMenuItem key={ws.id} onClick={() => setCurrentWorkspace(ws)} className="gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded text-xs font-bold" style={{ background: ws.color, color: '#fff' }}>
                    {ws.name[0]}
                  </div>
                  {ws.name}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setWsModal(true)} className="gap-3">
                <Plus className="h-4 w-4" /> Nouveau workspace
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Main Menu */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {menuItems.filter(m => m.roles.includes(role)).map(item => (
            <Link key={item.path} to={item.path}
              className={cn('sidebar-item', isActive(item.path) && 'active')}
            >
              <item.icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          ))}

          {/* Tâches Item with Two Zones */}
          {['super_admin', 'editor', 'commenter', 'reader'].includes(role) && (
            <div className="relative">
              <div className="flex items-center justify-between group">
                {/* LEFT ZONE - Text Button */}
                <Link 
                  to="/tasks" 
                  className={cn('sidebar-item flex-1', isActive('/tasks') && 'active')}
                >
                  <CheckSquare className="h-4 w-4" />
                  <span>Tâches</span>
                </Link>
                
                {/* RIGHT ZONE - Chevron Icon with Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      className={cn(
                        'p-2 rounded-md transition-colors hover:bg-accent/50',
                        isActive('/tasks') && 'text-purple-600'
                      )}
                      style={{ color: 'hsl(var(--sidebar-foreground))' }}
                    >
                      <ChevronDown className="h-3 w-3" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" side="right" className="w-48">
                    <DropdownMenuItem onClick={() => navigate('/tasks?filter=assigned')}>
                      <CheckSquare className="h-3 w-3 mr-2" />
                      Assigné à moi
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/tasks?filter=today')}>
                      <Calendar className="h-3 w-3 mr-2" />
                      Aujourd'hui
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/tasks?filter=overdue')}>
                      <AlertCircle className="h-3 w-3 mr-2" />
                      En retard
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          )}

          {/* Secondary Menu */}
          <div className="pt-2 border-t" style={{ borderColor: 'hsl(var(--sidebar-muted))' }}>
            {secondaryItems.filter(m => m.roles.includes(role)).map(item => (
              <Link key={item.path} to={item.path}
                className={cn('sidebar-item', isActive(item.path) && 'active')}
              >
                <item.icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            ))}
          </div>

          {/* Bottom Items */}
          {bottomItems.filter(m => m.roles.includes(role)).map(item => (
            <Link key={item.path} to={item.path}
              className={cn('sidebar-item', isActive(item.path) && 'active')}
            >
              <item.icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          ))}

          {/* Projects by Department */}
          {['super_admin', 'editor'].includes(role) && (
            <div className="mt-6 pt-4" style={{ borderTop: '1px solid hsl(var(--sidebar-muted))' }}>
              <div className="sidebar-item text-xs uppercase tracking-wider opacity-60">
                Projets par département
              </div>
              {departments.map(dept => {
                const deptProjects = wProjects.filter(p => p.departmentId === dept.id && !p.parentId);
                return (
                  <div key={dept.id} className="mt-2">
                    <div className="sidebar-item text-xs font-semibold uppercase tracking-wider opacity-50 flex items-center gap-2">
                      <DepartmentAvatar 
                        iconName={dept?.icon} 
                        color={dept?.color} 
                        size="sm" 
                      />
                      {dept.name}
                    </div>
                    {deptProjects.map(project => {
                      const progress = getProjectProgress(project.id);
                      const subProjects = wProjects.filter(p => p.parentId === project.id);
                      return (
                        <div key={project.id}>
                          <div className="flex items-center group">
                            <Link to={`/projects/${project.id}`} className={cn('sidebar-item text-xs flex-1', isActive(`/projects/${project.id}`) && 'active')}>
                              <span>{project.emoji}</span>
                              <span className="flex-1 truncate">{project.name}</span>
                            </Link>
                            {canCreate && (
                              <DropdownMenu>
                                <DropdownMenuTrigger className="p-1 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: 'hsl(var(--sidebar-foreground)/0.5)' }}>
                                  <MoreHorizontal className="h-3 w-3" />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                  <DropdownMenuItem onClick={() => toggleFavorite(project.id)}>
                                    <Heart className="h-3 w-3 mr-2" /> Favoris
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => duplicateProject(project.id)}>
                                    <Copy className="h-3 w-3 mr-2" /> Dupliquer
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => deleteProject(project.id)} className="text-destructive">
                                    <Trash2 className="h-3 w-3 mr-2" /> Supprimer
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                          </div>
                          {/* Progress bar */}
                          <div className="ml-7 mr-3 mb-1">
                            <div className="progress-bar h-1">
                              <div className={cn('h-full rounded-full transition-all', getProgressColor(progress))} style={{ width: `${progress}%` }} />
                            </div>
                          </div>
                          {/* Sub-projects */}
                          {subProjects.map(sub => (
                            <div key={sub.id} className="ml-6 flex items-center group">
                              <Link to={`/projects/${sub.id}`} className={cn('sidebar-item text-xs flex-1', isActive(`/projects/${sub.id}`) && 'active')}>
                                <span>{sub.emoji}</span>
                                <span className="truncate">{sub.name}</span>
                              </Link>
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}

          {/* Team preview */}
          <div className="mt-4 pt-4" style={{ borderTop: '1px solid hsl(var(--sidebar-muted))' }}>
            <button onClick={() => setTeamOpen(!teamOpen)} className="sidebar-item w-full justify-between text-xs uppercase tracking-wider opacity-60">
              <span>Équipe</span>
              {teamOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            </button>
            {teamOpen && wUsers.slice(0, 5).map(u => (
              <div key={u.id} className="sidebar-item text-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold bg-primary/20 text-primary">
                    {getInitials(u.name)}
                  </div>
                  <span className="truncate">{u.name}</span>
                </div>
                <RemoveMemberButton
                  memberName={u.name}
                  memberId={u.id}
                  context="team"
                  onRemove={(memberId) => {
                    console.log(`Removing team member from sidebar: ${memberId}`);
                    // Add actual removal logic here
                  }}
                  className="w-4 h-4"
                />
              </div>
            ))}
          </div>
        </nav>

        {/* Bottom actions */}
        {canCreate && (
          <div className="p-3 space-y-1" style={{ borderTop: '1px solid hsl(var(--sidebar-muted))' }}>
            <button onClick={() => setProjectModalOpen(true)} className="sidebar-item w-full text-xs">
              <Plus className="h-3 w-3" /> Nouveau projet
            </button>
            <button onClick={() => setWsModal(true)} className="sidebar-item w-full text-xs">
              <Plus className="h-3 w-3" /> Nouveau workspace
            </button>
          </div>
        )}
      </aside>

      {/* Workspace Modal */}
      <Dialog open={wsModal} onOpenChange={setWsModal}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nouveau workspace</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Nom</Label><Input value={newWsName} onChange={e => setNewWsName(e.target.value)} placeholder="Mon workspace" /></div>
            <div><Label>Couleur</Label><input type="color" value={newWsColor} onChange={e => setNewWsColor(e.target.value)} className="h-10 w-full rounded-lg cursor-pointer" /></div>
          </div>
          <DialogFooter><Button onClick={handleCreateWs}>Créer</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Department Modal */}
      <Dialog open={deptModal} onOpenChange={setDeptModal}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nouveau département</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Nom</Label><Input value={newDeptName} onChange={e => setNewDeptName(e.target.value)} placeholder="Nom du département" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Icône</Label><Input value={newDeptIcon} onChange={e => setNewDeptIcon(e.target.value)} placeholder="📁" /></div>
              <div><Label>Couleur</Label><input type="color" value={newDeptColor} onChange={e => setNewDeptColor(e.target.value)} className="h-10 w-full rounded-lg cursor-pointer" /></div>
            </div>
            <div><Label>Description</Label><Textarea value={newDeptDesc} onChange={e => setNewDeptDesc(e.target.value)} placeholder="Description..." /></div>
          </div>
          <DialogFooter><Button onClick={handleCreateDept}>Créer</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Project Modal */}
      <ProjectModal open={projectModalOpen} onOpenChange={setProjectModalOpen} />
    </>
  );
}
