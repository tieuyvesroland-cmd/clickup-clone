import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import { BarChart3, CheckCircle, Clock, AlertTriangle, TrendingUp, Loader2, Plus, Building2, Users, FolderOpen, MessageSquare, ChevronRight, Search, LayoutGrid, List, MoreHorizontal, Edit, Star, Trash2, Calendar, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import TaskDetailModal from '@/components/TaskDetailModal';
import { ProjectModal } from '@/components/ProjectModal';
import TaskModal from '@/components/TaskModal';
import { DepartmentAvatar } from '@/components/DepartmentAvatar';
import { getInitials, timeAgo, getProgressColor, statusLabels, priorityLabels } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';

export default function Dashboard() {
  const navigate = useNavigate();
  const { getWorkspaceTasks, getWorkspaceProjects, getProjectProgress, activities, users, currentUser, currentWorkspace, departments } = useApp();
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [selectedTaskForDetail, setSelectedTaskForDetail] = useState<any>(null);
  const [filteredView, setFilteredView] = useState<'all' | 'todo' | 'in_progress' | 'in_review' | 'done' | 'overdue' | 'total' | null>(null);
  
  // Task view states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'todo' | 'in_progress' | 'in_review' | 'overdue' | 'done'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'urgent' | 'high' | 'normal' | 'low'>('all');
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [selectedStatusForNewTask, setSelectedStatusForNewTask] = useState<any>(null);
  
  // Return loading state if context is not ready
  if (!currentUser || !currentWorkspace || !users || !activities) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }
  
  const allTasks = getWorkspaceTasks();
  const projects = getWorkspaceProjects().filter(p => !p.parentId);
  
  // Filter tasks based on selected view
  const tasks = filteredView === null ? [] : 
    filteredView === 'total' ? allTasks :
    filteredView === 'todo' ? allTasks.filter(t => t.status === 'todo') :
    filteredView === 'in_progress' ? allTasks.filter(t => t.status === 'in_progress') :
    filteredView === 'in_review' ? allTasks.filter(t => t.status === 'in_review') :
    filteredView === 'done' ? allTasks.filter(t => t.status === 'done') :
    allTasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'done');

  const total = allTasks.length;
  const todo = allTasks.filter(t => t.status === 'todo').length;
  const inProgress = allTasks.filter(t => t.status === 'in_progress').length;
  const done = allTasks.filter(t => t.status === 'done').length;
  const overdue = allTasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'done').length;
  const inReview = allTasks.filter(t => t.status === 'in_review').length;

  const stats = [
    { label: 'Total des tâches', value: total, icon: BarChart3, color: 'text-blue-600 bg-blue-100', filter: 'total' as const },
    { label: 'À faire', value: todo, icon: Clock, color: 'text-indigo-600 bg-indigo-100', filter: 'todo' as const },
    { label: 'En cours', value: inProgress, icon: Clock, color: 'text-orange-600 bg-orange-100', filter: 'in_progress' as const },
    { label: 'En révision', value: inReview, icon: AlertTriangle, color: 'text-purple-600 bg-purple-100', filter: 'in_review' as const },
    { label: 'En retard', value: overdue, icon: AlertTriangle, color: 'text-red-600 bg-red-100', filter: 'overdue' as const },
    { label: 'Terminé', value: done, icon: CheckCircle, color: 'text-green-600 bg-green-100', filter: 'done' as const },
  ];

  // Calculate real-time data for charts
  const todoCount = allTasks.filter(t => t.status === 'todo').length;
  const inProgressCount = allTasks.filter(t => t.status === 'in_progress').length;
  const inReviewCount = allTasks.filter(t => t.status === 'in_review').length;
  const doneCount = allTasks.filter(t => t.status === 'done').length;
  const overdueCount = allTasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'done').length;

  // Department data
  const departmentData = departments.slice(0, 4).map(dept => {
    const deptUsers = users.filter(u => u.department === dept.id);
    const deptProjects = getWorkspaceProjects().filter(p => p.departmentId === dept.id);
    const deptTasks = allTasks.filter(t => {
      const taskProject = getWorkspaceProjects().find(p => p.id === t.projectId);
      return taskProject?.departmentId === dept.id;
    });
    const completedTasks = deptTasks.filter(t => t.status === 'done').length;
    const progress = deptTasks.length > 0 ? (completedTasks / deptTasks.length) * 100 : 0;
    
    return {
      ...dept,
      memberCount: deptUsers.length,
      projectCount: deptProjects.length,
      activeTaskCount: deptTasks.filter(t => t.status !== 'done').length,
      progress
    };
  });

  // Mock inbox data (remplacer avec vraies données plus tard)
  const inboxData = [
    { id: '1', name: 'Alice Martin', avatar: '', lastMessage: 'As-tu pu vérifier les derniers documents ?', time: 'Il y a 5 min', unreadCount: 2 },
    { id: '2', name: 'Bob Dubois', avatar: '', lastMessage: 'Le projet est prêt pour la revue', time: 'Il y a 1h', unreadCount: 1 },
    { id: '3', name: 'Carla Petit', avatar: '', lastMessage: 'Merci pour ton aide !', time: 'Il y a 2h', unreadCount: 0 },
    { id: '4', name: 'David Leroy', avatar: '', lastMessage: 'Réunion demain à 14h ?', time: 'Il y a 3h', unreadCount: 3 },
    { id: '5', name: 'Emma Rousseau', avatar: '', lastMessage: 'Les chiffres sont dans le drive', time: 'Hier', unreadCount: 1 },
  ];

  // Real-time status data for donut chart (with En retard added)
  const statusData = [
    { name: 'À faire', value: todoCount, color: 'hsl(215, 16%, 65%)' },
    { name: 'En cours', value: inProgressCount, color: 'hsl(221, 83%, 53%)' },
    { name: 'En révision', value: inReviewCount, color: 'hsl(25, 95%, 53%)' },
    { name: 'En retard', value: overdueCount, color: 'hsl(0, 84%, 60%)' },
    { name: 'Terminé', value: doneCount, color: 'hsl(142, 76%, 36%)' },
  ];

  // Calculate completed tasks by day of week (real-time)
  const getWeekData = () => {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay()); // Start of week (Sunday)
    
    const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    
    return days.map((day, index) => {
      const dayDate = new Date(weekStart);
      dayDate.setDate(weekStart.getDate() + index);
      
      // Count completed tasks for this day
      // Using tasks with 'done' status and due dates within current week
      const completedCount = allTasks.filter(task => {
        if (task.status !== 'done') return false;
        
        // Check if task due date falls on this day (as approximation of completion)
        if (!task.dueDate) return false;
        
        const taskDate = new Date(task.dueDate);
        return taskDate.toDateString() === dayDate.toDateString();
      }).length;
      
      return { name: day, tâches: completedCount };
    });
  };

  const weekData = getWeekData();

  // Optimized click handler with instant response
  const handleStatCardClick = (filter: 'total' | 'todo' | 'in_progress' | 'in_review' | 'done' | 'overdue') => {
    // Immediate state update for instant UI response
    setFilteredView(filter);
  };

  // Optimized reset handler
  const handleResetFilter = () => {
    // Immediate state update
    setFilteredView(null);
  };

  // Task view handlers
  const handleAddTaskToColumn = (status: any) => {
    setSelectedStatusForNewTask(status);
    setTaskModalOpen(true);
  };

  const handleTaskClick = (task: any) => {
    setSelectedTaskForDetail(task);
  };

  // Filter tasks for task view
  const getFilteredTasks = () => {
    let filtered = allTasks;
    
    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(task => task.status === statusFilter);
    }
    
    // Apply priority filter
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(task => task.priority === priorityFilter);
    }
    
    return filtered;
  };

  const getUser = (id: string) => users.find(u => u.id === id);

  return (
    <div translate="no" className="notranslate space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Tableau de bord</h1>
          <p className="text-sm text-muted-foreground mt-1">Vue d'ensemble de vos projets et tâches</p>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={() => setProjectModalOpen(true)}
            className="border-purple-500 text-purple-600 hover:bg-purple-50 hover:border-purple-600"
          >
            <Plus className="h-4 w-4 mr-2" />
            Ajouter un projet
          </Button>
          <Button 
            onClick={() => setTaskModalOpen(true)}
            className="bg-purple-600 hover:bg-purple-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Ajouter une tâche
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-6 gap-2 md:gap-3">
        {stats.map(s => (
          <button 
            key={s.label} 
            onClick={() => handleStatCardClick(s.filter)}
            className="stat-card text-left transition-all duration-150 hover:scale-[1.02] active:scale-[0.98] p-3"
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
              {filteredView === 'total' && 'Toutes les tâches'}
              {filteredView === 'todo' && 'Tâches à faire'}
              {filteredView === 'in_progress' && 'Tâches en cours'}
              {filteredView === 'in_review' && 'Tâches en révision'}
              {filteredView === 'done' && 'Tâches terminées'}
              {filteredView === 'overdue' && 'Tâches en retard'}
              <span className="text-sm text-muted-foreground ml-2">({tasks.length})</span>
            </h3>
            <Button 
              variant="outline" 
              onClick={handleResetFilter}
              className="flex items-center gap-2 transition-all duration-150"
            >
              ← Retour au tableau de bord
            </Button>
          </div>
          
          <div className="space-y-3">
            {tasks.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Aucune tâche trouvée pour ce filtre
              </p>
            ) : (
              tasks.map(task => {
                const assignee = users.find(u => u.id === task.assigneeId);
                const project = projects.find(p => p.id === task.projectId);
                const priorityColor = {
                  urgent: 'bg-red-500',
                  high: 'bg-orange-500',
                  normal: 'bg-blue-500',
                  low: 'bg-gray-500',
                }[task.priority] || 'bg-gray-500';
                const statusColor = {
                  todo: 'bg-gray-100 text-gray-700',
                  in_progress: 'bg-blue-100 text-blue-700',
                  in_review: 'bg-orange-100 text-orange-700',
                  done: 'bg-green-100 text-green-700',
                }[task.status] || 'bg-gray-100 text-gray-700';
                const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
                
                return (
                  <div key={task.id} className="flex items-center gap-4 p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors cursor-pointer" onClick={() => setSelectedTaskForDetail(task)}>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-medium text-foreground">{task.title}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium text-white ${priorityColor}`}>
                          {priorityLabels[task.priority]}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor}`}>
                          {statusLabels[task.status]}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className={isOverdue ? 'text-red-600 font-medium' : ''}>
                          📅 {task.dueDate || 'Pas d\'échéance'}
                          {isOverdue && ' (en retard)'}
                        </span>
                        {assignee && (
                          <div className="flex items-center gap-1">
                            <Avatar className="h-5 w-5">
                              <AvatarImage src={assignee.avatar} />
                              <AvatarFallback className="text-xs">
                                {getInitials(assignee.name)}
                              </AvatarFallback>
                            </Avatar>
                            <span>{assignee.name}</span>
                          </div>
                        )}
                        {project && (
                          <span className="flex items-center gap-1">
                            {project.emoji} {project.name}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Charts - Only show when not in filtered view */}
      {filteredView === null && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-6">
            <h3 className="font-heading font-semibold text-foreground mb-4">Tâches complétées cette semaine</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={weekData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip contentStyle={{ borderRadius: '0.75rem', border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))' }} />
                <Bar dataKey="tâches" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <h3 className="font-heading font-semibold text-foreground mb-4">Tâches par statut</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value">
                  {statusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '0.75rem', border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-4 mt-4 justify-center">
              {statusData.map(s => (
                <div key={s.name} className="flex items-center gap-2 text-xs">
                  <div className="h-3 w-3 rounded-full" style={{ background: s.color }} />
                  <span className="text-muted-foreground">{s.name} ({s.value})</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Activity & Projects - Only show when not in filtered view */}
      {filteredView === null && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-6">
            <h3 className="font-heading font-semibold text-foreground mb-4">Activité récente</h3>
            <div className="space-y-4">
              {activities.slice(0, 5).map(a => {
                const user = getUser(a.userId);
                return (
                  <div key={a.id} className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                      {user ? getInitials(user.name) : '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground">
                        <span className="font-medium">{user?.name || 'Unknown User'}</span>{' '}{a.action}{' '}
                        <span className="font-medium">{a.target}</span>
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">{timeAgo(a.timestamp)}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <h3 className="font-heading font-semibold text-foreground mb-4">Projets en cours</h3>
            <div className="space-y-4">
              {projects.slice(0, 5).map(p => {
                const progress = getProjectProgress(p.id);
                return (
                  <button key={p.id} onClick={() => navigate(`/projects/${p.id}`)} className="w-full text-left">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-foreground">{p.emoji} {p.name}</span>
                      <span className="text-xs text-muted-foreground">{progress}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className={cn('h-full rounded-full transition-all', getProgressColor(progress))} style={{ width: `${progress}%` }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Résumé Départements */}
          <div className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading font-semibold text-foreground">Départements</h3>
              <Button variant="ghost" size="sm" onClick={() => navigate('/departments')} className="text-purple-600 hover:text-purple-700">
                Voir tout <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {departmentData.map(dept => (
                <button 
                  key={dept.id} 
                  onClick={() => navigate(`/departments/${dept.id}`)}
                  className="stat-card text-left p-4"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <DepartmentAvatar
                      iconName={dept?.icon}
                      color={dept?.color}
                      size="md"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-foreground truncate">{dept.name}</h4>
                      <p className="text-xs text-muted-foreground truncate">{dept.description}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                        <Users className="h-3 w-3" />
                      </div>
                      <div className="font-medium text-foreground">{dept.memberCount}</div>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                        <FolderOpen className="h-3 w-3" />
                      </div>
                      <div className="font-medium text-foreground">{dept.projectCount}</div>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                        <Clock className="h-3 w-3" />
                      </div>
                      <div className="font-medium text-foreground">{dept.activeTaskCount}</div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                      <span>Progression</span>
                      <span>{Math.round(dept.progress)}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className={cn('h-full rounded-full transition-all', getProgressColor(dept.progress))} style={{ width: `${dept.progress}%` }} />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Résumé Boîte de réception */}
          <div className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading font-semibold text-foreground">Boîte de réception</h3>
              <Button variant="ghost" size="sm" onClick={() => navigate('/inbox')} className="text-purple-600 hover:text-purple-700">
                Voir tout <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
            <div className="space-y-3">
              {inboxData.map(conversation => (
                <button 
                  key={conversation.id}
                  onClick={() => navigate('/inbox')}
                  className="w-full text-left flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="relative">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={conversation.avatar} />
                      <AvatarFallback>{getInitials(conversation.name)}</AvatarFallback>
                    </Avatar>
                    {conversation.unreadCount > 0 && (
                      <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-red-500">
                        {conversation.unreadCount}
                      </Badge>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-foreground text-sm">{conversation.name}</span>
                      <span className="text-xs text-muted-foreground">{conversation.time}</span>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{conversation.lastMessage}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Task View Section */}
      <div className="rounded-xl border border-border bg-card p-6">
        {/* Section Header */}
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl font-bold text-foreground">Vue des tâches</h2>
          </div>
          
          <div className="flex flex-row items-center gap-3 flex-wrap">
            {/* Search Bar */}
            <div className="relative flex-grow min-w-[200px] max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher une tâche..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-9 text-sm"
              />
            </div>
            
            {/* Status Filters */}
            <div className="flex items-center gap-1">
              <span className="text-xs text-muted-foreground mr-1">Statut:</span>
              <div className="flex gap-1">
                {[
                  { key: 'all', label: 'Tous' },
                  { key: 'todo', label: 'À faire' },
                  { key: 'in_progress', label: 'En cours' },
                  { key: 'in_review', label: 'En révision' },
                  { key: 'overdue', label: 'En retard' },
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
            
            {/* Priority Filters */}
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
            
            {/* View Toggle */}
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

        {/* KANBAN VIEW */}
        {viewMode === 'kanban' && (
          <div className="grid grid-cols-5 gap-4">
            {[
              { key: 'todo', label: 'À faire', color: 'indigo' },
              { key: 'in_progress', label: 'En cours', color: 'orange' },
              { key: 'in_review', label: 'En révision', color: 'purple' },
              { key: 'overdue', label: 'En retard', color: 'red' },
              { key: 'done', label: 'Terminé', color: 'green' }
            ].map(column => {
              const columnTasks = getFilteredTasks().filter(task => task.status === column.key);
              return (
                <div key={column.key} className="rounded-lg border border-border bg-card p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className={cn(
                      'font-semibold text-sm',
                      column.color === 'indigo' && 'text-indigo-600',
                      column.color === 'orange' && 'text-orange-600',
                      column.color === 'purple' && 'text-purple-600',
                      column.color === 'red' && 'text-red-600',
                      column.color === 'green' && 'text-green-600'
                    )}>
                      {column.label} ({columnTasks.length})
                    </h3>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleAddTaskToColumn(column.key)}
                      className="h-6 px-2"
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                  
                  <div className="space-y-2">
                    {columnTasks.map(task => {
                      const assignee = users.find(u => u.id === task.assigneeId);
                      const priorityColor = {
                        urgent: 'bg-red-500',
                        high: 'bg-orange-500',
                        normal: 'bg-blue-500',
                        low: 'bg-gray-400',
                      }[task.priority] || 'bg-gray-400';
                      
                      const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
                      
                      return (
                        <div 
                          key={task.id}
                          onClick={() => handleTaskClick(task)}
                          className="kanban-card cursor-pointer"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <div className={cn('w-2 h-2 rounded-full', priorityColor)} />
                            <h4 className="font-medium text-sm text-foreground">{task.title}</h4>
                          </div>
                          
                          <div className="flex items-center justify-between mb-2">
                            <span className={cn('text-xs flex items-center gap-1', isOverdue && 'text-red-600 font-medium')}>
                              <Calendar className="h-3 w-3" />
                              {task.dueDate || 'Pas d\'échéance'}
                              {isOverdue && ' (en retard)'}
                            </span>
                            {assignee && (
                              <Avatar className="h-5 w-5">
                                <AvatarImage src={assignee.avatar} />
                                <AvatarFallback className="text-[8px]">
                                  {getInitials(assignee.name)}
                                </AvatarFallback>
                              </Avatar>
                            )}
                          </div>
                          
                          {task.tags && task.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {task.tags.map((tag: string, index: number) => (
                                <span key={index} className="px-1 py-0.5 text-xs bg-gray-100 text-gray-600 rounded">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                          
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                <MoreHorizontal className="h-3 w-3" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem>
                                <Edit className="h-3 w-3 mr-2" /> Modifier
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Star className="h-3 w-3 mr-2" /> Ajouter aux favoris
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive">
                                <Trash2 className="h-3 w-3 mr-2" /> Supprimer
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* LIST VIEW */}
        {viewMode === 'list' && (
          <div className="space-y-2">
            {getFilteredTasks().map(task => {
              const assignee = users.find(u => u.id === task.assigneeId);
              const priorityColor = {
                urgent: 'bg-red-500',
                high: 'bg-orange-500',
                normal: 'bg-blue-500',
                low: 'bg-gray-400',
              }[task.priority] || 'bg-gray-400';
              
              const statusColor = {
                todo: 'bg-gray-100 text-gray-700',
                in_progress: 'bg-blue-100 text-blue-700',
                in_review: 'bg-orange-100 text-orange-700',
                done: 'bg-green-100 text-green-700',
                overdue: 'bg-red-100 text-red-700',
              }[task.status] || 'bg-gray-100 text-gray-700';
              
              const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
              
              return (
                <div 
                  key={task.id}
                  onClick={() => handleTaskClick(task)}
                  className="flex items-center gap-4 p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors cursor-pointer"
                >
                  <div className={cn('w-2 h-2 rounded-full', priorityColor)} />
                  
                  <div className="flex-1">
                    <h4 className="font-medium text-sm text-foreground">{task.title}</h4>
                  </div>
                  
                  <span className={cn('px-2 py-1 rounded-full text-xs font-medium', statusColor)}>
                    {statusLabels[task.status as keyof typeof statusLabels]}
                  </span>
                  
                  <span className={cn('text-xs flex items-center gap-1', isOverdue && 'text-red-600 font-medium')}>
                    <Calendar className="h-3 w-3" />
                    {task.dueDate || 'Pas d\'échéance'}
                    {isOverdue && ' (en retard)'}
                  </span>
                  
                  {assignee && (
                    <Avatar className="h-5 w-5">
                      <AvatarImage src={assignee.avatar} />
                      <AvatarFallback className="text-[8px]">
                        {getInitials(assignee.name)}
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      
      {/* Modals */}
      <ProjectModal open={projectModalOpen} onOpenChange={setProjectModalOpen} />
      <TaskModal open={taskModalOpen} onOpenChange={setTaskModalOpen} />
      
      {/* Task Detail Modal */}
      <TaskDetailModal 
        open={!!selectedTaskForDetail} 
        onOpenChange={(open) => !open && setSelectedTaskForDetail(null)}
        task={selectedTaskForDetail}
      />
    </div>
  );
}
