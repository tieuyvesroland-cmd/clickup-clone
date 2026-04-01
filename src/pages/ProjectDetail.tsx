import { useParams, useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { useApp } from '@/contexts/AppContext';
import { BarChart3, Clock, AlertTriangle, CheckCircle, ArrowLeft, Plus, ChevronDown, UserPlus, X, Search, Mail, Briefcase, List, LayoutGrid, Calendar, MoreHorizontal, Edit, Star, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import TaskDetailModal from '@/components/TaskDetailModal';
import TaskModal from '@/components/TaskModal';
import { RemoveMemberButton } from '@/components/RemoveMemberButton';
import { DepartmentAvatar } from '@/components/DepartmentAvatar';
import { getInitials, statusLabels, priorityLabels } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { TaskStatus, TaskPriority } from '@/data/mockData';

const columns: { key: TaskStatus; label: string }[] = [
  { key: 'todo', label: 'À faire' },
  { key: 'in_progress', label: 'En cours' },
  { key: 'in_review', label: 'En révision' },
  { key: 'overdue', label: 'En retard' },
  { key: 'done', label: 'Terminé' },
];

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { projects, getProjectTasks, getProjectProgress, users, tags, updateTask, departments, updateUser, addTask, currentWorkspace, updateProject } = useApp();

  // Modal states
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [filteredView, setFilteredView] = useState<TaskStatus | 'total' | null>(null);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [memberSearch, setMemberSearch] = useState('');
  const [selectedMemberToAdd, setSelectedMemberToAdd] = useState<any>(null);
  const [removeMemberModalOpen, setRemoveMemberModalOpen] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<any>(null);
  const [selectMemberModalOpen, setSelectMemberModalOpen] = useState(false);
  const [manualMemberIds, setManualMemberIds] = useState<string[]>(
    projects.find(p => p.id === id)?.members || []
  );
  const [taskViewMode, setTaskViewMode] = useState<'kanban' | 'list'>('kanban');
  const [taskSearch, setTaskSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sync manualMemberIds when project.members changes
  useEffect(() => {
    const currentProject = projects.find(p => p.id === id);
    if (currentProject?.members) {
      setManualMemberIds(currentProject.members);
    }
  }, [id, projects]);

  const project = projects.find(p => p.id === id);
  if (!project) return <div className="flex items-center justify-center h-64 text-muted-foreground">Projet non trouvé</div>;

  const projectTasks = getProjectTasks(project.id);
  const progress = getProjectProgress(project.id);
  const department = departments.find(d => d.id === project.departmentId);
  
  // Get project members (users assigned to project tasks + manually added)
  const projectMembersFromTasks = projectTasks.reduce((acc: any[], task) => {
    const assigneeIds = task.assigneeIds || [];
    assigneeIds.forEach(assigneeId => {
      if (!acc.find(u => u.id === assigneeId)) {
        const user = users.find(u => u.id === assigneeId);
        if (user) acc.push(user);
      }
    });
    return acc;
  }, []);

  // Combine task members + manually added members
  const projectMembers = [...projectMembersFromTasks];
  manualMemberIds.forEach(memberId => {
    if (!projectMembers.find(u => u.id === memberId)) {
      const user = users.find(u => u.id === memberId);
      if (user) projectMembers.push(user);
    }
  });

  // Calculate stats
  const total = projectTasks.length;
  const todo = projectTasks.filter(t => t.status === 'todo').length;
  const inProgress = projectTasks.filter(t => t.status === 'in_progress').length;
  const inReview = projectTasks.filter(t => t.status === 'in_review').length;
  const overdue = projectTasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'done').length;
  const done = projectTasks.filter(t => t.status === 'done').length;

  // Stats data
  const stats = [
    { label: 'Total des tâches', value: total, icon: BarChart3, color: 'text-blue-600 bg-blue-100', filter: 'total' as const },
    { label: 'À faire', value: todo, icon: Clock, color: 'text-indigo-600 bg-indigo-100', filter: 'todo' as const },
    { label: 'En cours', value: inProgress, icon: Clock, color: 'text-orange-600 bg-orange-100', filter: 'in_progress' as const },
    { label: 'En retard', value: overdue, icon: AlertTriangle, color: 'text-red-600 bg-red-100', filter: 'overdue' as const },
    { label: 'En révision', value: inReview, icon: AlertTriangle, color: 'text-purple-600 bg-purple-100', filter: 'in_review' as const },
    { label: 'Terminé', value: done, icon: CheckCircle, color: 'text-green-600 bg-green-100', filter: 'done' as const },
  ];

  // Filter tasks based on selected stat
  const getFilteredTasks = () => {
    if (!filteredView) return projectTasks;
    if (filteredView === 'total') return projectTasks;
    if (filteredView === 'overdue') {
      return projectTasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'done');
    }
    return projectTasks.filter(t => t.status === filteredView);
  };

  // Filter tasks by search
  const getSearchFilteredTasks = () => {
    const filtered = getFilteredTasks();
    if (!taskSearch) return filtered;
    return filtered.filter(task => 
      task.title.toLowerCase().includes(taskSearch.toLowerCase()) ||
      task.description?.toLowerCase().includes(taskSearch.toLowerCase())
    );
  };

  const searchedTasks = getSearchFilteredTasks();

  // Get tasks for each column
  const getColumnTasks = (status: TaskStatus) => {
    return searchedTasks.filter(task => task.status === status);
  };

  // Add task to specific column
  const handleAddTaskToColumn = (status: TaskStatus) => {
    setSelectedTask({
      title: '',
      description: '',
      status,
      priority: 'normal' as TaskPriority,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      assigneeIds: [],
      projectId: project.id,
      departmentId: project.departmentId,
      workspaceId: currentWorkspace?.id || '',
      tags: []
    });
    setTaskModalOpen(true);
  };

  const handleStatCardClick = (filter: TaskStatus | 'total') => {
    setFilteredView(filter);
  };

  const handleTaskClick = (task: any) => {
    setSelectedTask(task);
  };

  const handleUserClick = (user: any) => {
    setSelectedUser(user);
  };

  const handleCreateTask = () => {
    setTaskModalOpen(true);
  };

  const handleAddMember = (user: any) => {
    if (!project) return;
    
    // Update project members array in AppContext immediately
    const currentMembers = project.members || [];
    const updatedMembers = [...currentMembers, user.id];
    updateProject(project.id, { members: updatedMembers });
    
    // Save to localStorage immediately
    const updatedProjects = projects.map(p => 
      p.id === project.id ? { ...p, members: updatedMembers } : p
    );
    localStorage.setItem('projects', JSON.stringify(updatedProjects));
    
    // Also update local state for immediate UI update
    setManualMemberIds(updatedMembers);
    
    toast.success(`${user.name} ajouté au projet`);
  };

  const handleRemoveMember = (member: any) => {
    setMemberToRemove(member);
    setRemoveMemberModalOpen(true);
  };

  const confirmRemoveMember = () => {
    if (!memberToRemove || !project) return;
    
    // Remove member from all tasks in this project
    projectTasks.forEach(task => {
      const updatedAssigneeIds = (task.assigneeIds || []).filter(id => id !== memberToRemove.id);
      updateTask(task.id, { assigneeIds: updatedAssigneeIds });
    });
    
    // Update project members array in AppContext immediately
    const currentMembers = project.members || [];
    const updatedMembers = currentMembers.filter(id => id !== memberToRemove.id);
    updateProject(project.id, { members: updatedMembers });
    
    // Save to localStorage immediately
    const updatedProjects = projects.map(p => 
      p.id === project.id ? { ...p, members: updatedMembers } : p
    );
    localStorage.setItem('projects', JSON.stringify(updatedProjects));
    
    // Also update local state for immediate UI update
    setManualMemberIds(updatedMembers);
    
    setMemberToRemove(null);
    toast.success('Membre retiré avec succès');
  };

  const handleRemoveProjectMember = (projectId: string, memberId: string) => {
    const currentMembers = project.members || [];
    const updatedMembers = currentMembers.filter(id => id !== memberId);
    
    // Update AppContext
    updateProject(projectId, { members: updatedMembers });
    
    // Save to localStorage
    const updatedProjects = projects.map(p =>
      p.id === projectId ? { ...p, members: updatedMembers } : p
    );
    localStorage.setItem('projects', JSON.stringify(updatedProjects));
    
    // Update local state
    setManualMemberIds(updatedMembers);
    
    // Remove from all tasks in this project
    const tasks = getProjectTasks(projectId);
    tasks.forEach(task => {
      const updatedAssigneeIds = (task.assigneeIds || []).filter(id => id !== memberId);
      updateTask(task.id, { assigneeIds: updatedAssigneeIds });
    });
    
    toast.success('Membre retiré avec succès');
  };

  const availableUsers = users.filter(u => !projectMembers.find(m => m.id === u.id));

  return (
    <div translate="no" className="notranslate space-y-6 animate-fade-in">
      {/* Header with back button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl text-3xl" style={{ background: project.color + '20' }}>
            {project.emoji}
          </div>
          <div>
            <h1 className="font-heading text-2xl font-bold text-foreground">{project.name}</h1>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              {departments.find(d => d.id === project.departmentId) ? (
                <DepartmentAvatar 
                  iconName={departments.find(d => d.id === project.departmentId)?.icon} 
                  color={departments.find(d => d.id === project.departmentId)?.color} 
                  size="sm" 
                />
              ) : (
                <span>📁</span>
              )}
              {departments.find(d => d.id === project.departmentId)?.name || <span className="italic">Aucun département</span>}
            </div>
            <p className="text-sm text-muted-foreground">{project.description}</p>
          </div>
        </div>
        <Button
          variant="outline"
          onClick={() => navigate('/projects')}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Tous les projets
        </Button>
      </div>

      {/* Stat Cards Row - 6 cards on one line */}
      <div className="grid grid-cols-6 gap-2 md:gap-3">
        {stats.map(s => (
          <button
            key={s.label}
            onClick={() => handleStatCardClick(s.filter)}
            className={cn(
              "stat-card text-left transition-all duration-150 hover:scale-[1.02] active:scale-[0.98] p-3",
              filteredView === s.filter && "ring-2 ring-purple-600"
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-muted-foreground truncate leading-tight">{s.label}</p>
                <p className="mt-1 font-heading text-lg font-bold text-foreground leading-tight">{s.value}</p>
              </div>
              <div className={cn('flex h-8 w-8 items-center justify-center rounded-lg flex-shrink-0 ml-1', s.color)}>
                <s.icon className="h-4 w-4" />
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Filtered Task List View */}
      {filteredView !== null && (
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-heading font-semibold text-foreground">
              {stats.find(s => s.filter === filteredView)?.label} ({searchedTasks.length})
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setFilteredView(null)}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour
            </Button>
          </div>
          <div className="space-y-3">
            {searchedTasks.map(task => {
              const assignee = users.find(u => u.id === (task.assigneeIds?.[0] || ''));
              return (
                <div
                  key={task.id}
                  onClick={() => handleTaskClick(task)}
                  className="flex items-center gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 cursor-pointer transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-medium text-foreground truncate">{task.title}</h4>
                      <Badge variant={task.priority === 'urgent' ? 'destructive' : task.priority === 'high' ? 'default' : 'secondary'}>
                        {priorityLabels[task.priority]}
                      </Badge>
                      <Badge variant="outline" className="border-purple-600 text-purple-600">
                        {statusLabels[task.status]}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>Échéance: {new Date(task.dueDate).toLocaleDateString('fr-FR')}</span>
                      {assignee && (
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarImage src={assignee.avatar} />
                            <AvatarFallback className="text-xs">{getInitials(assignee.name)}</AvatarFallback>
                          </Avatar>
                          <span>{assignee.name}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            {searchedTasks.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p>Aucune tâche trouvée</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tâches Section */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-semibold text-foreground">
            Tâches <Badge variant="secondary" className="ml-2">{projectTasks.length}</Badge>
          </h3>
          <div className="flex items-center gap-2">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={taskSearch}
                onChange={(e) => setTaskSearch(e.target.value)}
                placeholder="Rechercher une tâche..."
                className="pl-9 pr-3 py-2 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring w-64"
              />
            </div>
            {/* View Toggle Buttons */}
            <Button
              variant={taskViewMode === 'kanban' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTaskViewMode('kanban')}
              className={cn(
                "h-8 px-2 text-xs",
                taskViewMode === 'kanban' && 'bg-purple-600 hover:bg-purple-700'
              )}
            >
              <LayoutGrid className="h-3 w-3 mr-1" />
              Kanban
            </Button>
            <Button
              variant={taskViewMode === 'list' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTaskViewMode('list')}
              className={cn(
                "h-8 px-2 text-xs",
                taskViewMode === 'list' && 'bg-purple-600 hover:bg-purple-700'
              )}
            >
              <List className="h-3 w-3 mr-1" />
              Liste
            </Button>
            <Button onClick={handleCreateTask} className="bg-purple-600 hover:bg-purple-700">
              + Ajouter une tâche
            </Button>
          </div>
        </div>

        {/* KANBAN VIEW */}
        {taskViewMode === 'kanban' && (
          <div className="space-y-4">
            {searchedTasks.length > 0 ? (
              <div className="grid grid-cols-5 gap-4">
                {columns.map(column => {
                  const columnTasks = getColumnTasks(column.key);
                  return (
                    <div key={column.key} className="bg-muted/30 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-sm">
                          {column.label} ({columnTasks.length})
                        </h4>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleAddTaskToColumn(column.key)}
                          className="h-6 w-6 p-0 hover:bg-white/50"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="space-y-2">
                        {columnTasks.map(task => {
                          const assignee = users.find(u => u.id === (task.assigneeIds?.[0] || ''));
                          const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'done';
                          return (
                            <div
                              key={task.id}
                              onClick={() => handleTaskClick(task)}
                              className="bg-card border rounded-lg p-3 hover:shadow-md transition-shadow cursor-pointer"
                            >
                              <div className="flex items-center gap-2 mb-2">
                                <Badge 
                                  variant={task.priority === 'urgent' ? 'destructive' : task.priority === 'high' ? 'default' : 'secondary'}
                                  className="text-xs"
                                >
                                  {task.priority === 'urgent' ? 'Urgent' : task.priority === 'high' ? 'Élevée' : task.priority === 'normal' ? 'Normale' : 'Basse'}
                                </Badge>
                              </div>
                              <h5 className="font-medium text-sm mb-2">{task.title}</h5>
                              <div className="flex items-center gap-2 mb-2 text-xs text-muted-foreground">
                                <Calendar className={cn('h-3 w-3', isOverdue && 'text-red-500')} />
                                <span className={cn(isOverdue && 'text-red-500')}>
                                  {new Date(task.dueDate).toLocaleDateString('fr-FR')}
                                </span>
                              </div>
                              {assignee && (
                                <div className="flex items-center gap-2">
                                  <Avatar className="h-6 w-6">
                                    <AvatarImage src={assignee.avatar} />
                                    <AvatarFallback className="text-xs">{getInitials(assignee.name)}</AvatarFallback>
                                  </Avatar>
                                </div>
                              )}
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                    <MoreHorizontal className="h-3 w-3" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                  <DropdownMenuItem onClick={() => handleTaskClick(task)}>
                                    <Edit className="h-4 w-4 mr-2" />
                                    Modifier
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => {/* Add to favorites */}}>
                                    <Star className="h-4 w-4 mr-2" />
                                    Ajouter aux favoris
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => {/* Delete task */}}>
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Supprimer
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          );
                        })}
                        {columnTasks.length === 0 && (
                          <div className="text-center py-4 text-muted-foreground text-xs">
                            Aucune tâche
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p>Aucune tâche pour ce projet</p>
              </div>
            )}
          </div>
        )}

        {/* LIST VIEW */}
        {taskViewMode === 'list' && (
          <div className="space-y-3">
            {searchedTasks.length > 0 ? (
              searchedTasks.map(task => {
                const assignee = users.find(u => u.id === (task.assigneeIds?.[0] || ''));
                const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'done';
                return (
                  <div
                    key={task.id}
                    onClick={() => handleTaskClick(task)}
                    className="flex items-center gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 cursor-pointer transition-colors"
                  >
                    <Badge 
                      variant={task.priority === 'urgent' ? 'destructive' : task.priority === 'high' ? 'default' : 'secondary'}
                      className="text-xs"
                    >
                      {task.priority === 'urgent' ? 'Urgent' : task.priority === 'high' ? 'Élevée' : task.priority === 'normal' ? 'Normale' : 'Basse'}
                    </Badge>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-foreground truncate">{task.title}</h4>
                    </div>
                    <Badge variant="outline" className="border-purple-600 text-purple-600">
                      {statusLabels[task.status]}
                    </Badge>
                    <div className={cn('flex items-center gap-1 text-sm', isOverdue ? 'text-red-500' : 'text-muted-foreground')}>
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(task.dueDate).toLocaleDateString('fr-FR')}</span>
                    </div>
                    {assignee && (
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={assignee.avatar} />
                        <AvatarFallback className="text-xs">{getInitials(assignee.name)}</AvatarFallback>
                      </Avatar>
                    )}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                          <MoreHorizontal className="h-3 w-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => handleTaskClick(task)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Modifier
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => {/* Add to favorites */}}>
                          <Star className="h-4 w-4 mr-2" />
                          Ajouter aux favoris
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => {/* Delete task */}}>
                          <Trash2 className="h-4 w-4 mr-2" />
                          Supprimer
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p>Aucune tâche pour ce projet</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Membres Section */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-semibold text-foreground">
            Membres ({projectMembers.length})
          </h3>
          <Button
            onClick={() => { setSelectMemberModalOpen(true); setMemberSearch(''); setSelectedMemberToAdd(null); }}
            className="bg-purple-600 hover:bg-purple-700 flex items-center gap-2"
          >
            <UserPlus className="h-4 w-4" />
            Sélectionner un membre
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projectMembers.map(user => (
            <div key={user.id} className="bg-muted/30 border rounded-lg p-4 hover:shadow-md transition-shadow relative group">
              <button
                onClick={() => handleRemoveProjectMember(project.id, user.id)}
                className="absolute top-2 right-2 w-5 h-5 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-3 w-3" />
              </button>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={user.avatar} />
                    <AvatarFallback className="bg-primary/10 text-primary font-bold">{getInitials(user.name)}</AvatarFallback>
                  </Avatar>
                  <div className={cn(
                    'absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-background',
                    user.status === 'active' ? 'bg-green-500' : 'bg-gray-400'
                  )} />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground text-sm">{user.name}</h4>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
              </div>
            </div>
          ))}
          {projectMembers.length === 0 && (
            <div className="col-span-3 text-center py-8 text-muted-foreground">
              <p>Aucun membre dans ce projet. Cliquez sur "Sélectionner un membre" pour en ajouter.</p>
            </div>
          )}
        </div>
      </div>

      {/* Select Member Modal */}
      <Dialog open={selectMemberModalOpen} onOpenChange={setSelectMemberModalOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Membres de {project.name}</DialogTitle>
          </DialogHeader>

          {/* Current members grid */}
          {projectMembers.length > 0 && (
            <div className="grid grid-cols-2 gap-3 mb-4">
              {projectMembers.map(user => (
                <div key={user.id} className="flex items-center gap-3 p-3 border rounded-lg bg-muted/30">
                  <div className="relative">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={user.avatar} />
                      <AvatarFallback className="bg-primary/10 text-primary font-bold text-sm">{getInitials(user.name)}</AvatarFallback>
                    </Avatar>
                    <div className={cn('absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-background', user.status === 'active' ? 'bg-green-500' : 'bg-gray-400')} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add member section */}
          <div className="space-y-3 border-t pt-4">
            <Label className="text-sm font-medium">Ajouter un membre</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                value={memberSearch}
                onChange={e => setMemberSearch(e.target.value)}
                placeholder="Rechercher un membre..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                autoFocus
              />
            </div>
            <div className="space-y-1 max-h-48 overflow-y-auto border rounded-lg p-1">
              {users
                .filter(u => !projectMembers.find(m => m.id === u.id) && u.name.toLowerCase().includes(memberSearch.toLowerCase()))
                .map(u => (
                  <button
                    key={u.id}
                    onClick={() => setSelectedMemberToAdd(u)}
                    className={cn(
                      'w-full flex items-center gap-3 p-2 rounded-md text-left text-sm transition-colors',
                      selectedMemberToAdd?.id === u.id ? 'bg-primary/10 text-primary border border-primary/30' : 'hover:bg-muted/50'
                    )}
                  >
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                      {getInitials(u.name)}
                    </div>
                    <div>
                      <p className="font-medium">{u.name}</p>
                      <p className="text-xs text-muted-foreground">{u.role}</p>
                    </div>
                  </button>
                ))}
              {users.filter(u => !projectMembers.find(m => m.id === u.id)).length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-3">Tous les membres sont déjà dans ce projet</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setSelectMemberModalOpen(false)}>Fermer</Button>
            <Button
              onClick={() => {
                if (!selectedMemberToAdd) return;
                handleAddMember(selectedMemberToAdd);
                setSelectedMemberToAdd(null);
                setMemberSearch('');
                setSelectMemberModalOpen(false);
              }}
              disabled={!selectedMemberToAdd}
              className="bg-purple-600 hover:bg-purple-700"
            >
              <UserPlus className="h-4 w-4 mr-1" />Ajouter
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Task Detail Modal */}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          open={!!selectedTask}
          onOpenChange={() => setSelectedTask(null)}
        />
      )}

      {/* Task Creation Modal */}
      <TaskModal
        open={taskModalOpen}
        onOpenChange={setTaskModalOpen}
        defaultProjectId={project.id}
        hideProjectAndDepartment={true}
      />

      {/* Member Detail Modal */}
      <Dialog open={!!selectedUser} onOpenChange={(open) => !open && setSelectedUser(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Détails du membre</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={selectedUser.avatar} />
                  <AvatarFallback className="text-lg">{getInitials(selectedUser.name)}</AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="font-semibold text-foreground">{selectedUser.name}</h4>
                  <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
                  <Badge variant="outline" className="mt-1">{selectedUser.role}</Badge>
                </div>
              </div>
            </div>
          )}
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
              Êtes-vous sûr de vouloir retirer {memberToRemove?.name} de ce projet ?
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
