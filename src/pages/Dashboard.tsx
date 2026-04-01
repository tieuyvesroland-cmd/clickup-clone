import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import { BarChart3, CheckCircle, CheckSquare, Clock, AlertTriangle, TrendingUp, Loader2, Plus, Building2, Users, FolderOpen, MessageSquare, ChevronRight, Search, LayoutGrid, List, MoreHorizontal, Edit, Star, Trash2, Calendar, Tag, Building, FolderPlus, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import TaskDetailModal from '@/components/TaskDetailModal';
import { ProjectModal } from '@/components/ProjectModal';
import TaskModal from '@/components/TaskModal';
import DepartmentModal from '@/components/DepartmentModal';
import { RoleBadge } from '@/components/RoleBadge';
import { DepartmentAvatar } from '@/components/DepartmentAvatar';
import { getInitials, timeAgo, getProgressColor, statusLabels, priorityLabels, TaskAssignee, Task, TaskStatus, TaskPriority } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function Dashboard() {
  const navigate = useNavigate();
  const { getWorkspaceTasks, getWorkspaceProjects, getProjectProgress, activities, users, currentUser, currentWorkspace, departments, tasks } = useApp();
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [departmentModalOpen, setDepartmentModalOpen] = useState(false);
  const [selectedTaskForDetail, setSelectedTaskForDetail] = useState<Task | null>(null);
  const [filteredView, setFilteredView] = useState<'all' | 'todo' | 'in_progress' | 'in_review' | 'done' | 'overdue' | 'total' | null>(null);
  
  // Task view states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'todo' | 'in_progress' | 'in_review' | 'overdue' | 'done'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'urgent' | 'high' | 'normal' | 'low'>('all');
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [selectedStatusForNewTask, setSelectedStatusForNewTask] = useState<TaskStatus | null>(null);
  
  // New states for detailed view system
  const [appViewMode, setAppViewMode] = useState<'dashboard' | 'list'>('dashboard');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'todo' | 'in_progress' | 'overdue' | 'in_review' | 'done' | null>(null);
  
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
  const filteredTasks = filteredView === null ? [] : 
    filteredView === 'total' ? allTasks :
    filteredView === 'todo' ? allTasks.filter(t => t.status === 'todo') :
    filteredView === 'in_progress' ? allTasks.filter(t => t.status === 'in_progress') :
    filteredView === 'in_review' ? allTasks.filter(t => t.status === 'in_review') :
    filteredView === 'done' ? allTasks.filter(t => t.status === 'done') :
    filteredView === 'overdue' ? allTasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done') :
    allTasks;

  const total = allTasks.length;
  const todo = filteredTasks.filter(t => t.status === 'todo').length;
  const inProgress = filteredTasks.filter(t => t.status === 'in_progress').length;
  const done = filteredTasks.filter(t => t.status === 'done').length;
  const overdue = filteredTasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'done').length;
  const inReview = filteredTasks.filter(t => t.status === 'in_review').length;

  const stats = [
    { label: 'Total des tâches', value: total, icon: BarChart3, color: 'text-blue-600 bg-blue-100', filter: 'total' as const },
    { label: 'À faire', value: todo, icon: Clock, color: 'text-indigo-600 bg-indigo-100', filter: 'todo' as const },
    { label: 'En cours', value: inProgress, icon: Clock, color: 'text-orange-600 bg-orange-100', filter: 'in_progress' as const },
    { label: 'En retard', value: overdue, icon: AlertTriangle, color: 'text-red-600 bg-red-100', filter: 'overdue' as const },
    { label: 'En révision', value: inReview, icon: AlertTriangle, color: 'text-purple-600 bg-purple-100', filter: 'in_review' as const },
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
    { id: '1', name: 'Marie Laurent', avatar: '', message: 'Nouveau message du projet...', time: 'il y a 5 min', unreadCount: 2 },
    { id: '2', name: 'Thomas Dubois', avatar: '', message: 'Mise à jour de la tâche...', time: 'il y a 1h', unreadCount: 0 },
    { id: '3', name: 'Sophie Martin', avatar: '', message: 'Confirmation de réunion...', time: 'il y a 2h', unreadCount: 1 },
  ];

  // Chart data
  const pieData = [
    { name: 'À faire', value: todoCount, color: '#6366f1' },
    { name: 'En cours', value: inProgressCount, color: '#f59e0b' },
    { name: 'En révision', value: inReviewCount, color: '#8b5cf6' },
    { name: 'Terminé', value: doneCount, color: '#10b981' },
  ];

  const barData = departments.slice(0, 6).map(dept => {
    const deptTasks = allTasks.filter(t => {
      const taskProject = getWorkspaceProjects().find(p => p.id === t.projectId);
      return taskProject?.departmentId === dept.id;
    });
    return {
      name: dept.name,
      completed: deptTasks.filter(t => t.status === 'done').length,
      pending: deptTasks.filter(t => t.status !== 'done').length,
    };
  });

  // Functions
  const handleTaskClick = (task: Task) => {
    setSelectedTaskForDetail(task);
  };

  const handleAddTaskToColumn = (status: string) => {
    setSelectedStatusForNewTask(status as TaskStatus);
    setTaskModalOpen(true);
  };

  // Interactive filter handler for detailed view
  const handleCategoryClick = (category: 'all' | 'todo' | 'in_progress' | 'overdue' | 'in_review' | 'done') => {
    setSelectedCategory(category);
    setAppViewMode('list');
  };

  // Return to dashboard view
  const handleBackToDashboard = () => {
    setAppViewMode('dashboard');
    setSelectedCategory(null);
  };

  const getFilteredTasks = () => {
    let filtered = allTasks;
    
    // Apply category filter if in list view
    if (appViewMode === 'list' && selectedCategory && selectedCategory !== 'all') {
      filtered = filtered.filter(task => task.status === selectedCategory);
    }
    
    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply status filter (if different from selected category)
    if (statusFilter !== 'all' && statusFilter !== selectedCategory) {
      filtered = filtered.filter(task => task.status === statusFilter);
    }
    
    // Apply priority filter
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(task => task.priority === priorityFilter);
    }
    
    return filtered;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
            <p className="text-sm text-gray-600 mt-1">Bienvenue, {currentUser.name}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Rechercher des tâches..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-64"
              />
            </div>
            
            {/* Actions Rapides - Ordre exact: Département, Projet, Tâche */}
            <div className="flex items-center gap-2">
              <Button onClick={() => setDepartmentModalOpen(true)} className="bg-purple-600 hover:bg-purple-700 flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Nouveau département
              </Button>
              <Button onClick={() => setProjectModalOpen(true)} className="bg-purple-600 hover:bg-purple-700 flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Nouveau projet
              </Button>
              <Button onClick={() => setTaskModalOpen(true)} className="bg-purple-600 hover:bg-purple-700 flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Nouvelle tâche
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* 1. TOP: Category Counters - New Order with Total des tâches as first card */}
        <div className="grid grid-cols-6 gap-2 mb-8">
          {/* Carte "Total des tâches" - Bleu - PREMIÈRE CARTE */}
          <button
            onClick={() => handleCategoryClick('all')}
            className={cn(
              "px-3 py-2 rounded-lg border-2 transition-all font-medium flex items-center gap-2 text-xs",
              selectedCategory === 'all' 
                ? "border-blue-500 bg-blue-50 text-blue-700" 
                : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
            )}
          >
            <CheckSquare className="h-4 w-4 text-blue-600" />
            <span className="font-medium">Total des tâches</span>
            <span className="ml-1 font-bold">({allTasks.length})</span>
          </button>
          
          {/* Carte "À faire" - Indigo */}
          <button
            onClick={() => handleCategoryClick('todo')}
            className={cn(
              "px-3 py-2 rounded-lg border-2 transition-all font-medium flex items-center gap-2 text-xs",
              selectedCategory === 'todo' 
                ? "border-indigo-500 bg-indigo-50 text-indigo-700" 
                : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
            )}
          >
            <Clock className="h-4 w-4 text-indigo-600" />
            <span className="font-medium">À faire</span>
            <span className="ml-1">({allTasks.filter(t => t.status === 'todo').length})</span>
          </button>
          
          {/* Carte "En cours" - Orange */}
          <button
            onClick={() => handleCategoryClick('in_progress')}
            className={cn(
              "px-3 py-2 rounded-lg border-2 transition-all font-medium flex items-center gap-2 text-xs",
              selectedCategory === 'in_progress' 
                ? "border-orange-500 bg-orange-50 text-orange-700" 
                : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
            )}
          >
            <Clock className="h-4 w-4 text-orange-600" />
            <span className="font-medium">En cours</span>
            <span className="ml-1">({allTasks.filter(t => t.status === 'in_progress').length})</span>
          </button>
          
          {/* Carte "En retard" - Rouge */}
          <button
            onClick={() => handleCategoryClick('overdue')}
            className={cn(
              "px-3 py-2 rounded-lg border-2 transition-all font-medium flex items-center gap-2 text-xs",
              selectedCategory === 'overdue' 
                ? "border-red-500 bg-red-50 text-red-700" 
                : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
            )}
          >
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <span className="font-medium">En retard</span>
            <span className="ml-1">({allTasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'done').length})</span>
          </button>
          
          {/* Carte "En révision" - Violet */}
          <button
            onClick={() => handleCategoryClick('in_review')}
            className={cn(
              "px-3 py-2 rounded-lg border-2 transition-all font-medium flex items-center gap-2 text-xs",
              selectedCategory === 'in_review' 
                ? "border-purple-500 bg-purple-50 text-purple-700" 
                : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
            )}
          >
            <AlertTriangle className="h-4 w-4 text-purple-600" />
            <span className="font-medium">En révision</span>
            <span className="ml-1">({allTasks.filter(t => t.status === 'in_review').length})</span>
          </button>
          
          {/* Carte "Terminé" - Vert */}
          <button
            onClick={() => handleCategoryClick('done')}
            className={cn(
              "px-3 py-2 rounded-lg border-2 transition-all font-medium flex items-center gap-2 text-xs",
              selectedCategory === 'done' 
                ? "border-green-500 bg-green-50 text-green-700" 
                : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
            )}
          >
            <CheckCircle className="h-4 w-4 text-green-600" />
            <span className="font-medium">Terminé</span>
            <span className="ml-1">({allTasks.filter(t => t.status === 'done').length})</span>
          </button>
        </div>

        {/* Conditional Rendering: Dashboard View or List View */}
        {appViewMode === 'dashboard' ? (
          /* DASHBOARD VIEW - Original Content */
          <div>
            {/* 2. MIDDLE CHARTS: Both Bar chart and Donut chart */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Répartition des tâches</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Tâches par département</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="completed" fill="#10b981" name="Terminées" />
                    <Bar dataKey="pending" fill="#f59e0b" name="En cours" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Conteneur Principal - Layout Vertical */}
            <div className="flex flex-col gap-6 w-full">
              
              {/* Ligne 1: Nouveaux Widgets (Côte à Côte) - Départements et Projets */}
              <div className="flex gap-6 w-full">
                {/* À gauche: Départements */}
                <div className="flex-1 bg-white rounded-xl border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900">Départements</h3>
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

                {/* À droite: Projets */}
                <div className="flex-1 bg-white rounded-xl border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900">Projets en cours</h3>
                    <Button variant="ghost" size="sm" onClick={() => navigate('/projects')} className="text-purple-600 hover:text-purple-700">
                      Voir tout <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                  <div className="space-y-3">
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
              </div>

              {/* Ligne 2: Communication & Activité (Côte à Côte) - Boîte de réception et Activité */}
              <div className="flex gap-6 w-full">
                {/* À gauche: Boîte de réception */}
                <div className="flex-1 bg-white rounded-xl border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900">Boîte de réception</h3>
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
                            <p className="text-sm font-medium">{conversation.name}</p>
                            <p className="text-xs text-muted-foreground">{conversation.time}</p>
                          </div>
                          <p className="text-sm text-muted-foreground truncate">{conversation.message}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* À droite: Activité récente */}
                <div className="flex-1 bg-white rounded-xl border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900">Activité récente</h3>
                    <Button variant="ghost" size="sm" onClick={() => navigate('/activities')} className="text-purple-600 hover:text-purple-700">
                      Voir tout <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {activities.slice(0, 5).map((activity, index) => {
                      const activityUser = users.find(u => u.id === activity.userId);
                      return (
                        <div key={index} className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={activityUser?.avatar} />
                            <AvatarFallback>{getInitials(activityUser?.name || 'User')}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm">{activityUser?.name} {activity.action} {activity.target}</p>
                            <p className="text-xs text-gray-500">{timeAgo(activity.timestamp)}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Ligne 3: Vue des Tâches (Largeur Totale) */}
              <div className="w-full bg-white rounded-xl border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">Vue des tâches</h2>
                  <div className="flex items-center gap-2">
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

                {/* Filters */}
                <div className="flex items-center gap-4 mb-4">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                    className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                  >
                    <option value="all">Tous les statuts</option>
                    <option value="todo">À faire</option>
                    <option value="in_progress">En cours</option>
                    <option value="in_review">En révision</option>
                    <option value="done">Terminé</option>
                  </select>
                  <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value as any)}
                    className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                  >
                    <option value="all">Toutes les priorités</option>
                    <option value="urgent">Urgent</option>
                    <option value="high">Élevée</option>
                    <option value="normal">Normale</option>
                    <option value="low">Basse</option>
                  </select>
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
                        <div key={column.key} className="rounded-lg border border-gray-200 bg-card p-4">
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
                              const taskAssignees = task.assignees || [];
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
                                    <div className="flex items-center gap-1">
                                      {taskAssignees.slice(0, 3).map((assignee: TaskAssignee) => (
                                        <RoleBadge
                                          key={assignee.memberId}
                                          member={{
                                            id: assignee.memberId,
                                            name: assignee.memberName,
                                            avatar: assignee.memberAvatar,
                                            role: assignee.role
                                          }}
                                          size="xs"
                                        />
                                      ))}
                                      {taskAssignees.length > 3 && (
                                        <span className="text-xs text-muted-foreground ml-1">
                                          +{taskAssignees.length - 3}
                                        </span>
                                      )}
                                    </div>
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
                      const assignee = users.find(u => task.assigneeIds?.includes(u.id));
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
            </div>
          </div>
        ) : (
          /* LIST VIEW - Detailed Category View */
          <div>
            {/* Back Button */}
            <div className="mb-6">
              <Button
                onClick={handleBackToDashboard}
                variant="outline"
                className="flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Retour au tableau de bord
              </Button>
            </div>

            {/* Category Title */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {selectedCategory === 'all' && 'Total des tâches'}
                {selectedCategory === 'todo' && 'À faire'}
                {selectedCategory === 'in_progress' && 'En cours'}
                {selectedCategory === 'overdue' && 'En retard'}
                {selectedCategory === 'in_review' && 'En révision'}
                {selectedCategory === 'done' && 'Terminé'}
                {' ('}
                {selectedCategory === 'all' && allTasks.length}
                {selectedCategory === 'todo' && allTasks.filter(t => t.status === 'todo').length}
                {selectedCategory === 'in_progress' && allTasks.filter(t => t.status === 'in_progress').length}
                {selectedCategory === 'overdue' && allTasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'done').length}
                {selectedCategory === 'in_review' && allTasks.filter(t => t.status === 'in_review').length}
                {selectedCategory === 'done' && allTasks.filter(t => t.status === 'done').length}
                {')'}
              </h2>
            </div>

            {/* Full Width Task List */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="space-y-3">
                {getFilteredTasks().map(task => {
                  const assignees = task.assignees || [];
                  const priorityColor = {
                    urgent: 'bg-red-500',
                    high: 'bg-orange-500',
                    normal: 'bg-blue-500',
                    low: 'bg-gray-400',
                  }[task.priority] || 'bg-gray-400';
                  
                  const statusColor = {
                    todo: 'bg-blue-100 text-blue-700',
                    in_progress: 'bg-orange-100 text-orange-700',
                    in_review: 'bg-purple-100 text-purple-700',
                    done: 'bg-green-100 text-green-700',
                    overdue: 'bg-red-100 text-red-700',
                  }[task.status] || 'bg-gray-100 text-gray-700';
                  
                  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
                  
                  return (
                    <div 
                      key={task.id}
                      onClick={() => handleTaskClick(task)}
                      className="flex items-center gap-4 p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                      <div className={cn('w-3 h-3 rounded-full', priorityColor)} />
                      
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900 mb-1">{task.title}</h3>
                        {task.description && (
                          <p className="text-sm text-gray-600 line-clamp-2">{task.description}</p>
                        )}
                      </div>
                      
                      <span className={cn('px-3 py-1 rounded-full text-sm font-medium', statusColor)}>
                        {statusLabels[task.status as keyof typeof statusLabels]}
                      </span>
                      
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Calendar className="h-4 w-4" />
                        {task.dueDate || 'Pas d\'échéance'}
                        {isOverdue && <span className="text-red-600 font-medium">(en retard)</span>}
                      </div>
                      
                      <div className="flex items-center gap-1">
                        {assignees.slice(0, 3).map((assignee: TaskAssignee) => (
                          <Avatar key={assignee.memberId} className="h-6 w-6">
                            <AvatarImage src={assignee.memberAvatar} />
                            <AvatarFallback className="text-xs">
                              {getInitials(assignee.memberName)}
                            </AvatarFallback>
                          </Avatar>
                        ))}
                        {assignees.length > 3 && (
                          <span className="text-xs text-gray-500 ml-1">
                            +{assignees.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Task View Section (when filtered) */}
        {filteredView && (
          <div className="mt-8">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Vue des tâches filtrées</h2>
                <Button variant="outline" onClick={() => setFilteredView(null)} className="text-purple-600 hover:text-purple-700">
                  Retour au tableau de bord
                </Button>
              </div>
              
              {/* View Toggle */}
              <div className="flex items-center gap-2 mb-4">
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

              {/* Filters */}
              <div className="flex items-center gap-4 mb-4">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="todo">À faire</option>
                  <option value="in_progress">En cours</option>
                  <option value="in_review">En révision</option>
                  <option value="done">Terminé</option>
                </select>
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value as any)}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  <option value="all">Toutes les priorités</option>
                  <option value="urgent">Urgent</option>
                  <option value="high">Élevée</option>
                  <option value="normal">Normale</option>
                  <option value="low">Basse</option>
                </select>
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
                    const columnTasks = allTasks.filter(task => task.status === column.key);
                    return (
                      <div key={column.key} className="rounded-lg border border-gray-200 bg-card p-4">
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
                            const taskAssignees = task.assignees || [];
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
                                  <div className="flex items-center gap-1">
                                    {taskAssignees.slice(0, 3).map((assignee: TaskAssignee) => (
                                      <RoleBadge
                                        key={assignee.memberId}
                                        member={{
                                          id: assignee.memberId,
                                          name: assignee.memberName,
                                          avatar: assignee.memberAvatar,
                                          role: assignee.role
                                        }}
                                        size="xs"
                                      />
                                    ))}
                                    {taskAssignees.length > 3 && (
                                      <span className="text-xs text-muted-foreground ml-1">
                                        +{taskAssignees.length - 3}
                                      </span>
                                    )}
                                  </div>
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
                  {tasks.map(task => {
                    const assignee = users.find(u => task.assigneeIds?.includes(u.id));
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
                        
                        {assigneeIds.map((assigneeId) => {
  const assignee = users.find(u => u.id === assigneeId);
  if (!assignee) return null;
  
  return (
    <RoleBadge
      key={assigneeId}
      member={{ id: assigneeId, name: assignee.name, avatar: assignee.avatar || '', role: 'reader' }}
      size="xs"
    />
  );
})}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Modals */}
        <DepartmentModal open={departmentModalOpen} onOpenChange={setDepartmentModalOpen} />
        <ProjectModal open={projectModalOpen} onOpenChange={setProjectModalOpen} />
        <TaskModal open={taskModalOpen} onOpenChange={setTaskModalOpen} />
        
        {/* Task Detail Modal */}
        {selectedTaskForDetail && (
          <TaskDetailModal 
            open={!!selectedTaskForDetail} 
            onOpenChange={(open) => !open && setSelectedTaskForDetail(null)}
            task={selectedTaskForDetail}
          />
        )}
      </div>
    </div>
  );
}
