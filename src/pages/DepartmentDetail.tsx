import { useParams, useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { useApp } from '@/contexts/AppContext';
import { BarChart3, Clock, AlertTriangle, CheckCircle, ArrowLeft, Plus, ChevronDown, UserPlus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import TaskDetailModal from '@/components/TaskDetailModal';
import TaskModal from '@/components/TaskModal';
import { ProjectModal } from '@/components/ProjectModal';
import { RemoveMemberButton } from '@/components/RemoveMemberButton';
import { getInitials, getProgressColor, statusLabels, priorityLabels } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { TaskStatus } from '@/data/mockData';

const columns: { key: TaskStatus; label: string }[] = [
  { key: 'todo', label: 'À faire' },
  { key: 'in_progress', label: 'En cours' },
  { key: 'in_review', label: 'En révision' },
  { key: 'overdue', label: 'En retard' },
  { key: 'done', label: 'Terminé' },
];

export default function DepartmentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { departments, users, getWorkspaceProjects, getDepartmentTasks, getProjectProgress, tags, updateUser, updateTask } = useApp();

  // Modal states
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [filteredView, setFilteredView] = useState<TaskStatus | 'total' | null>(null);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [memberDropdownOpen, setMemberDropdownOpen] = useState(false);
  const [projectDetailModalOpen, setProjectDetailModalOpen] = useState(false);
  const [projectTaskModalOpen, setProjectTaskModalOpen] = useState(false);
  const [projectMemberDropdownOpen, setProjectMemberDropdownOpen] = useState(false);
  const [removeMemberModalOpen, setRemoveMemberModalOpen] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<any>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const projectMemberDropdownRef = useRef<HTMLDivElement>(null);

  const dept = departments.find(d => d.id === id);
  if (!dept) return <div className="flex items-center justify-center h-64 text-muted-foreground">Département non trouvé</div>;

  const deptUsers = users.filter(u => u.department === dept.id);
  const deptProjects = getWorkspaceProjects().filter(p => p.departmentId === dept.id);
  const deptTasks = getDepartmentTasks(dept.id);

  const todo = deptTasks.filter(t => t.status === 'todo').length;
  const inProgress = deptTasks.filter(t => t.status === 'in_progress').length;
  const inReview = deptTasks.filter(t => t.status === 'in_review').length;
  const overdue = deptTasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'done').length;
  const done = deptTasks.filter(t => t.status === 'done').length;

  // Calculate stats
  const total = deptTasks.length;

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
    if (!filteredView) return deptTasks;
    if (filteredView === 'total') return deptTasks;
    if (filteredView === 'overdue') {
      return deptTasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'done');
    }
    return deptTasks.filter(t => t.status === filteredView);
  };

  const filteredTasks = getFilteredTasks();

  const handleStatCardClick = (filter: TaskStatus | 'total') => {
    setFilteredView(filter);
  };

  const handleTaskClick = (task: any) => {
    setSelectedTask(task);
  };

  const handleProjectClick = (project: any) => {
    setSelectedProject(project);
    setProjectDetailModalOpen(true);
  };

  const handleUserClick = (user: any) => {
    setSelectedUser(user);
  };

  const handleCreateTask = () => {
    setTaskModalOpen(true);
  };

  const handleCreateProject = () => {
    setProjectModalOpen(true);
  };

  const handleProjectTaskClick = () => {
    setProjectTaskModalOpen(true);
  };

  const handleAddProjectMember = (user: any) => {
    // Add member to project (logic would go here)
    setProjectMemberDropdownOpen(false);
    toast.success('Membre ajouté au projet avec succès');
  };

  const handleAddMember = (user: any) => {
    // Update user's department
    user.department = dept.id;
    
    // Save to localStorage
    const updatedUsers = users.map(u => u.id === user.id ? { ...u, department: dept.id } : u);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    
    // Show success notification
    toast.success('Membre ajouté avec succès');
    
    // Close dropdown
    setMemberDropdownOpen(false);
  };

  const availableUsers = users.filter(u => u.department !== dept.id);

  // Get project-specific data
  const getProjectTasks = (projectId: string) => {
    return deptTasks.filter(t => t.projectId === projectId);
  };

  const getProjectMembers = (projectId: string) => {
    // This would need to be implemented based on project member assignments
    // For now, return dept users as placeholder
    return deptUsers;
  };

  const handleRemoveDepartmentMember = (memberId: string) => {
    // Remove member from this department by setting their department to empty string
    updateUser(memberId, { department: '' });
  };

  const handleRemoveProjectMember = (projectId: string, memberId: string) => {
    // Remove member from all tasks in this specific project
    const projectTasks = getProjectTasks(projectId);
    projectTasks.forEach(task => {
      const updatedAssigneeIds = (task.assigneeIds || []).filter(id => id !== memberId);
      updateTask(task.id, { assigneeIds: updatedAssigneeIds });
    });
  };

  const handleRemoveMember = (member: any) => {
    setMemberToRemove(member);
    setRemoveMemberModalOpen(true);
  };

  const confirmRemoveMember = () => {
    if (!memberToRemove || !dept) return;
    updateUser(memberToRemove.id, { department: null });
    setRemoveMemberModalOpen(false);
    setMemberToRemove(null);
    toast.success('Membre retiré avec succès');
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setMemberDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div translate="no" className="notranslate space-y-6 animate-fade-in">
      {/* Header with back button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl text-3xl" style={{ background: dept.color + '20' }}>
            {dept.icon}
          </div>
          <div>
            <h1 className="font-heading text-2xl font-bold text-foreground">{dept.name}</h1>
            <p className="text-sm text-muted-foreground">{dept.description}</p>
          </div>
        </div>
        <Button
          variant="outline"
          onClick={() => navigate('/departments')}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Tous les départements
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
              {stats.find(s => s.filter === filteredView)?.label} ({filteredTasks.length})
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
            {filteredTasks.map(task => {
              const assignee = users.find(u => u.id === (task.assigneeIds?.[0] || ''));
              const project = deptProjects.find(p => p.id === task.projectId);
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
                      {project && <span>📁 {project.name}</span>}
                    </div>
                  </div>
                </div>
              );
            })}
            {filteredTasks.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p>Aucune tâche trouvée</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Original Kanban Board */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-semibold text-foreground">Tâches</h3>
          <Button onClick={handleCreateTask} className="bg-purple-600 hover:bg-purple-700">
            + Ajouter une tâche
          </Button>
        </div>
        <div className="grid grid-cols-5 gap-4">
          {columns.map(col => (
            <div key={col.key} className="space-y-3">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm font-semibold text-foreground">{col.label}</span>
                <span className="text-xs text-muted-foreground">({deptTasks.filter(t => t.status === col.key).length})</span>
              </div>
              {deptTasks.filter(t => t.status === col.key).map(task => {
                const assignee = users.find(u => u.id === (task.assigneeIds?.[0] || ''));
                const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'done';
                return (
                  <div 
                    key={task.id} 
                    className="kanban-card cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => handleTaskClick(task)}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant={task.priority === 'urgent' ? 'destructive' : task.priority === 'high' ? 'default' : 'secondary'}>{priorityLabels[task.priority]}</Badge>
                    </div>
                    <p className="text-sm font-medium text-foreground">{task.title}</p>
                    <div className="flex items-center justify-between mt-3">
                      <span className={cn('text-xs', isOverdue ? 'text-destructive font-medium' : 'text-muted-foreground')}>
                        {new Date(task.dueDate).toLocaleDateString('fr-FR')}
                      </span>
                      {assignee && (
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                          {getInitials(assignee.name)}
                        </div>
                      )}
                    </div>
                    {task.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {task.tags.map(tagId => {
                          const tag = tags.find(t => t.id === tagId);
                          return tag ? (
                            <span key={tagId} className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: tag.color + '20', color: tag.color }}>
                              {tag.name}
                            </span>
                          ) : null;
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Projects Section - Original Design */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-semibold text-foreground">Projets ({deptProjects.length})</h3>
          <Button onClick={handleCreateProject} className="bg-purple-600 hover:bg-purple-700">
            + Ajouter un projet
          </Button>
        </div>
        <div className="space-y-3">
          {deptProjects.map(p => {
            const progress = getProjectProgress(p.id);
            return (
              <div 
                key={p.id} 
                className="flex items-center gap-4 cursor-pointer hover:bg-muted/50 p-3 rounded-lg transition-colors"
                onClick={() => handleProjectClick(p)}
              >
                <span className="text-lg">{p.emoji}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{p.name}</p>
                  <div className="progress-bar mt-1 w-full max-w-xs">
                    <div className={cn('h-full rounded-full', getProgressColor(progress))} style={{ width: `${progress}%` }} />
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">{progress}%</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Members Section - Original Design */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-semibold text-foreground">Membres ({deptUsers.length})</h3>
          <div className="relative" ref={dropdownRef}>
            <Button 
              onClick={() => setMemberDropdownOpen(!memberDropdownOpen)}
              className="bg-purple-600 hover:bg-purple-700"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Sélectionner un membre
            </Button>
            
            {/* Custom Dropdown */}
            {memberDropdownOpen && (
              <div className="absolute top-full right-0 mt-2 w-80 bg-white border border-border rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
                {availableUsers.length > 0 ? (
                  availableUsers.map(user => (
                    <div
                      key={user.id}
                      onClick={() => handleAddMember(user)}
                      className="flex items-center gap-3 p-3 hover:bg-muted/50 cursor-pointer border-b border-border last:border-b-0"
                    >
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user.avatar} />
                        <AvatarFallback className="text-xs">{getInitials(user.name)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{user.name}</p>
                        <Badge variant="outline" className="text-xs">{user.role}</Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-3 text-sm text-muted-foreground">
                    Tous les membres sont déjà dans ce département
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {deptUsers.map(u => (
            <div 
              key={u.id} 
              className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 cursor-pointer hover:bg-muted/50 transition-colors relative group"
              onClick={() => handleUserClick(u)}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveMember(u);
                }}
                className="absolute top-2 right-2 w-5 h-5 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-3 w-3" />
              </button>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                {getInitials(u.name)}
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{u.name}</p>
                <p className="text-xs text-muted-foreground">{u.email}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Task Detail Modal */}
      {selectedTask && (
        <TaskDetailModal
          open={!!selectedTask}
          onOpenChange={(open) => !open && setSelectedTask(null)}
          task={selectedTask}
        />
      )}

      {/* Task Creation Modal */}
      <TaskModal
        open={taskModalOpen}
        onOpenChange={setTaskModalOpen}
      />

      {/* Project Creation Modal */}
      <ProjectModal
        open={projectModalOpen}
        onOpenChange={setProjectModalOpen}
      />

      {/* Project Detail Modal */}
      <Dialog open={projectDetailModalOpen} onOpenChange={(open) => !open && setProjectDetailModalOpen(false)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedProject && (
                <>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg text-xl" style={{ background: selectedProject.color + '20' }}>
                    {selectedProject.emoji}
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">{selectedProject.name}</h4>
                    <p className="text-sm text-muted-foreground">{selectedProject.description}</p>
                  </div>
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          
          {selectedProject && (
            <div className="space-y-6">
              {/* Project Progress */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Progression</span>
                  <span>{Math.round(getProjectProgress(selectedProject.id))}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-purple-600 h-2 rounded-full transition-all"
                    style={{ width: `${getProjectProgress(selectedProject.id)}%` }}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2">
                <Button onClick={handleProjectTaskClick} className="bg-purple-600 hover:bg-purple-700">
                  + Ajouter une tâche
                </Button>
                <div className="relative" ref={projectMemberDropdownRef}>
                  <Button 
                    onClick={() => setProjectMemberDropdownOpen(!projectMemberDropdownOpen)}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    + Ajouter un membre
                  </Button>
                  
                  {/* Project Member Dropdown */}
                  {projectMemberDropdownOpen && (
                    <div className="absolute top-full right-0 mt-2 w-80 bg-white border border-border rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
                      {availableUsers.length > 0 ? (
                        availableUsers.map(user => (
                          <div
                            key={user.id}
                            onClick={() => handleAddProjectMember(user)}
                            className="flex items-center gap-3 p-3 hover:bg-muted/50 cursor-pointer border-b border-border last:border-b-0"
                          >
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={user.avatar} />
                              <AvatarFallback className="text-xs">{getInitials(user.name)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">{user.name}</p>
                              <Badge variant="outline" className="text-xs">{user.role}</Badge>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-3 text-sm text-muted-foreground">
                          Tous les membres sont déjà dans ce département
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <Button variant="outline" onClick={() => setProjectDetailModalOpen(false)}>
                  Fermer
                </Button>
              </div>

              {/* Tasks Section */}
              <div className="rounded-xl border border-border bg-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-heading font-semibold text-foreground">
                    Tâches <Badge variant="secondary" className="ml-2">{getProjectTasks(selectedProject.id).length}</Badge>
                  </h3>
                </div>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {getProjectTasks(selectedProject.id).length > 0 ? (
                    getProjectTasks(selectedProject.id).map(task => {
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
                    })
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      Aucune tâche pour ce projet
                    </div>
                  )}
                </div>
              </div>

              {/* Members Section */}
              <div className="rounded-xl border border-border bg-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-heading font-semibold text-foreground">
                    Membres <Badge variant="secondary" className="ml-2">{getProjectMembers(selectedProject.id).length}</Badge>
                  </h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-h-64 overflow-y-auto">
                  {getProjectMembers(selectedProject.id).length > 0 ? (
                    getProjectMembers(selectedProject.id).map(user => (
                      <div 
                        key={user.id} 
                        className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 cursor-pointer hover:bg-muted/50 transition-colors relative"
                        onClick={() => handleUserClick(user)}
                      >
                        <RemoveMemberButton
                          memberName={user.name}
                          memberId={user.id}
                          context="project"
                          onRemove={(memberId) => {
                            handleRemoveProjectMember(selectedProject.id, memberId);
                          }}
                          className="absolute top-2 right-2"
                        />
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={user.avatar} />
                          <AvatarFallback className="text-lg">{getInitials(user.name)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium text-foreground">{user.name}</p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                          <Badge variant="outline" className="mt-1">{user.role}</Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground col-span-full">
                      Aucun membre pour ce projet
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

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
