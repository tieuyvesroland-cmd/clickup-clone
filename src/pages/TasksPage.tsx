import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import { CheckSquare, Plus, Search, Calendar, AlertCircle, Users, FolderOpen, Clock, Flag, MoreHorizontal, Edit, Eye, Star, Copy, Trash2, Paperclip, MessageSquare, Activity, Tag, BarChart3, ArrowLeft, AlertTriangle, CheckCircle, List, LayoutGrid } from 'lucide-react';
import { DepartmentIcon } from '@/components/DepartmentIcon';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { CustomDropdown } from '@/components/ui/custom-dropdown';
import TaskModal from '@/components/TaskModal';
import TaskDetailModal from '@/components/TaskDetailModal';
import { TaskCardMenu } from '@/components/TaskCardMenu';
import { getInitials, timeAgo, TaskPriority, statusLabels, priorityLabels } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { TaskStatus } from '@/data/mockData';

export default function TasksPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { users, tasks, projects, departments, addTask, updateTask, deleteTask, currentWorkspace, currentUser, calculateTaskStatus } = useApp();
  
  // Check for URL filter parameters on mount
  useEffect(() => {
    const filter = searchParams.get('filter');
    if (filter === 'assigned') {
      setStatusFilter('all');
      // Apply additional filter for assigned tasks
    } else if (filter === 'today') {
      setStatusFilter('all');
      // Apply additional filter for today's tasks
    } else if (filter === 'overdue') {
      setStatusFilter('overdue');
    }
  }, [searchParams]);
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'todo' | 'in_progress' | 'in_review' | 'overdue' | 'done'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [filteredView, setFilteredView] = useState<TaskStatus | 'total' | null>(null);
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  
  // Modal states
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [selectedTaskForDetail, setSelectedTaskForDetail] = useState<any>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedStatusForNewTask, setSelectedStatusForNewTask] = useState<TaskStatus>('todo');
  
  // Get workspace-specific data
  const workspaceTasks = tasks.filter(task => task.workspaceId === currentWorkspace.id);
  const workspaceProjects = projects.filter(project => project.workspaceId === currentWorkspace.id);
  const workspaceDepartments = departments.filter(dept => dept.workspaceId === currentWorkspace.id);
  
  // Calculate stats
  const total = workspaceTasks.length;
  const todo = workspaceTasks.filter(t => t.status === 'todo').length;
  const inProgress = workspaceTasks.filter(t => t.status === 'in_progress').length;
  const inReview = workspaceTasks.filter(t => t.status === 'in_review').length;
  const overdue = workspaceTasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'done').length;
  const done = workspaceTasks.filter(t => t.status === 'done').length;
  
  // Stats data
  const stats = [
    { label: 'Total des tâches', value: total, icon: BarChart3, color: 'text-blue-600 bg-blue-100', filter: 'total' as const },
    { label: 'À faire', value: todo, icon: Clock, color: 'text-indigo-600 bg-indigo-100', filter: 'todo' as const },
    { label: 'En cours', value: inProgress, icon: Clock, color: 'text-orange-600 bg-orange-100', filter: 'in_progress' as const },
    { label: 'En retard', value: overdue, icon: AlertTriangle, color: 'text-red-600 bg-red-100', filter: 'overdue' as const },
    { label: 'En révision', value: inReview, icon: AlertTriangle, color: 'text-purple-600 bg-purple-100', filter: 'in_review' as const },
    { label: 'Terminé', value: done, icon: CheckCircle, color: 'text-green-600 bg-green-100', filter: 'done' as const },
  ];
  
  // Filter tasks based on stat card selection
  const getStatFilteredTasks = () => {
    if (!filteredView) return workspaceTasks;
    if (filteredView === 'total') return workspaceTasks;
    if (filteredView === 'overdue') {
      return workspaceTasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'done');
    }
    return workspaceTasks.filter(t => t.status === filteredView);
  };
  
  // Apply all filters (stat cards + search + dropdown filters)
  const statFilteredTasks = getStatFilteredTasks();
  
  // Filter tasks - combine stat cards filter with search, dropdown filters, and URL parameters
  const filteredTasks = statFilteredTasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    
    // URL parameter filters
    const urlFilter = searchParams.get('filter');
    let matchesUrlFilter = true;
    
    if (urlFilter === 'assigned') {
      matchesUrlFilter = task.assigneeIds?.includes(currentUser?.id || '');
    } else if (urlFilter === 'today') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const taskDate = task.dueDate ? new Date(task.dueDate) : null;
      matchesUrlFilter = taskDate && taskDate >= today && taskDate < tomorrow;
    }
    
    return matchesSearch && matchesStatus && matchesPriority && matchesUrlFilter;
  });
  
  // Get task info helper
  const getTaskInfo = (task: any) => {
    const assignee = users.find(u => u.id === task.assigneeIds?.[0]);
    const project = workspaceProjects.find(p => p.id === task.projectId);
    const department = project ? workspaceDepartments.find(d => d.id === project.departmentId) : null;
    
    return { assignee, project, department };
  };
  
  // Get priority color
  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'normal': return 'bg-blue-500';
      case 'low': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };
  
  // Get priority label
  const getPriorityLabel = (priority: TaskPriority) => {
    switch (priority) {
      case 'urgent': return 'Urgent';
      case 'high': return 'Élevée';
      case 'normal': return 'Normale';
      case 'low': return 'Basse';
      default: return 'Normale';
    }
  };

  // Check if status is automatically calculated
  const isStatusAutomatic = (task: any) => {
    if (task.status === 'done' || task.status === 'in_review') {
      return false; // Manual overrides
    }
    const calculatedStatus = calculateTaskStatus(task);
    return task.status === calculatedStatus;
  };

  // Get status label with lightning icon for automatic statuses
  const getStatusLabel = (task: any) => {
    const isAutomatic = isStatusAutomatic(task);
    const baseLabel = statusLabels[task.status] || task.status;
    return isAutomatic ? `⚡ ${baseLabel}` : baseLabel;
  };
  
  // Handle toggle favorite
  const handleToggleFavorite = (task: any) => {
    updateTask(task.id, { isFavorite: !task.isFavorite } as any);
    toast.success(task.isFavorite ? 'Retiré des favoris' : 'Ajouté aux favoris');
  };
  
  // Handle duplicate task
  const handleDuplicateTask = (task: any) => {
    const newTask = {
      ...task,
      title: `${task.title} (copie)`,
      id: '', // Will be generated
      createdAt: new Date().toISOString()
    };
    delete newTask.id; // Remove ID to create new task
    addTask(newTask);
    toast.success('Tâche dupliquée');
  };
  
  // Check if task is overdue
  const isOverdue = (dueDate: string) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };
  
  // Handle delete task
  const handleDeleteTask = () => {
    if (selectedTaskForDetail) {
      deleteTask(selectedTaskForDetail.id);
      setDeleteModalOpen(false);
      setSelectedTaskForDetail(null);
      toast.success('Tâche supprimée');
    }
  };
  
  // Handle stat card click
  const handleStatCardClick = (filter: TaskStatus | 'total') => {
    // Toggle filter: if same filter is selected, clear it; otherwise set new filter
    setFilteredView(filteredView === filter ? null : filter);
  };
  
  // Handle add task to specific column
  const handleAddTaskToColumn = (status: TaskStatus) => {
    setSelectedStatusForNewTask(status);
    setTaskModalOpen(true);
  };
  
  return (
    <div translate="no" className="notranslate space-y-6 animate-fade-in">
      {/* TOP BAR */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-heading text-2xl font-bold text-foreground">Tâches</h1>
            <p className="text-sm text-muted-foreground mt-1">Gérez toutes vos tâches</p>
          </div>
          <Button 
            onClick={() => setTaskModalOpen(true)}
            className="bg-purple-600 hover:bg-purple-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Ajouter une tâche
          </Button>
        </div>
        
        {/* ONE SINGLE LINE with all filters */}
        <div className="flex flex-row items-center gap-3 flex-wrap">
          {/* Search Bar - flex-grow to take available space */}
          <div className="relative flex-grow min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher une tâche..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-9 text-sm"
            />
          </div>
          
          {/* Status Filter Buttons */}
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted-foreground mr-1">Statut:</span>
            <div className="flex gap-1">
              {[
                { key: 'all', label: 'Tous' },
                { key: 'todo', label: 'À faire' },
                { key: 'in_progress', label: 'En cours' },
                { key: 'overdue', label: 'En retard' },
                { key: 'in_review', label: 'En révision' },
                { key: 'done', label: 'Terminé' }
              ].map(status => (
                <Button
                  key={status.key}
                  variant={statusFilter === status.key ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter(status.key as any)}
                  className={cn(
                    "h-8 px-2 text-xs",
                    statusFilter === status.key && 'bg-purple-600 hover:bg-purple-700'
                  )}
                >
                  {status.label}
                </Button>
              ))}
            </div>
          </div>
          
          {/* Priority Filter Buttons */}
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted-foreground mr-1">Priorité:</span>
            <div className="flex gap-1">
              {[
                { key: 'all', label: 'Toutes' },
                { key: 'urgent', label: 'Urgent' },
                { key: 'high', label: 'Élevée' },
                { key: 'normal', label: 'Normale' },
                { key: 'low', label: 'Basse' }
              ].map(priority => (
                <Button
                  key={priority.key}
                  variant={priorityFilter === priority.key ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setPriorityFilter(priority.key as any)}
                  className={cn(
                    "h-8 px-2 text-xs",
                    priorityFilter === priority.key && 'bg-purple-600 hover:bg-purple-700'
                  )}
                >
                  {priority.label}
                </Button>
              ))}
            </div>
          </div>
          
          {/* View Toggle Buttons */}
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted-foreground mr-1">Vue:</span>
            <div className="flex gap-1">
              <Button
                variant={viewMode === 'kanban' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('kanban')}
                className={cn(
                  "h-8 px-2 text-xs",
                  viewMode === 'kanban' && 'bg-purple-600 hover:bg-purple-700'
                )}
              >
                <LayoutGrid className="h-3 w-3 mr-1" />
                Kanban
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
                className={cn(
                  "h-8 px-2 text-xs",
                  viewMode === 'list' && 'bg-purple-600 hover:bg-purple-700'
                )}
              >
                <List className="h-3 w-3 mr-1" />
                Liste
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* STAT CARDS ROW */}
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

      {/* KANBAN VIEW */}
      {viewMode === 'kanban' && (
        <div className="space-y-4">
          <div className="grid grid-cols-5 gap-4">
            {[
              { key: 'todo', label: '⚡ À faire', color: 'border-indigo-500 bg-indigo-50' },
              { key: 'in_progress', label: '⚡ En cours', color: 'border-orange-500 bg-orange-50' },
              { key: 'overdue', label: '⚡ En retard', color: 'border-red-500 bg-red-50' },
              { key: 'in_review', label: 'En révision', color: 'border-purple-500 bg-purple-50' },
              { key: 'done', label: 'Terminé', color: 'border-green-500 bg-green-50' }
            ].map(column => (
              <div key={column.key} className="space-y-3">
                {/* Column Header */}
                <div className={cn('flex items-center justify-between p-3 rounded-lg border-2', column.color)}>
                  <h3 className="font-semibold text-foreground">
                    {column.label} ({filteredTasks.filter(t => t.status === column.key).length})
                  </h3>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleAddTaskToColumn(column.key as TaskStatus)}
                    className="h-6 w-6 p-0 hover:bg-white/50"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                
                {/* Task Cards */}
                <div className="space-y-2 min-h-[200px]">
                  {filteredTasks
                    .filter(task => task.status === column.key)
                    .map(task => {
                      const { assignee, project, department } = getTaskInfo(task);
                      const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
                      
                      return (
                        <div
                          key={task.id}
                          className="bg-card border rounded-lg p-3 hover:shadow-md transition-shadow group relative cursor-pointer"
                          onClick={() => setSelectedTaskForDetail(task)}
                        >
                          <TaskCardMenu 
                            task={task} 
                            onEdit={() => setSelectedTaskForDetail(task)}
                          />
                          
                          {/* Priority Badge */}
                          <div className="mb-2">
                            <Badge className={cn('text-xs', getPriorityColor(task.priority || 'normal'))}>
                              {getPriorityLabel(task.priority || 'normal')}
                            </Badge>
                          </div>
                          
                          {/* Task Title */}
                          <h4 className="font-medium text-foreground text-sm mb-2 line-clamp-2">{task.title}</h4>
                          
                          {/* Due Date and Assignee */}
                          <div className="flex items-center justify-between mb-2">
                            {task.dueDate && (
                              <div className={cn('flex items-center gap-1 text-xs', isOverdue ? 'text-red-500' : 'text-muted-foreground')}>
                                <Calendar className="h-3 w-3" />
                                <span>{new Date(task.dueDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</span>
                              </div>
                            )}
                            {assignee && (
                              <Avatar className="h-6 w-6">
                                <AvatarImage src={assignee.avatar} />
                                <AvatarFallback className="text-[8px]">
                                  {getInitials(assignee.name)}
                                </AvatarFallback>
                              </Avatar>
                            )}
                          </div>
                          
                          {/* Tags */}
                          {task.tags && task.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {task.tags.slice(0, 2).map((tag: string, index: number) => (
                                <span key={index} className="px-1.5 py-0.5 bg-muted rounded text-xs">
                                  {tag}
                                </span>
                              ))}
                              {task.tags.length > 2 && (
                                <span className="px-1.5 py-0.5 bg-muted rounded text-xs">
                                  +{task.tags.length - 2}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* LIST VIEW */}
      {viewMode === 'list' && (
        <div className="space-y-2">
          {filteredTasks.map(task => {
            const { assignee, project, department } = getTaskInfo(task);
            const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
            
            return (
              <div
                key={task.id}
                className="bg-card border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setSelectedTaskForDetail(task)}
              >
                <div className="flex items-center gap-4">
                  {/* Priority Badge */}
                  <Badge className={cn('text-xs', getPriorityColor(task.priority || 'normal'))}>
                    {getPriorityLabel(task.priority || 'normal')}
                  </Badge>
                  
                  {/* Task Title */}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-foreground truncate">{task.title}</h4>
                  </div>
                  
                  {/* Status Badge */}
                  <Badge variant="outline" className="border-purple-600 text-purple-600">
                    {statusLabels[task.status]}
                  </Badge>
                  
                  {/* Due Date */}
                  {task.dueDate && (
                    <div className={cn('flex items-center gap-1 text-sm', isOverdue ? 'text-red-500' : 'text-muted-foreground')}>
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(task.dueDate).toLocaleDateString('fr-FR')}</span>
                    </div>
                  )}
                  
                  {/* Assignee Avatar */}
                  {assignee && (
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={assignee.avatar} />
                      <AvatarFallback className="text-xs">
                        {getInitials(assignee.name)}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  
                  {/* Tags */}
                  {task.tags && task.tags.length > 0 && (
                    <div className="flex gap-1">
                      {task.tags.slice(0, 2).map((tag: string, index: number) => (
                        <span key={index} className="px-2 py-1 bg-muted rounded text-xs">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          
          {filteredTasks.length === 0 && (
            <div className="text-center py-12">
              <CheckSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-heading text-lg font-semibold text-foreground mb-2">
                {searchQuery || statusFilter !== 'all' || priorityFilter !== 'all' ? 'Aucune tâche trouvée' : 'Aucune tâche'}
              </h3>
              <p className="text-sm text-muted-foreground mb-6">
                {searchQuery || statusFilter !== 'all' || priorityFilter !== 'all' 
                  ? 'Essayez de modifier vos filtres de recherche'
                  : 'Commencez par créer votre première tâche'
                }
              </p>
              {!searchQuery && statusFilter === 'all' && priorityFilter === 'all' && (
                <Button onClick={() => setTaskModalOpen(true)} className="bg-purple-600 hover:bg-purple-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter une tâche
                </Button>
              )}
            </div>
          )}
        </div>
      )}
      
      {/* Task Detail Modal */}
      {selectedTaskForDetail && (
        <TaskDetailModal 
          open={!!selectedTaskForDetail} 
          onOpenChange={(open) => !open && setSelectedTaskForDetail(null)}
          task={selectedTaskForDetail}
        />
      )}
      
      {/* Delete Confirmation Modal */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Supprimer la tâche</DialogTitle>
          </DialogHeader>
          <div className="text-center py-4">
            <Trash2 className="h-12 w-12 text-destructive mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              Êtes-vous sûr de vouloir supprimer{' '}
              <strong>{selectedTaskForDetail?.title}</strong> ?
              Cette action est irréversible.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteModalOpen(false)}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleDeleteTask}>
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Task Modal */}
      <TaskModal 
        open={taskModalOpen} 
        onOpenChange={setTaskModalOpen} 
        defaultStatus={selectedStatusForNewTask}
      />
      
      {/* Task Detail Modal */}
      <TaskDetailModal 
        task={selectedTaskForDetail}
        open={!!selectedTaskForDetail}
        onOpenChange={() => setSelectedTaskForDetail(null)}
      />
    </div>
  );
}
