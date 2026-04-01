import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CustomDropdown } from '@/components/ui/custom-dropdown';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Folder, Plus, Search, MoreHorizontal, Star, StarOff, Edit, Trash2, Eye, BarChart3, Clock, AlertTriangle, CheckCircle, ArrowLeft, Users, Calendar, UserPlus, Palette, CheckSquare, PieChart, Mail, Phone, Briefcase, X, ChevronDown } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { getInitials, timeAgo, statusLabels, priorityLabels } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { ProjectModal } from '@/components/ProjectModal';
import TaskModal from '@/components/TaskModal';
import TaskDetailModal from '@/components/TaskDetailModal';
import { IconButton } from '@/components/ui/icon-button';
import { RemoveMemberButton } from '@/components/RemoveMemberButton';
import { DepartmentAvatar } from '@/components/DepartmentAvatar';
import type { TaskStatus, TaskPriority } from '@/data/mockData';
import { toast } from 'sonner';

export default function Projects() {
  const navigate = useNavigate();
  const { 
    projects, 
    departments, 
    users, 
    currentWorkspace, 
    getWorkspaceProjects, 
    getWorkspaceDepartments,
    getWorkspaceTasks,
    toggleProjectFavorite,
    deleteProject,
    addProject,
    updateProject,
    updateTask,
    addTask
  } = useApp();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [filteredView, setFilteredView] = useState<TaskStatus | 'total' | null>(null);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [tasksModalOpen, setTasksModalOpen] = useState(false);
  const [membersModalOpen, setMembersModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [colorIconModalOpen, setColorIconModalOpen] = useState(false);
  const [memberDropdownOpen, setMemberDropdownOpen] = useState(false);
  const [progressionModalOpen, setProgressionModalOpen] = useState(false);
  const [selectedProjectForModal, setSelectedProjectForModal] = useState<any>(null);
  const [taskSearch, setTaskSearch] = useState('');
  const [selectedTaskToAdd, setSelectedTaskToAdd] = useState<any>(null);
  const [newTasksModalOpen, setNewTasksModalOpen] = useState(false);
  const [tasksModalOpenNew, setTasksModalOpenNew] = useState(false);
  const [memberSearch, setMemberSearch] = useState('');
  const [selectedMemberToAdd, setSelectedMemberToAdd] = useState<any>(null);
  const [newMembersModalOpen, setNewMembersModalOpen] = useState(false);
  const [removeMemberModalOpen, setRemoveMemberModalOpen] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<any>(null);
  const [editFormData, setEditFormData] = useState<any>({});
  const [colorIconFormData, setColorIconFormData] = useState<any>({});
  const [todoSectionOpen, setTodoSectionOpen] = useState(true);
  const [inProgressSectionOpen, setInProgressSectionOpen] = useState(true);
  const [doneSectionOpen, setDoneSectionOpen] = useState(true);
  const memberDropdownRef = useRef<HTMLDivElement>(null);

  // Get workspace-specific data
  const workspaceProjects = getWorkspaceProjects().filter(p => !p.parentId); // Only main projects
  const workspaceDepartments = getWorkspaceDepartments();
  const allTasks = getWorkspaceTasks();

  // Calculate task statistics
  const stats = useMemo(() => {
    const total = allTasks.length;
    const todo = allTasks.filter(t => t.status === 'todo').length;
    const inProgress = allTasks.filter(t => t.status === 'in_progress').length;
    const inReview = allTasks.filter(t => t.status === 'in_review').length;
    const overdue = allTasks.filter(t => {
      return new Date(t.dueDate) < new Date() && t.status !== 'done';
    }).length;
    const done = allTasks.filter(t => t.status === 'done').length;

    return [
      { label: 'Total des tâches', value: total, icon: BarChart3, color: 'text-blue-600 bg-blue-100', filter: 'total' as TaskStatus | 'total' },
      { label: 'À faire', value: todo, icon: Clock, color: 'text-indigo-600 bg-indigo-100', filter: 'todo' as TaskStatus | 'total' },
      { label: 'En cours', value: inProgress, icon: Clock, color: 'text-orange-600 bg-orange-100', filter: 'in_progress' as TaskStatus | 'total' },
      { label: 'En révision', value: inReview, icon: AlertTriangle, color: 'text-purple-600 bg-purple-100', filter: 'in_review' as TaskStatus | 'total' },
      { label: 'En retard', value: overdue, icon: AlertTriangle, color: 'text-red-600 bg-red-100', filter: 'overdue' as TaskStatus | 'total' },
      { label: 'Terminé', value: done, icon: CheckCircle, color: 'text-green-600 bg-green-100', filter: 'done' as TaskStatus | 'total' },
    ];
  }, [allTasks]);

  // Get filtered tasks based on selected stat card
  const filteredTasks = useMemo(() => {
    if (!filteredView || filteredView === 'total') return allTasks;
    
    if (filteredView === 'overdue') {
      return allTasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'done');
    }
    
    return allTasks.filter(t => t.status === filteredView);
  }, [allTasks, filteredView]);

  // Get project-specific data
  const getProjectTasks = (projectId: string) => {
    return allTasks.filter(t => t.projectId === projectId && t.workspaceId === currentWorkspace?.id);
  };

  const getProjectMembers = (projectId: string) => {
    const projectTasks = allTasks.filter(t => t.projectId === projectId && t.workspaceId === currentWorkspace?.id);
    const taskMemberIds = [...new Set(projectTasks.flatMap(t => t.assigneeIds || []))];
    const manualMemberIds = projects.find(p => p.id === projectId)?.members || [];
    const allMemberIds = [...new Set([...taskMemberIds, ...manualMemberIds])];
    return users.filter(u => allMemberIds.includes(u.id));
  };

  const getAvailableProjectMembers = (projectId: string) => {
    const projectMembers = getProjectMembers(projectId);
    const projectMemberIds = projectMembers.map(m => m.id);
    return users.filter(u => !projectMemberIds.includes(u.id));
  };

  // Calculate automatic project status based on task counts
  const getProjectStatus = (projectId: string) => {
    const projectTasks = getProjectTasks(projectId);
    
    // Calculate task counts
    const todoCount = projectTasks.filter(t => t.status === 'todo').length;
    const inProgressCount = projectTasks.filter(t => t.status === 'in_progress').length;
    const doneCount = projectTasks.filter(t => t.status === 'done').length;
    const totalCount = projectTasks.length;
    
    // Apply categorization rules in priority order
    if (totalCount > 0 && doneCount === totalCount) {
      return 'done'; // 100% of tasks are done
    } else if (inProgressCount > todoCount) {
      return 'in_progress'; // in_progress tasks > todo tasks
    } else {
      return 'todo'; // todo tasks >= in_progress tasks OR no tasks OR 0 tasks started
    }
  };

  // Get project progress percentage
  const getProjectProgress = (projectId: string) => {
    const projectTasks = getProjectTasks(projectId);
    if (projectTasks.length === 0) return 0;
    
    const completedTasks = projectTasks.filter(t => t.status === 'done').length;
    return Math.round((completedTasks / projectTasks.length) * 100);
  };

  // Get status badge color and text
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'todo':
        return { color: 'bg-blue-100 text-blue-700 border-blue-200', text: 'À faire', icon: '🔵' };
      case 'in_progress':
        return { color: 'bg-orange-100 text-orange-700 border-orange-200', text: 'En cours', icon: '🟠' };
      case 'done':
        return { color: 'bg-green-100 text-green-700 border-green-200', text: 'Terminé', icon: '🟢' };
      default:
        return { color: 'bg-gray-100 text-gray-700 border-gray-200', text: 'Inconnu', icon: '⚪' };
    }
  };

  // Filter projects based on search and department
  const filteredProjects = useMemo(() => {
    return workspaceProjects.filter(project => {
      const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           project.description?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesDepartment = selectedDepartment === 'all' || 
                               project.departmentId === selectedDepartment;

      return matchesSearch && matchesDepartment;
    });
  }, [workspaceProjects, searchQuery, selectedDepartment]);

  // Calculate project stats
  const getProjectStats = (projectId: string) => {
    const allTasks = getWorkspaceTasks();
    const projectTasks = allTasks.filter(task => task.projectId === projectId && task.workspaceId === currentWorkspace?.id);
    const completedTasks = projectTasks.filter(task => task.status === 'done');
    const progress = projectTasks.length > 0 ? (completedTasks.length / projectTasks.length) * 100 : 0;
    
    return {
      taskCount: projectTasks.length,
      completedCount: completedTasks.length,
      progress,
      members: [...new Set([
        ...(projects.find(p => p.id === projectId)?.members || []),
        ...projectTasks.flatMap(task => task.assigneeIds || []).filter(Boolean)
      ])]
    };
  };

  // Separate projects by status
  const projectsByStatus = useMemo(() => {
    const todoProjects = filteredProjects.filter(p => getProjectStatus(p.id) === 'todo');
    const inProgressProjects = filteredProjects.filter(p => getProjectStatus(p.id) === 'in_progress');
    const doneProjects = filteredProjects.filter(p => getProjectStatus(p.id) === 'done');
    
    return {
      todo: todoProjects,
      inProgress: inProgressProjects,
      done: doneProjects
    };
  }, [filteredProjects, allTasks]); // Include allTasks for auto-update when tasks change

  // Render project card with status badge and progress bar
  const renderProjectCard = (project: any) => {
    const department = workspaceDepartments.find(d => d.id === project.departmentId);
    const stats = getProjectStats(project.id);
    const projectTasks = getProjectTasks(project.id);
    const projectMembers = getProjectMembers(project.id);
    const projectStatus = getProjectStatus(project.id);
    const statusBadge = getStatusBadge(projectStatus);
    const progress = getProjectProgress(project.id);
    
    return (
      <div key={project.id} className="stat-card relative group">
        {/* Status badge at top right */}
        <div className="absolute top-3 right-3 z-10">
          <Badge className={cn("text-xs font-medium", statusBadge.color)}>
            {statusBadge.icon} {statusBadge.text}
          </Badge>
        </div>
        
        {/* Menu "..." en haut à droite */}
        <div className="absolute top-3 right-16 z-10" onClick={e => e.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleEditProject(project); }}>
                <Edit className="h-4 w-4 mr-2" />
                Modifier
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleColorIconChange(project); }}>
                <Palette className="h-4 w-4 mr-2" />
                Changer couleur/icône
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleAddProjectTask(project); }}>
                <Plus className="h-4 w-4 mr-2" />
                Ajouter une tâche
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleAddProjectMember(project); }}>
                <UserPlus className="h-4 w-4 mr-2" />
                Ajouter un membre
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => handleToggleFavorite(project.id, e)}>
                {project.isFavorite ? (
                  <>
                    <StarOff className="h-4 w-4 mr-2" />
                    Retirer des favoris
                  </>
                ) : (
                  <>
                    <Star className="h-4 w-4 mr-2" />
                    Ajouter aux favoris
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={(e) => handleDeleteProject(project.id, e)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Contenu cliquable */}
        <button className="w-full text-left" onClick={() => handleProjectClick(project.id)}>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl text-2xl" style={{ background: project.color + '20' }}>
              {project.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-heading font-semibold text-foreground truncate">{project.name}</h3>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                {departments.find(d => d.id === project.departmentId) ? (
                  <DepartmentAvatar 
                    iconName={departments.find(d => d.id === project.departmentId)?.icon} 
                    color={departments.find(d => d.id === project.departmentId)?.color} 
                    size="sm" 
                    className="mr-2" 
                  />
                ) : (
                  <span className="text-base mr-2">📁</span>
                )}
                {departments.find(d => d.id === project.departmentId)?.name || <span className="italic">Aucun département</span>}
              </div>
              <p className="text-xs text-muted-foreground truncate">{project.description}</p>
            </div>
          </div>
        </button>

        <div className="grid grid-cols-3 gap-2 text-center">
          <button
            onClick={(e) => { 
              e.stopPropagation(); 
              setSelectedProject(project); 
              setMemberSearch(''); // Reset search
              setSelectedMemberToAdd(null); // Reset selection
              setNewMembersModalOpen(true); // Open new members modal
            }}
            className="rounded-lg bg-muted/50 p-2 hover:bg-muted transition-colors"
          >
            <Users className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
            <span className="text-sm font-semibold text-foreground">{projectMembers.length}</span>
            <p className="text-[10px] text-muted-foreground">Membres</p>
          </button>
          <button
            onClick={(e) => { 
              e.stopPropagation(); 
              setSelectedProject(project); 
              setTaskSearch(''); // Reset search
              setSelectedTaskToAdd(null); // Reset selection
              setTasksModalOpenNew(true); // Open new tasks modal
            }}
            className="rounded-lg bg-muted/50 p-2 hover:bg-muted transition-colors"
          >
            <CheckSquare className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
            <span className="text-sm font-semibold text-foreground">{projectTasks.length}</span>
            <p className="text-[10px] text-muted-foreground">Tâches</p>
          </button>
          <button
            onClick={(e) => { 
              e.stopPropagation(); 
              handleProgressionClick(project); 
            }}
            className="rounded-lg bg-muted/50 p-2 hover:bg-muted transition-colors"
          >
            <BarChart3 className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
            <span className="text-sm font-semibold text-foreground">{Math.round(progress)}%</span>
            <p className="text-[10px] text-muted-foreground">Progression</p>
          </button>
        </div>

        {/* Progress bar below stats row */}
        <div className="mt-3 space-y-1">
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">
              {stats.completedCount}/{stats.taskCount} tâches terminées
            </span>
            <span className="text-xs font-medium text-foreground">{progress}%</span>
          </div>
          <Progress 
            value={progress} 
            className="h-2"
            // Color based on status
            style={{
              '--progress-background': projectStatus === 'todo' ? '#3b82f6' : 
                                     projectStatus === 'in_progress' ? '#f97316' : 
                                     '#10b981'
            } as React.CSSProperties}
          />
        </div>
      </div>
    );
  };

  const handleStatCardClick = (filter: TaskStatus | 'total') => {
    setFilteredView(filter);
  };

  const handleTaskClick = (task: any) => {
    setSelectedTask(task);
  };

  const handleProjectClick = (projectId: string) => {
    navigate(`/projects/${projectId}`);
  };

  const handleEditProject = (project: any) => {
    console.log('DEBUG: handleEditProject called with project:', project);
    
    setSelectedProject(project);
    const formData = {
      name: project.name,
      description: project.description,
      color: project.color,
      emoji: project.emoji,
      departmentId: project.departmentId
    };
    
    console.log('DEBUG: Setting editFormData to:', formData);
    setEditFormData(formData);
    setEditModalOpen(true);
    
    console.log('DEBUG: Edit modal opened with editFormData:', formData);
  };

  const handleColorIconChange = (project: any) => {
    console.log('DEBUG: handleColorIconChange called with project:', project);
    
    setSelectedProject(project);
    const formData = {
      color: project.color || '#6366f1',
      emoji: project.emoji || '📁'
    };
    
    console.log('DEBUG: Setting colorIconFormData to:', formData);
    setColorIconFormData(formData);
    setColorIconModalOpen(true);
    
    console.log('DEBUG: Modal opened with colorIconFormData:', formData);
  };

  const handleAddProjectTask = (project: any) => {
    setSelectedProject(project);
    setTasksModalOpen(true);
  };

  const handleAddProjectMember = (project: any) => {
    setSelectedProject(project);
    setMembersModalOpen(true);
  };

  const handleToggleFavorite = (projectId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    toggleProjectFavorite(projectId);
    toast.success('Projet ajouté aux favoris');
  };

  const handleDeleteProject = (projectId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedProject(workspaceProjects.find(p => p.id === projectId));
    setDeleteModalOpen(true);
  };

  const confirmDeleteProject = () => {
    if (selectedProject) {
      deleteProject(selectedProject.id);
      setDeleteModalOpen(false);
      toast.success('Projet supprimé avec succès');
    }
  };

  const saveProjectEdit = () => {
    console.log('DEBUG: saveProjectEdit called');
    console.log('DEBUG: selectedProject:', selectedProject);
    console.log('DEBUG: editFormData:', editFormData);
    
    if (selectedProject && editFormData) {
      console.log('DEBUG: Updating project with ID:', selectedProject.id);
      console.log('DEBUG: New name:', editFormData.name);
      console.log('DEBUG: New description:', editFormData.description);
      console.log('DEBUG: New color:', editFormData.color);
      console.log('DEBUG: New emoji:', editFormData.emoji);
      console.log('DEBUG: New departmentId:', editFormData.departmentId);
      
      // Update project with all modified fields
      updateProject(selectedProject.id, {
        name: editFormData.name,
        description: editFormData.description,
        color: editFormData.color,
        emoji: editFormData.emoji,
        departmentId: editFormData.departmentId
      });
      
      console.log('DEBUG: Project updated successfully');
      
      // Close modal and show success notification
      setEditModalOpen(false);
      toast.success('Projet modifié avec succès');
      
      console.log('DEBUG: Modal closed and notification shown');
    } else {
      console.log('DEBUG: Missing selectedProject or editFormData');
    }
  };

  const saveColorIconChanges = () => {
    console.log('DEBUG: saveColorIconChanges called');
    console.log('DEBUG: selectedProject:', selectedProject);
    console.log('DEBUG: colorIconFormData:', colorIconFormData);
    
    if (selectedProject && colorIconFormData) {
      console.log('DEBUG: Updating project with ID:', selectedProject.id);
      console.log('DEBUG: New color:', colorIconFormData.color);
      console.log('DEBUG: New emoji:', colorIconFormData.emoji);
      
      // Update project with new color and emoji
      updateProject(selectedProject.id, {
        color: colorIconFormData.color,
        emoji: colorIconFormData.emoji
      });
      
      console.log('DEBUG: Project updated successfully');
      
      // Close modal and show success notification
      setColorIconModalOpen(false);
      toast.success('Icône et couleur modifiées avec succès');
      
      console.log('DEBUG: Modal closed and notification shown');
    } else {
      console.log('DEBUG: Missing selectedProject or colorIconFormData');
    }
  };

  const addMemberToProject = (user: any) => {
    if (!selectedProject) return;
    
    addTask({
      title: `Tâche d'intégration - ${user.name}`,
      description: 'Tâche créée automatiquement pour ajouter le membre au projet',
      status: 'todo' as TaskStatus,
      priority: 'normal' as TaskPriority,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      assigneeIds: [user.id],
      projectId: selectedProject.id,
      departmentId: selectedProject.departmentId,
      workspaceId: currentWorkspace?.id || '',
      tags: []
    });
    setSelectedMemberToAdd(null);
    setMemberSearch('');
  };

  const handleProgressionClick = (project: any) => {
    setSelectedProjectForModal(project);
    setProgressionModalOpen(true);
  };

  const handleAddExistingTask = () => {
    if (!selectedTaskToAdd || !selectedProject) return;
    
    // Update the task to assign it to this project
    updateTask(selectedTaskToAdd.id, {
      projectId: selectedProject.id,
      departmentId: selectedProject.departmentId
    });
    
    // Reset selection and search
    setSelectedTaskToAdd(null);
    setTaskSearch('');
    
    // Show success notification
    toast.success('Tâche ajoutée avec succès');
  };

  const handleCreateNewTask = () => {
    setSelectedProject(selectedProject);
    setNewTasksModalOpen(true);
  };

  const handleAddExistingMember = () => {
    if (!selectedMemberToAdd || !selectedProject) return;
    addMemberToProject(selectedMemberToAdd);
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'super_admin': return 'bg-red-100 text-red-800 border-red-200';
      case 'editor': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'commenter': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleRemoveMember = (member: any) => {
    setMemberToRemove(member);
    setRemoveMemberModalOpen(true);
  };

  const confirmRemoveMember = () => {
    if (!memberToRemove || !selectedProject) return;
    
    // Remove member from all tasks in this project
    const projectTasks = getProjectTasks(selectedProject.id);
    projectTasks.forEach(task => {
      const updatedAssigneeIds = (task.assigneeIds || []).filter(id => id !== memberToRemove.id);
      updateTask(task.id, { assigneeIds: updatedAssigneeIds });
    });
    
    setRemoveMemberModalOpen(false);
    setMemberToRemove(null);
    toast.success('Membre retiré avec succès');
  };

  const handleRemoveProjectMember = (projectId: string, memberId: string) => {
    // Set the member to remove and open confirmation modal
    const member = users.find(u => u.id === memberId);
    if (member) {
      setMemberToRemove(member);
      setRemoveMemberModalOpen(true);
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (memberDropdownRef.current && !memberDropdownRef.current.contains(event.target as Node)) {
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Projets</h1>
          <p className="text-sm text-muted-foreground mt-1">Gérez tous vos projets</p>
        </div>
        <Button onClick={() => setProjectModalOpen(true)} variant="outline" className="border-purple-500 text-purple-600 hover:bg-purple-50 hover:border-purple-600">
          <Plus className="h-4 w-4 mr-2" />
          Ajouter un projet
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un projet..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <CustomDropdown
          value={selectedDepartment}
          onValueChange={setSelectedDepartment}
          placeholder="Filtrer par département"
          options={[
            { id: 'all', name: 'Tous les départements' },
            ...workspaceDepartments.map(dept => ({
              id: dept.id,
              name: dept.name,
              icon: (
                <div className="flex items-center gap-2">
                  <DepartmentAvatar 
                    iconName={dept?.icon} 
                    color={dept?.color} 
                    size="sm" 
                    className="mr-2" 
                  />
                  <span>{dept.name}</span>
                </div>
              )
            }))
          ]}
          className="w-full sm:w-48"
        />
      </div>

      {/* Filtered Tasks View */}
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
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredTasks.length > 0 ? (
              filteredTasks.map(task => {
                const assignee = users.find(u => u.id === (task.assigneeIds?.[0] || ''));
                const project = workspaceProjects.find(p => p.id === task.projectId);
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
                        {project && (
                          <div className="flex items-center gap-1">
                            <span className="text-lg">{project.emoji}</span>
                            <span>{project.name}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p>Aucune tâche trouvée</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Projects Status Sections */}
      <div className="space-y-6">
        {/* Section 1 - À faire */}
        <div className="rounded-xl border border-border bg-card p-6">
          <button
            onClick={() => setTodoSectionOpen(!todoSectionOpen)}
            className="w-full flex items-center justify-between text-left mb-4"
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">🔵</span>
              <h3 className="font-heading text-lg font-semibold text-foreground">À faire</h3>
              <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                {projectsByStatus.todo.length}
              </Badge>
            </div>
            <ChevronDown className={cn(
              "h-5 w-5 text-muted-foreground transition-transform",
              todoSectionOpen ? "rotate-180" : ""
            )} />
          </button>
          
          {todoSectionOpen && (
            <div className="space-y-4">
              {projectsByStatus.todo.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {projectsByStatus.todo.map(renderProjectCard)}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>Aucun projet dans cette catégorie</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Section 2 - En cours */}
        <div className="rounded-xl border border-border bg-card p-6">
          <button
            onClick={() => setInProgressSectionOpen(!inProgressSectionOpen)}
            className="w-full flex items-center justify-between text-left mb-4"
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">🟠</span>
              <h3 className="font-heading text-lg font-semibold text-foreground">En cours</h3>
              <Badge className="bg-orange-100 text-orange-700 border-orange-200">
                {projectsByStatus.inProgress.length}
              </Badge>
            </div>
            <ChevronDown className={cn(
              "h-5 w-5 text-muted-foreground transition-transform",
              inProgressSectionOpen ? "rotate-180" : ""
            )} />
          </button>
          
          {inProgressSectionOpen && (
            <div className="space-y-4">
              {projectsByStatus.inProgress.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {projectsByStatus.inProgress.map(renderProjectCard)}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>Aucun projet dans cette catégorie</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Section 3 - Terminé */}
        <div className="rounded-xl border border-border bg-card p-6">
          <button
            onClick={() => setDoneSectionOpen(!doneSectionOpen)}
            className="w-full flex items-center justify-between text-left mb-4"
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">🟢</span>
              <h3 className="font-heading text-lg font-semibold text-foreground">Terminé</h3>
              <Badge className="bg-green-100 text-green-700 border-green-200">
                {projectsByStatus.done.length}
              </Badge>
            </div>
            <ChevronDown className={cn(
              "h-5 w-5 text-muted-foreground transition-transform",
              doneSectionOpen ? "rotate-180" : ""
            )} />
          </button>
          
          {doneSectionOpen && (
            <div className="space-y-4">
              {projectsByStatus.done.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {projectsByStatus.done.map(renderProjectCard)}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>Aucun projet dans cette catégorie</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Empty state */}
      {filteredProjects.length === 0 && (
        <div className="text-center py-12">
          <Folder className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-heading text-lg font-semibold text-foreground mb-2">
            {searchQuery || selectedDepartment !== 'all' ? 'Aucun projet trouvé' : 'Aucun projet'}
          </h3>
          <p className="text-sm text-muted-foreground mb-6">
            {searchQuery || selectedDepartment !== 'all' 
              ? 'Essayez de modifier vos filtres de recherche'
              : 'Commencez par créer votre premier projet'
            }
          </p>
          {!searchQuery && selectedDepartment === 'all' && (
            <Button onClick={() => setProjectModalOpen(true)} variant="outline" className="border-purple-500 text-purple-600 hover:bg-purple-50 hover:border-purple-600">
              <Plus className="h-4 w-4 mr-2" />
              Ajouter un projet
            </Button>
          )}
        </div>
      )}

      {/* Project Modal */}
      <ProjectModal 
        open={projectModalOpen} 
        onOpenChange={setProjectModalOpen} 
      />

      {/* Task Detail Modal */}
      {selectedTask && (
        <TaskDetailModal
          open={!!selectedTask}
          onOpenChange={(open) => !open && setSelectedTask(null)}
          task={selectedTask}
        />
      )}

      {/* Edit Project Modal */}
      <Dialog open={editModalOpen} onOpenChange={(open) => !open && setEditModalOpen(false)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Modifier le projet</DialogTitle>
          </DialogHeader>
          {selectedProject && (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Nom du projet</label>
                <Input
                  value={editFormData.name || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  placeholder="Nom du projet"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Description</label>
                <Input
                  value={editFormData.description || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                  placeholder="Description du projet"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Département</label>
                <CustomDropdown
                  value={editFormData.departmentId || ''}
                  onValueChange={(value) => setEditFormData({ ...editFormData, departmentId: value })}
                  placeholder="Sélectionner un département"
                  options={workspaceDepartments.map(dept => ({
                    id: dept.id,
                    name: dept.name,
                    icon: (
                      <div className="flex items-center gap-2">
                        <DepartmentAvatar 
                          iconName={dept?.icon} 
                          color={dept?.color} 
                          size="sm" 
                          className="mr-2" 
                        />
                        <span>{dept.name}</span>
                      </div>
                    )
                  }))}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setEditModalOpen(false)}>
                  Annuler
                </Button>
                <Button onClick={saveProjectEdit} className="bg-purple-600 hover:bg-purple-700">
                  Enregistrer
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Tasks Modal */}
      <Dialog open={tasksModalOpen} onOpenChange={(open) => !open && setTasksModalOpen(false)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Tâches du projet</span>
              <Button onClick={() => setTasksModalOpen(false)} variant="outline" size="sm">
                Fermer
              </Button>
            </DialogTitle>
          </DialogHeader>
          {selectedProject && (
            <div className="space-y-6">
              <div className="flex justify-end">
                <Button onClick={() => {}} className="bg-purple-600 hover:bg-purple-700">
                  + Ajouter une tâche
                </Button>
              </div>
              <div className="space-y-3 max-h-96 overflow-y-auto">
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
          )}
        </DialogContent>
      </Dialog>

      {/* Members Modal */}
      <Dialog open={membersModalOpen} onOpenChange={(open) => !open && setMembersModalOpen(false)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Membres du projet</span>
            </DialogTitle>
          </DialogHeader>
          {selectedProject && (() => {
            const project = projects.find(p => p.id === selectedProject.id);
            if (!project) return null;
            
            const projectMembers = getProjectMembers(project.id);
            
            return (
              <div className="space-y-6">
                {/* Members Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {projectMembers.map(user => (
                    <div key={user.id} className="bg-card border rounded-lg p-4 hover:shadow-md transition-shadow relative group">
                      <button
                        onClick={() => handleRemoveProjectMember(project.id, user.id)}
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
                          <Badge variant="outline" className="text-xs">{user.role}</Badge>
                        </div>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Mail className="h-4 w-4" />
                          <span>{user.email}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Briefcase className="h-4 w-4" />
                          <span>{project.name}</span>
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
                    {users.filter(u => !projectMembers.find(m => m.id === u.id) && u.name.toLowerCase().includes(memberSearch.toLowerCase())).map(u => (
                      <button
                        key={u.id}
                        onClick={() => setSelectedMemberToAdd(u)}
                        className={cn(
                          'w-full flex items-center gap-3 p-2 rounded-md text-left text-sm transition-colors',
                          selectedMemberToAdd?.id === u.id ? 'bg-primary/10 text-primary border border-primary/30' : 'hover:bg-muted/50'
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
                    {users.filter(u => !projectMembers.find(m => m.id === u.id)).length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-3">Tous les membres sont déjà dans ce projet</p>
                    )}
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => { setMembersModalOpen(false); setSelectedMemberToAdd(null); setMemberSearch(''); }}>Fermer</Button>
                  <Button
                    onClick={() => {
                      if (!selectedMemberToAdd) return;
                      addMemberToProject(selectedMemberToAdd);
                      setSelectedMemberToAdd(null);
                      setMemberSearch('');
                    }}
                    disabled={!selectedMemberToAdd}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    <UserPlus className="h-4 w-4 mr-1" />Ajouter
                  </Button>
                </DialogFooter>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={deleteModalOpen} onOpenChange={(open) => !open && setDeleteModalOpen(false)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Êtes-vous sûr de vouloir supprimer ce projet ?
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDeleteModalOpen(false)}>
                Annuler
              </Button>
              <Button onClick={confirmDeleteProject} className="bg-red-600 hover:bg-red-700">
                Confirmer
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* New Members Modal - Exact same style as Department Members Modal */}
      <Dialog open={newMembersModalOpen} onOpenChange={(open) => !open && setNewMembersModalOpen(false)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedProject && `Membres de ${selectedProject.name}`}
            </DialogTitle>
          </DialogHeader>
          
          {selectedProject && (
            <div className="space-y-6">
              {/* Members Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {getProjectMembers(selectedProject.id).map(user => (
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
                        <span>{user.department || 'Non assigné'}</span>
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
                  {users
                    .filter(u => 
                      !getProjectMembers(selectedProject.id).find(m => m.id === u.id) && 
                      u.name.toLowerCase().includes(memberSearch.toLowerCase())
                    )
                    .map(u => (
                      <button
                        key={u.id}
                        onClick={() => setSelectedMemberToAdd(u)}
                        className={cn(
                          'w-full flex items-center gap-3 p-2 rounded-md text-left text-sm transition-colors',
                          selectedMemberToAdd?.id === u.id ? 'bg-primary/10 text-primary border border-primary/30' : 'hover:bg-muted/50'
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
                  {users.filter(u => !getProjectMembers(selectedProject.id).find(m => m.id === u.id)).length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-3">Tous les membres sont déjà dans ce projet</p>
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button 
                  variant="outline" 
                  onClick={() => { 
                    setNewMembersModalOpen(false); 
                    setSelectedMemberToAdd(null); 
                    setMemberSearch(''); 
                  }}
                >
                  Fermer
                </Button>
                <Button
                  onClick={handleAddExistingMember}
                  disabled={!selectedMemberToAdd}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <UserPlus className="h-4 w-4 mr-1" />
                  Ajouter
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* New Tasks Modal - Exact same style as Department Members Modal */}
      <Dialog open={tasksModalOpenNew} onOpenChange={(open) => !open && setTasksModalOpenNew(false)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedProject && `Tâches de ${selectedProject.name}`}
            </DialogTitle>
          </DialogHeader>
          
          {selectedProject && (
            <div className="space-y-6">
              {/* Tasks Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {getProjectTasks(selectedProject.id).map(task => {
                  const assignee = users.find(u => u.id === (task.assigneeIds?.[0] || ''));
                  const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'done';
                  
                  return (
                    <div 
                      key={task.id} 
                      className="bg-card border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                      onClick={() => handleTaskClick(task)}
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge 
                              variant={task.priority === 'urgent' ? 'destructive' : task.priority === 'high' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {priorityLabels[task.priority]}
                            </Badge>
                            <Badge 
                              variant="outline" 
                              className={cn(
                                'text-xs border-purple-600 text-purple-600',
                                task.status === 'todo' && 'border-indigo-600 text-indigo-600',
                                task.status === 'in_progress' && 'border-orange-600 text-orange-600',
                                task.status === 'in_review' && 'border-purple-600 text-purple-600',
                                task.status === 'overdue' && 'border-red-600 text-red-600',
                                task.status === 'done' && 'border-green-600 text-green-600'
                              )}
                            >
                              {statusLabels[task.status]}
                            </Badge>
                          </div>
                          <h4 className="font-semibold text-foreground truncate">{task.title}</h4>
                        </div>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div className={cn(
                          'flex items-center gap-2',
                          isOverdue ? 'text-red-600 font-medium' : 'text-muted-foreground'
                        )}>
                          <Calendar className="h-4 w-4" />
                          <span>{new Date(task.dueDate).toLocaleDateString('fr-FR')}</span>
                        </div>
                        {assignee && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Avatar className="h-6 w-6">
                              <AvatarImage src={assignee.avatar} />
                              <AvatarFallback className="text-xs">{getInitials(assignee.name)}</AvatarFallback>
                            </Avatar>
                            <span className="text-xs">{assignee.name}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="border-t pt-4 space-y-3">
                <Label className="text-sm font-medium">Ajouter une tâche</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    value={taskSearch}
                    onChange={e => setTaskSearch(e.target.value)}
                    placeholder="Rechercher une tâche existante..."
                    className="w-full pl-9 pr-3 py-2 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="space-y-1 max-h-40 overflow-y-auto border rounded-lg p-1">
                  {allTasks
                    .filter(task => 
                      !task.projectId && 
                      task.title.toLowerCase().includes(taskSearch.toLowerCase())
                    )
                    .map(task => (
                      <button
                        key={task.id}
                        onClick={() => setSelectedTaskToAdd(task)}
                        className={cn(
                          'w-full flex items-center gap-3 p-2 rounded-md text-left text-sm transition-colors',
                          selectedTaskToAdd?.id === task.id ? 'bg-primary/10 text-primary border border-primary/30' : 'hover:bg-muted/50'
                        )}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge 
                              variant={task.priority === 'urgent' ? 'destructive' : task.priority === 'high' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {priorityLabels[task.priority]}
                            </Badge>
                            <Badge 
                              variant="outline" 
                              className="text-xs"
                            >
                              {statusLabels[task.status]}
                            </Badge>
                          </div>
                          <p className="font-medium truncate">{task.title}</p>
                        </div>
                      </button>
                    ))}
                  {allTasks.filter(task => !task.projectId).length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-3">Aucune tâche disponible</p>
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button 
                  variant="outline" 
                  onClick={() => { 
                    setTasksModalOpenNew(false); 
                    setSelectedTaskToAdd(null); 
                    setTaskSearch(''); 
                  }}
                >
                  Fermer
                </Button>
                <Button
                  onClick={handleAddExistingTask}
                  disabled={!selectedTaskToAdd}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  <UserPlus className="h-4 w-4 mr-1" />
                  Ajouter
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Progression Modal */}
      <Dialog open={progressionModalOpen} onOpenChange={(open) => !open && setProgressionModalOpen(false)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Progression de {selectedProjectForModal?.name}</DialogTitle>
          </DialogHeader>
          {selectedProjectForModal && (
            <div className="space-y-8">
              {/* Top Section - Circular Progress */}
              <div className="flex flex-col items-center">
                <div className="relative w-32 h-32">
                  <div className="absolute inset-0 rounded-full border-8 border-muted"></div>
                  <div 
                    className="absolute inset-0 rounded-full border-8 border-purple-600 border-t-transparent border-r-transparent transform -rotate-90"
                    style={{ 
                      borderRightColor: 'transparent',
                      borderTopColor: 'transparent',
                      transform: 'rotate(-90deg)',
                      borderImage: 'none',
                      clipPath: `polygon(50% 50%, 50% 0%, ${50 + 50 * Math.cos(2 * Math.PI * (Math.round(getProjectTasks(selectedProjectForModal.id).filter(t => t.status === 'done').length / getProjectTasks(selectedProjectForModal.id).length) / 100 - 90))}% ${50 + 50 * Math.sin(2 * Math.PI * (Math.round(getProjectTasks(selectedProjectForModal.id).filter(t => t.status === 'done').length / getProjectTasks(selectedProjectForModal.id).length) / 100 - 90))}%, 50% 50%)`
                    }}
                  ></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-foreground">
                        {Math.round(getProjectTasks(selectedProjectForModal.id).filter(t => t.status === 'done').length / getProjectTasks(selectedProjectForModal.id).length * 100)}%
                      </div>
                      <div className="text-sm text-muted-foreground">Tâches terminées</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Breakdown Section */}
              <div className="space-y-4">
                <h3 className="font-semibold text-foreground">Répartition par statut</h3>
                <div className="space-y-3">
                  {[
                    { key: 'todo', label: 'À faire', color: 'bg-indigo-500' },
                    { key: 'in_progress', label: 'En cours', color: 'bg-orange-500' },
                    { key: 'in_review', label: 'En révision', color: 'bg-purple-500' },
                    { key: 'overdue', label: 'En retard', color: 'bg-red-500' },
                    { key: 'done', label: 'Terminé', color: 'bg-green-500' }
                  ].map(status => {
                    const count = getProjectTasks(selectedProjectForModal.id).filter(t => t.status === status.key).length;
                    const total = getProjectTasks(selectedProjectForModal.id).length;
                    const percentage = total > 0 ? (count / total) * 100 : 0;
                    
                    return (
                      <div key={status.key} className="flex items-center gap-4">
                        <div className="w-24 text-sm font-medium text-foreground">{status.label}</div>
                        <Badge variant="outline" className="min-w-12 justify-center">{count}</Badge>
                        <div className="flex-1 bg-muted rounded-full h-2">
                          <div 
                            className={`h-full rounded-full ${status.color}`}
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                        <div className="text-sm text-muted-foreground w-12 text-right">{Math.round(percentage)}%</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Donut Chart Section */}
              <div className="space-y-4">
                <h3 className="font-semibold text-foreground">Répartition visuelle</h3>
                <div className="flex items-center gap-8">
                  <div className="relative w-48 h-48">
                    <div className="absolute inset-0 rounded-full border-8 border-muted"></div>
                    {[
                      { key: 'todo', color: 'bg-indigo-500' },
                      { key: 'in_progress', color: 'bg-orange-500' },
                      { key: 'in_review', color: 'bg-purple-500' },
                      { key: 'overdue', color: 'bg-red-500' },
                      { key: 'done', color: 'bg-green-500' }
                    ].map((status, index) => {
                      const count = getProjectTasks(selectedProjectForModal.id).filter(t => t.status === status.key).length;
                      const total = getProjectTasks(selectedProjectForModal.id).length;
                      const percentage = total > 0 ? (count / total) * 100 : 0;
                      
                      return (
                        <div
                          key={status.key}
                          className={`absolute inset-0 rounded-full ${status.color}`}
                          style={{
                            clipPath: `polygon(50% 50%, 50% 0%, ${50 + 50 * Math.cos(2 * Math.PI * (percentage / 100 - 90))}% ${50 + 50 * Math.sin(2 * Math.PI * (percentage / 100 - 90))}%, 50% 50%)`,
                            transform: `rotate(${index * 72}deg)`
                          }}
                        ></div>
                      );
                    })}
                  </div>
                  <div className="space-y-2">
                    {[
                      { key: 'todo', label: 'À faire', color: 'bg-indigo-500' },
                      { key: 'in_progress', label: 'En cours', color: 'bg-orange-500' },
                      { key: 'in_review', label: 'En révision', color: 'bg-purple-500' },
                      { key: 'overdue', label: 'En retard', color: 'bg-red-500' },
                      { key: 'done', label: 'Terminé', color: 'bg-green-500' }
                    ].map(status => {
                      const count = getProjectTasks(selectedProjectForModal.id).filter(t => t.status === status.key).length;
                      const total = getProjectTasks(selectedProjectForModal.id).length;
                      const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
                      
                      return (
                        <div key={status.key} className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${status.color}`}></div>
                          <span className="text-sm text-foreground">{status.label}</span>
                          <Badge variant="outline" className="min-w-8 justify-center text-xs">{count}</Badge>
                          <span className="text-sm text-muted-foreground">{percentage}%</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-4 border-t">
                <div className="text-sm text-muted-foreground">
                  Total: {getProjectTasks(selectedProjectForModal.id).length} tâches
                </div>
                <Button variant="outline" onClick={() => setProgressionModalOpen(false)}>
                  Fermer
                </Button>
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

      {/* Color/Icon Change Modal */}
      <Dialog open={colorIconModalOpen} onOpenChange={(open) => !open && setColorIconModalOpen(false)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Changer l'icône et la couleur</DialogTitle>
          </DialogHeader>
          {selectedProject && (
            <div className="space-y-6">
              {/* Icon Picker */}
              <div>
                <label className="text-sm font-medium mb-3 block">Choisir une icône</label>
                <div className="grid grid-cols-8 gap-2 max-h-48 overflow-y-auto p-2 border rounded-lg">
                  {['📁', '🌐', '💼', '🎯', '🚀', '⭐', '📊', '📈', '🔧', '🎨', '📱', '💻', '🌍', '🏢', '🏠', '🏗️', '📋', '📝', '🗂️', '📎', '🔍', '💡', '🔥', '⚡', '🌟', '✨', '🎪', '🎭', '🎪', '🎯', '🏆', '🎁', '🎀', '🌈', '🌺', '🌸', '🌼', '🌻', '🌷', '🌹', '🌲', '🌳', '🌴', '🌵', '🌾', '🌽', '🍎', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍒', '🍑', '🥝', '🍅', '🥥', '🥑', '🍆', '🥔', '🥕', '🌽', '🥒', '🥬', '🥦', '🧄', '🧅', '🍄', '🥜', '🌰', '🍞', '🥐', '🥖', '🥨', '🧀', '🥚', '🍳', '🧈', '🥞', '🧇', '🥓', '🥩', '🍗', '🍖', '🦴', '🌭', '🍔', '🍟', '🍕', '🫓', '🥪', '🥙', '🧆', '🌮', '🌯', '🫔', '🥗', '🥘', '🫕', '🍝', '🍜', '🍲', '🍛', '🍣', '🍱', '🥟', '🦪', '🍤', '🍙', '🍚', '🍘', '🍥', '🥠', '🥮', '🍢', '🍡', '🍧', '🍨', '🍦', '🥧', '🧁', '🍰', '🎂', '🍮', '🍭', '🍬', '🍫', '🍿', '🍩', '🍪', '🌰', '🥜', '🍯', '🥛', '🍼', '☕', '🫖', '🍵', '🍶', '🍾', '🍷', '🍸', '🍹', '🍺', '🍻', '🥂', '🥃', '🥤', '🧃', '🧉', '🧊', '🥢', '🍽️', '🍴', '🥄', '🔪', '🫙', '🏺'].map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setColorIconFormData({ ...colorIconFormData, emoji })}
                      className={cn(
                        "w-8 h-8 text-lg rounded hover:bg-muted transition-colors",
                        colorIconFormData.emoji === emoji && "bg-purple-100 border-2 border-purple-600"
                      )}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Picker */}
              <div>
                <label className="text-sm font-medium mb-3 block">Choisir une couleur</label>
                <div className="grid grid-cols-8 gap-2">
                  {[
                    '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e', '#10b981', '#14b8a6',
                    '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899',
                    '#f43f5e', '#64748b', '#475569', '#334155', '#1e293b', '#0f172a', '#ffffff', '#f8fafc',
                    '#f1f5f9', '#e2e8f0', '#cbd5e1', '#94a3b8', '#64748b', '#475569', '#334155', '#1e293b'
                  ].map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setColorIconFormData({ ...colorIconFormData, color })}
                      className={cn(
                        "w-8 h-8 rounded border-2 hover:scale-110 transition-transform",
                        colorIconFormData.color === color && "border-purple-600"
                      )}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              {/* Preview */}
              <div>
                <label className="text-sm font-medium mb-3 block">Aperçu</label>
                <div className="flex items-center gap-3 p-4 border rounded-lg">
                  <div 
                    className="flex h-12 w-12 items-center justify-center rounded-xl text-2xl"
                    style={{ backgroundColor: colorIconFormData.color + '20' }}
                  >
                    {colorIconFormData.emoji}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">{selectedProject.name}</h3>
                    <p className="text-sm text-muted-foreground">{selectedProject.description}</p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setColorIconModalOpen(false)}>
                  Annuler
                </Button>
                <Button onClick={saveColorIconChanges} className="bg-purple-600 hover:bg-purple-700">
                  Appliquer
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
