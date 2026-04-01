import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CustomDropdown, CustomMultiDropdown } from '@/components/ui/custom-dropdown';
import { DepartmentAvatar } from '@/components/DepartmentAvatar';
import { 
  Star, Share2, Maximize2, Minimize2, X, CalendarIcon,
  Paperclip, Send, Plus, Trash2, Save, Download, Eye, Crown, Eye as EyeIcon, MessageSquare, ChevronDown
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useApp } from '@/contexts/AppContext';
import { Task, TaskStatus, TaskPriority, Comment, Attachment, TaskAssignee } from '@/data/mockData';
import { getInitials, statusLabels, priorityLabels } from '@/data/mockData';

interface TaskDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task | null;
}

interface CustomField {
  id: string;
  name: string;
  type: 'text' | 'number' | 'date' | 'liste';
  value: string | number | Date;
}

interface Activity {
  id: string;
  userId: string;
  userName: string;
  action: string;
  timestamp: Date;
}

export default function TaskDetailModal({ open, onOpenChange, task: initialTask }: TaskDetailModalProps) {
  // Guard clause
  if (!initialTask) return null;

  const [isDepartmentDropdownOpen, setIsDepartmentDropdownOpen] = useState(false);

  const { 
    updateTask, deleteTask, users, projects, departments, tags, 
    currentWorkspace, currentUser, tasks 
  } = useApp();

  // Local state
  const [task, setTask] = useState<Task>(initialTask);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [memberRoles, setMemberRoles] = useState<Record<string, string>>({});
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');

  // Modal states
  const [showShareModal, setShowShareModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showInboxModal, setShowInboxModal] = useState(false);
  const [showDeleteTaskModal, setShowDeleteTaskModal] = useState(false);
  const [showDeleteFileModal, setShowDeleteFileModal] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<Attachment | null>(null);
  const [showCustomFieldModal, setShowCustomFieldModal] = useState(false);
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldType, setNewFieldType] = useState<'text' | 'number' | 'date' | 'liste'>('text');
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [fileToPreview, setFileToPreview] = useState<Attachment | null>(null);

  // Date picker states
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);
  const [launchDateOpen, setLaunchDateOpen] = useState(false);

  // Email modal state
  const [emailTo, setEmailTo] = useState('');

  // Inbox modal state
  const [inboxMemberId, setInboxMemberId] = useState('');

  // Refs
  const titleInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync with AppContext
  useEffect(() => {
    const updatedTask = tasks?.find(t => t.id === initialTask.id);
    if (updatedTask) {
      setTask(updatedTask);
    }
  }, [tasks, initialTask.id]);

  // Initialize member roles from task.assignees
  useEffect(() => {
    const roles: Record<string, string> = {};
    task.assignees?.forEach(assignee => {
      roles[assignee.memberId] = assignee.role || 'reader';
    });
    setMemberRoles(roles);
  }, [task.assignees]);

  // Load saved data
  useEffect(() => {
    try {
      const savedCustomFields = localStorage.getItem(`task_${task.id}_customFields`);
      const savedActivities = localStorage.getItem(`task_${task.id}_activities`);
      const savedComments = localStorage.getItem(`task_${task.id}_comments`);
      
      if (savedCustomFields) setCustomFields(JSON.parse(savedCustomFields));
      if (savedActivities) {
        setActivities(JSON.parse(savedActivities).map((a: any) => ({ 
          ...a, 
          timestamp: new Date(a.timestamp) 
        })));
      }
      if (savedComments) {
        setComments(JSON.parse(savedComments).map((c: any) => ({ 
          ...c, 
          timestamp: new Date(c.timestamp) 
        })));
      }
    } catch (error) {
      console.error('Error loading saved data:', error);
    }
  }, [task.id]);

  // Save to both AppContext and localStorage
  const saveTask = async (changes: Partial<Task>) => {
    const updatedTask = { ...task, ...changes };
    setTask(updatedTask);
    await updateTask(task.id, updatedTask);
    
    // Save to localStorage
    const allTasks = tasks?.map(t => t.id === task.id ? updatedTask : t) || [];
    localStorage.setItem('tasks', JSON.stringify(allTasks));

    // Add activity
    const activity: Activity = {
      id: Date.now().toString(),
      userId: currentUser?.id || '',
      userName: currentUser?.name || 'Utilisateur',
      action: 'a modifié la tâche',
      timestamp: new Date()
    };
    const newActivities = [activity, ...activities];
    setActivities(newActivities);
    localStorage.setItem(`task_${task.id}_activities`, JSON.stringify(newActivities));
  };

  // Save custom fields
  const saveCustomFields = (fields: CustomField[]) => {
    setCustomFields(fields);
    localStorage.setItem(`task_${task.id}_customFields`, JSON.stringify(fields));
  };

  // Save comments
  const saveComments = (commentList: Comment[]) => {
    setComments(commentList);
    localStorage.setItem(`task_${task.id}_comments`, JSON.stringify(commentList));
  };

  // Title handlers
  const handleTitleClick = () => {
    setIsEditingTitle(true);
    setTimeout(() => titleInputRef.current?.focus(), 0);
  };

  const handleTitleSave = () => {
    saveTask({ title: task.title });
    setIsEditingTitle(false);
  };

  // Status/Priority handlers
  const handleStatusChange = (status: TaskStatus) => {
    saveTask({ status });
  };

  const handlePriorityChange = (priority: TaskPriority) => {
    saveTask({ priority });
  };

  // Date handlers
  const handleStartDateSelect = (date: Date | undefined) => {
    if (date) {
      saveTask({ startDate: format(date, 'yyyy-MM-dd') });
    }
    setStartDateOpen(false);
  };

  const handleEndDateSelect = (date: Date | undefined) => {
    if (date) {
      saveTask({ dueDate: format(date, 'yyyy-MM-dd') });
    }
    setEndDateOpen(false);
  };

  const handleLaunchDateSelect = (date: Date | undefined) => {
    if (date) {
      saveTask({ launchDate: format(date, 'yyyy-MM-dd') });
    }
    setLaunchDateOpen(false);
  };

  // Department/Project handlers
  const handleDepartmentChange = (departmentId: string) => {
    saveTask({ departmentId, projectId: undefined });
  };

  const handleProjectChange = (projectId: string) => {
    saveTask({ projectId });
  };

  // Assignee handlers
  const handleRoleChange = (memberId: string, role: string) => {
    const newRoles = { ...memberRoles, [memberId]: role };
    setMemberRoles(newRoles);
    
    const updatedAssignees = task.assignees?.map(a => 
      a.memberId === memberId ? { ...a, role } : a
    ) || [];
    
    saveTask({ assignees: updatedAssignees });
  };

  const handleRemoveAssignee = (memberId: string) => {
    const newRoles = { ...memberRoles };
    delete newRoles[memberId];
    setMemberRoles(newRoles);
    
    const updatedAssigneeIds = (task.assigneeIds || []).filter(id => id !== memberId);
    const updatedAssignees = (task.assignees || []).filter(a => a.memberId !== memberId);
    
    saveTask({ assigneeIds: updatedAssigneeIds, assignees: updatedAssignees });
  };

  const handleAddAssignees = (memberIds: string[]) => {
    const newAssigneeIds = [...(task.assigneeIds || []), ...memberIds];
    const newAssignees = memberIds.map(memberId => {
      const user = users?.find(u => u.id === memberId);
      return {
        memberId,
        memberName: user?.name || '',
        memberAvatar: user?.avatar || '',
        role: 'reader'
      };
    });
    
    const updatedAssignees = [...(task.assignees || []), ...newAssignees];
    
    // Update roles
    const newRoles = { ...memberRoles };
    memberIds.forEach(id => {
      newRoles[id] = 'reader';
    });
    setMemberRoles(newRoles);
    
    saveTask({ assigneeIds: newAssigneeIds, assignees: updatedAssignees });
  };

  // Tag handlers
  const handleAddTag = (tagId: string) => {
    const currentTags = task.tags || [];
    if (!currentTags.includes(tagId)) {
      saveTask({ tags: [...currentTags, tagId] });
    }
  };

  const handleRemoveTag = (tagId: string) => {
    const currentTags = task.tags || [];
    saveTask({ tags: currentTags.filter(id => id !== tagId) });
  };

  // Custom field handlers
  const handleAddCustomField = () => {
    if (!newFieldName.trim()) return;
    
    const newField: CustomField = {
      id: Date.now().toString(),
      name: newFieldName,
      type: newFieldType,
      value: newFieldType === 'number' ? 0 : ''
    };
    
    saveCustomFields([...customFields, newField]);
    setNewFieldName('');
    setNewFieldType('text');
    setShowCustomFieldModal(false);
  };

  const handleRemoveCustomField = (fieldId: string) => {
    saveCustomFields(customFields.filter(f => f.id !== fieldId));
  };

  const handleCustomFieldChange = (fieldId: string, value: any) => {
    saveCustomFields(customFields.map(f => 
      f.id === fieldId ? { ...f, value } : f
    ));
  };

  // File handlers
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        const attachment: Attachment = {
          id: Date.now().toString() + Math.random(),
          name: file.name,
          type: file.type,
          size: file.size,
          url: reader.result as string
        };
        
        const updatedAttachments = [...(task.attachments || []), attachment];
        saveTask({ attachments: updatedAttachments });
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDownloadFile = (attachment: Attachment) => {
    const link = document.createElement('a');
    link.href = attachment.url;
    link.download = attachment.name;
    link.click();
  };

  const handleDeleteFile = () => {
    if (!fileToDelete) return;
    
    const updatedAttachments = (task.attachments || []).filter(a => a.id !== fileToDelete.id);
    saveTask({ attachments: updatedAttachments });
    setShowDeleteFileModal(false);
    setFileToDelete(null);
  };

  // Comment handlers
  const handleAddComment = () => {
    if (!newComment.trim() || !currentUser) return;
    
    const comment: Comment = {
      id: Date.now().toString(),
      userId: currentUser.id,
      userName: currentUser.name,
      content: newComment,
      timestamp: new Date()
    };
    
    saveComments([comment, ...comments]);
    setNewComment('');
    
    // Add activity
    const activity: Activity = {
      id: Date.now().toString(),
      userId: currentUser.id,
      userName: currentUser.name,
      action: 'a ajouté un commentaire',
      timestamp: new Date()
    };
    setActivities([activity, ...activities]);
  };

  const handleDeleteComment = (commentId: string) => {
    saveComments(comments.filter(c => c.id !== commentId));
  };

  // Modal handlers
  const handleToggleFavorite = () => {
    saveTask({ isFavorite: !task.isFavorite });
    toast.success(task.isFavorite ? 'Tâche retirée des favoris' : 'Tâche ajoutée aux favoris ✓');
  };

  const handleCopyLink = () => {
    const url = `${window.location.origin}/tasks/${task.id}`;
    navigator.clipboard.writeText(url);
    toast.success('Lien copié !');
    setShowShareModal(false);
  };

  const handleShareEmail = () => {
    const subject = encodeURIComponent(task.title);
    const body = encodeURIComponent(`${task.description || ''}\n\nLien: ${window.location.origin}/tasks/${task.id}`);
    window.open(`mailto:${emailTo}?subject=${subject}&body=${body}`);
    setShowEmailModal(false);
    setEmailTo('');
    toast.success('Email ouvert');
  };

  const handleShareInbox = () => {
    if (!inboxMemberId) return;
    
    // This would integrate with your inbox system
    toast.success('Message envoyé dans la boîte de réception');
    setShowInboxModal(false);
    setInboxMemberId('');
  };

  const handleDeleteTask = () => {
    deleteTask(task.id);
    onOpenChange(false);
    toast.success('Tâche supprimée');
  };

  const handleSave = () => {
    saveTask({});
    onOpenChange(false);
    toast.success('Tâche enregistrée avec succès');
  };

  // Get data
  const department = departments?.find(d => d.id === task.departmentId);
  const project = projects?.find(p => p.id === task.projectId);
  const assignedMembers = task.assignees || [];
  const taskTags = tags?.filter(t => (task.tags || []).includes(t.id)) || [];
  const filteredProjects = projects?.filter(p => p.departmentId === task.departmentId) || [];

  // Role badge component
  const RoleBadge = ({ memberId, role }: { memberId: string; role: string }) => {
    const [isOpen, setIsOpen] = useState(false);
    
    const roleConfig = {
      editor: { label: 'Éditeur', icon: Crown, color: 'bg-blue-100 text-blue-700' },
      reader: { label: 'Lecteur', icon: EyeIcon, color: 'bg-gray-100 text-gray-700' },
      commenter: { label: 'Commentateur', icon: MessageSquare, color: 'bg-green-100 text-green-700' }
    };
    
    const config = roleConfig[role as keyof typeof roleConfig] || roleConfig.reader;
    const Icon = config.icon;
    
    return (
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-colors",
            config.color
          )}
        >
          <Icon className="h-3 w-3" />
          {config.label}
          <span className="text-xs">▼</span>
        </button>
        
        {isOpen && (
          <div className="absolute top-full left-0 mt-1 bg-background border rounded-md shadow-lg z-10 min-w-[120px]">
            {Object.entries(roleConfig).map(([key, config]) => {
              const Icon = config.icon;
              return (
                <button
                  key={key}
                  className="w-full text-left px-3 py-2 hover:bg-muted text-sm flex items-center gap-2"
                  onClick={() => {
                    handleRoleChange(memberId, key);
                    setIsOpen(false);
                  }}
                >
                  <Icon className="h-3 w-3" />
                  {config.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn(
        "max-w-none p-0 bg-background flex flex-col overflow-hidden",
        isFullscreen ? "w-screen h-screen" : "w-[90vw] h-[95vh]"
      )}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-4 flex-1">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {department && (
                <>
                  <span>{department.icon}</span>
                  <span>{department.name}</span>
                </>
              )}
              <span>→</span>
              {project && (
                <>
                  <span>{project.emoji}</span>
                  <span>{project.name}</span>
                </>
              )}
            </div>
            
            {/* Title */}
            {isEditingTitle ? (
              <Input
                ref={titleInputRef}
                value={task.title}
                onChange={(e) => setTask({ ...task, title: e.target.value })}
                onBlur={handleTitleSave}
                onKeyDown={(e) => e.key === 'Enter' && handleTitleSave()}
                className="text-2xl font-semibold border-none p-0 h-auto bg-transparent"
              />
            ) : (
              <h1 
                className="text-2xl font-semibold cursor-pointer hover:bg-muted/50 px-2 py-1 rounded"
                onClick={handleTitleClick}
              >
                {task.title}
              </h1>
            )}
          </div>
          
          {/* Header buttons */}
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleToggleFavorite}>
              <Star className={cn("h-4 w-4", task.isFavorite && "fill-yellow-400 text-yellow-400")} />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setShowShareModal(true)}>
              <Share2 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setIsFullscreen(!isFullscreen)}>
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Main content */}
        <div className="flex flex-1 min-h-0">
          {/* Left column */}
          <div className="flex-[7] p-6 overflow-y-auto min-h-0">
            <div className="space-y-6">
              {/* Status + Priority */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium mb-2 block">Statut</Label>
                  <CustomDropdown
                    value={task.status}
                    onValueChange={handleStatusChange}
                    items={Object.entries(statusLabels).map(([value, label]) => ({
                      value,
                      label,
                      color: task.status === 'done' ? 'bg-green-100 text-green-800' :
                             task.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                             task.status === 'in_review' ? 'bg-yellow-100 text-yellow-800' :
                             task.status === 'overdue' ? 'bg-red-100 text-red-800' :
                             'bg-gray-100 text-gray-800'
                    }))}
                  />
                </div>
                <div>
                  <Label className="text-sm font-medium mb-2 block">Priorité</Label>
                  <CustomDropdown
                    value={task.priority}
                    onValueChange={handlePriorityChange}
                    items={Object.entries(priorityLabels).map(([value, label]) => ({
                      value,
                      label,
                      color: task.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                             task.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                             task.priority === 'normal' ? 'bg-blue-100 text-blue-800' :
                             'bg-gray-100 text-gray-800'
                    }))}
                  />
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium mb-2 block">Date de début</Label>
                  <Popover open={startDateOpen} onOpenChange={setStartDateOpen}>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {task.startDate ? format(new Date(task.startDate), 'PPP', { locale: fr }) : "Sélectionner"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={task.startDate ? new Date(task.startDate) : undefined}
                        onSelect={handleStartDateSelect}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div>
                  <Label className="text-sm font-medium mb-2 block">Date d'échéance</Label>
                  <Popover open={endDateOpen} onOpenChange={setEndDateOpen}>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className={cn(
                        "w-full justify-start",
                        task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done' && "border-red-500 text-red-500"
                      )}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {task.dueDate ? format(new Date(task.dueDate), 'PPP', { locale: fr }) : "Sélectionner"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={task.dueDate ? new Date(task.dueDate) : undefined}
                        onSelect={handleEndDateSelect}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  {task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done' && (
                    <p className="text-xs text-red-500 mt-1">En retard</p>
                  )}
                </div>
              </div>

              {/* Department + Project */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium mb-2 block">Département</Label>
                  {/* Department Dropdown */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsDepartmentDropdownOpen(!isDepartmentDropdownOpen)}
                      className="w-full h-9 rounded-md px-3 py-2 text-left border border-input bg-background hover:bg-accent hover:text-accent-foreground font-normal justify-between flex items-center gap-2"
                    >
                      <div className="flex items-center gap-2 flex-1">
                        {task.departmentId && departments.find(d => d.id === task.departmentId) ? (
                          <DepartmentAvatar 
                            iconName={departments.find(d => d.id === task.departmentId)?.icon} 
                            color={departments.find(d => d.id === task.departmentId)?.color} 
                            size="sm" 
                          />
                        ) : (
                          <span className="text-muted-foreground">Sélectionner un département</span>
                        )}
                        <span className="truncate">
                          {departments.find(d => d.id === task.departmentId)?.name || 'Sélectionner un département'}
                        </span>
                      </div>
                      <ChevronDown className="h-4 w-4 transition-transform" />
                    </button>
                  
                  {/* Department Dropdown Content */}
                  {isDepartmentDropdownOpen && (
                    <div className="absolute z-50 w-full mt-1 bg-white border border rounded-md shadow-lg max-h-60 overflow-y-auto">
                      {departments?.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => {
                            handleDepartmentChange(d.id);
                            setIsDepartmentDropdownOpen(false);
                          }}
                          className="w-full px-3 py-2 text-left hover:bg-gray-100 flex items-center gap-2"
                        >
                          <DepartmentAvatar 
                            iconName={d?.icon} 
                            color={d?.color} 
                            size="sm" 
                          />
                          <span>{d.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                </div>
                <div>
                  <Label className="text-sm font-medium mb-2 block">Projet</Label>
                  <CustomDropdown
                    value={task.projectId}
                    onValueChange={handleProjectChange}
                    items={filteredProjects.map(p => ({
                      value: p.id,
                      label: p.name,
                      icon: p.emoji
                    }))}
                  />
                </div>
              </div>

              {/* Assignés */}
              <div>
                <Label className="text-sm font-medium mb-2 block">Assignés</Label>
                <div className="space-y-2">
                  {assignedMembers.map(assignee => {
                    const user = users?.find(u => u.id === assignee.memberId);
                    if (!user) return null;
                    
                    return (
                      <div key={assignee.memberId} className="flex items-center gap-2 p-2 border rounded">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={user.avatar} />
                          <AvatarFallback className="text-xs">
                            {getInitials(user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm flex-1">{user.name}</span>
                        <RoleBadge memberId={assignee.memberId} role={memberRoles[assignee.memberId] || 'reader'} />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveAssignee(assignee.memberId)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-2">
                  <CustomMultiDropdown
                    value={task.assigneeIds || []}
                    onValueChange={handleAddAssignees}
                    items={users?.map(u => ({
                      value: u.id,
                      label: u.name,
                      icon: u.avatar
                    })) || []}
                    placeholder="Ajouter des membres..."
                  />
                </div>
              </div>

              {/* Tags */}
              <div>
                <Label className="text-sm font-medium mb-2 block">Tags</Label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {taskTags.map(tag => (
                    <div key={tag.id} className="flex items-center gap-1 px-2 py-1 rounded-full text-sm" style={{ backgroundColor: `${tag.color}20`, color: tag.color }}>
                      <span>{tag.name}</span>
                      <button onClick={() => handleRemoveTag(tag.id)}>
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
                <CustomDropdown
                  value=""
                  onValueChange={handleAddTag}
                  items={tags?.map(t => ({
                    value: t.id,
                    label: t.name,
                    color: t.color
                  })) || []}
                  placeholder="Ajouter un tag..."
                />
              </div>

              {/* Description */}
              <div>
                <Label className="text-sm font-medium mb-2 block">Description</Label>
                <Textarea
                  value={task.description || ''}
                  onChange={(e) => setTask({ ...task, description: e.target.value })}
                  onBlur={() => saveTask({ description: task.description })}
                  placeholder="Ajouter une description..."
                  className="min-h-[100px]"
                />
              </div>

              {/* Custom Fields */}
              <div className="space-y-4">
                {/* Budget */}
                <div>
                  <Label className="text-sm font-medium mb-2 block">Budget Estimé</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={task.budget || 0}
                      onChange={(e) => setTask({ ...task, budget: parseInt(e.target.value) || 0 })}
                      onBlur={() => saveTask({ budget: task.budget })}
                    />
                    <span className="text-sm text-muted-foreground">FCFA</span>
                  </div>
                </div>

                {/* Canal Marketing */}
                <div>
                  <Label className="text-sm font-medium mb-2 block">Canal de Marketing</Label>
                  <CustomDropdown
                    value={task.marketingChannel || ''}
                    onValueChange={(value) => saveTask({ marketingChannel: value })}
                    items={[
                      { value: 'email', label: 'Email' },
                      { value: 'social', label: 'Réseaux sociaux' },
                      { value: 'sms', label: 'SMS' },
                      { value: 'whatsapp', label: 'WhatsApp' },
                      { value: 'other', label: 'Autre' }
                    ]}
                  />
                </div>

                {/* Date Lancement */}
                <div>
                  <Label className="text-sm font-medium mb-2 block">Date de Lancement</Label>
                  <Popover open={launchDateOpen} onOpenChange={setLaunchDateOpen}>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {task.launchDate ? format(new Date(task.launchDate), 'PPP', { locale: fr }) : "Sélectionner"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={task.launchDate ? new Date(task.launchDate) : undefined}
                        onSelect={handleLaunchDateSelect}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                {/* Public Cible */}
                <div>
                  <Label className="text-sm font-medium mb-2 block">Public Cible</Label>
                  <Textarea
                    value={task.targetAudience || ''}
                    onChange={(e) => setTask({ ...task, targetAudience: e.target.value })}
                    onBlur={() => saveTask({ targetAudience: task.targetAudience })}
                    placeholder="Décrire le public cible..."
                  />
                </div>

                {/* Résultats Attendus */}
                <div>
                  <Label className="text-sm font-medium mb-2 block">Résultats Attendus</Label>
                  <Textarea
                    value={task.expectedResults || ''}
                    onChange={(e) => setTask({ ...task, expectedResults: e.target.value })}
                    onBlur={() => saveTask({ expectedResults: task.expectedResults })}
                    placeholder="Décrire les résultats attendus..."
                  />
                </div>

                {/* Dynamic custom fields */}
                {customFields.map(field => (
                  <div key={field.id} className="flex items-center gap-2">
                    <Label className="text-sm text-muted-foreground w-40">{field.name}:</Label>
                    {field.type === 'text' && (
                      <Input
                        value={field.value as string}
                        onChange={(e) => handleCustomFieldChange(field.id, e.target.value)}
                        className="flex-1"
                      />
                    )}
                    {field.type === 'number' && (
                      <Input
                        type="number"
                        value={field.value as number}
                        onChange={(e) => handleCustomFieldChange(field.id, parseInt(e.target.value) || 0)}
                        className="flex-1"
                      />
                    )}
                    {field.type === 'date' && (
                      <Input
                        type="date"
                        value={field.value ? format(new Date(field.value as Date), 'yyyy-MM-dd') : ''}
                        onChange={(e) => handleCustomFieldChange(field.id, new Date(e.target.value))}
                        className="flex-1"
                      />
                    )}
                    {field.type === 'liste' && (
                      <CustomDropdown
                        value={field.value as string}
                        onValueChange={(value) => handleCustomFieldChange(field.id, value)}
                        items={[
                          { value: 'option1', label: 'Option 1' },
                          { value: 'option2', label: 'Option 2' }
                        ]}
                        className="flex-1"
                      />
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveCustomField(field.id)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}

                {/* Add custom field button */}
                <Button
                  variant="outline"
                  onClick={() => setShowCustomFieldModal(true)}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter un champ
                </Button>
              </div>

              {/* Attachments */}
              <div>
                <Label className="text-sm font-medium mb-2 block">Pièces jointes</Label>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full"
                >
                  <Paperclip className="h-4 w-4 mr-2" />
                  Ajouter une pièce jointe
                </Button>
                
                {/* File list */}
                <div className="space-y-2 mt-2">
                  {(task.attachments || []).map(attachment => (
                    <div key={attachment.id} className="flex items-center gap-2 p-2 border rounded">
                      <Paperclip className="h-4 w-4 text-muted-foreground" />
                      <span className="flex-1 text-sm">{attachment.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {(attachment.size / 1024).toFixed(1)} KB
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setFileToPreview(attachment);
                          setShowPreviewModal(true);
                        }}
                      >
                        <Eye className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDownloadFile(attachment)}
                      >
                        <Download className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setFileToDelete(attachment);
                          setShowDeleteFileModal(true);
                        }}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-4 pt-4 border-t">
                <Button
                  variant="destructive"
                  onClick={() => setShowDeleteTaskModal(true)}
                  className="flex-1"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Supprimer
                </Button>
                <Button
                  onClick={handleSave}
                  className="flex-1 bg-purple-600 hover:bg-purple-700"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Enregistrer
                </Button>
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="flex-[3] border-l p-6 overflow-y-auto min-h-0">
            {/* Activity */}
            <div className="mb-6">
              <h3 className="font-semibold mb-4">Activité</h3>
              <div className="space-y-3">
                {activities.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Aucune activité récente</p>
                ) : (
                  activities.map(activity => (
                    <div key={activity.id} className="flex items-start gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {getInitials(activity.userName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="text-sm">
                          <span className="font-medium">{activity.userName}</span> {activity.action}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(activity.timestamp, { addSuffix: true, locale: fr })}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Comments */}
            <div>
              <h3 className="font-semibold mb-4">Commentaires</h3>
              <div className="space-y-3 mb-4">
                {comments.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Aucun commentaire</p>
                ) : (
                  comments.map(comment => (
                    <div key={comment.id} className="flex items-start gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {getInitials(comment.userName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium">{comment.userName}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDistanceToNow(comment.timestamp, { addSuffix: true, locale: fr })}
                          </p>
                        </div>
                        <p className="text-sm mt-1">{comment.content}</p>
                        <div className="flex gap-2 mt-2">
                          <Button variant="ghost" size="sm" className="text-xs">
                            Modifier
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-xs text-red-600"
                            onClick={() => handleDeleteComment(comment.id)}
                          >
                            Supprimer
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="flex gap-2">
                <Textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Ajouter un commentaire..."
                  className="flex-1 min-h-[60px]"
                />
                <Button onClick={handleAddComment} className="bg-purple-600 hover:bg-purple-700">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Share Modal */}
        {showShareModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-background p-6 rounded-lg shadow-lg w-[400px]">
              <h3 className="font-semibold mb-4">Partager la tâche</h3>
              <div className="space-y-3">
                <Button onClick={handleCopyLink} className="w-full justify-start">
                  🔗 Copier le lien
                </Button>
                <Button onClick={() => { setShowShareModal(false); setShowEmailModal(true); }} className="w-full justify-start">
                  📧 Partager par email
                </Button>
                <Button onClick={() => { setShowShareModal(false); setShowInboxModal(true); }} className="w-full justify-start">
                  💬 Partager dans la boîte de réception
                </Button>
              </div>
              <Button variant="outline" onClick={() => setShowShareModal(false)} className="w-full mt-4">
                Annuler
              </Button>
            </div>
          </div>
        )}

        {/* Email Modal */}
        {showEmailModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-background p-6 rounded-lg shadow-lg w-[500px]">
              <h3 className="font-semibold mb-4">Partager par email</h3>
              <div className="space-y-4">
                <div>
                  <Label>À</Label>
                  <Input
                    value={emailTo}
                    onChange={(e) => setEmailTo(e.target.value)}
                    placeholder="email@example.com"
                  />
                </div>
                <div>
                  <Label>Objet</Label>
                  <Input value={task.title} readOnly />
                </div>
                <div>
                  <Label>Message</Label>
                  <Textarea
                    value={`${task.description || ''}\n\nLien: ${window.location.origin}/tasks/${task.id}`}
                    readOnly
                    rows={4}
                  />
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <Button onClick={handleShareEmail} className="flex-1">
                  Envoyer
                </Button>
                <Button variant="outline" onClick={() => setShowEmailModal(false)} className="flex-1">
                  Annuler
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Inbox Modal */}
        {showInboxModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-background p-6 rounded-lg shadow-lg w-[400px]">
              <h3 className="font-semibold mb-4">Partager dans la boîte de réception</h3>
              <div className="space-y-4">
                <div>
                  <Label>Destinataire</Label>
                  <CustomDropdown
                    value={inboxMemberId}
                    onValueChange={setInboxMemberId}
                    items={users?.map(u => ({
                      value: u.id,
                      label: u.name
                    })) || []}
                    placeholder="Choisir un membre..."
                  />
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <Button onClick={handleShareInbox} className="flex-1">
                  Envoyer
                </Button>
                <Button variant="outline" onClick={() => setShowInboxModal(false)} className="flex-1">
                  Annuler
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Task Modal */}
        {showDeleteTaskModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-background p-6 rounded-lg shadow-lg w-[400px]">
              <h3 className="font-semibold mb-4">Supprimer la tâche</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Êtes-vous sûr de vouloir supprimer cette tâche ?
              </p>
              <div className="flex gap-2">
                <Button onClick={handleDeleteTask} variant="destructive" className="flex-1">
                  Confirmer
                </Button>
                <Button variant="outline" onClick={() => setShowDeleteTaskModal(false)} className="flex-1">
                  Annuler
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Delete File Modal */}
        {showDeleteFileModal && fileToDelete && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-background p-6 rounded-lg shadow-lg w-[400px]">
              <h3 className="font-semibold mb-4">Supprimer le fichier</h3>
              <p className="text-sm text-muted-foreground mb-2">
                Êtes-vous sûr de vouloir supprimer ce fichier ?
              </p>
              <p className="text-sm font-medium mb-4">{fileToDelete.name}</p>
              <div className="flex gap-2">
                <Button onClick={handleDeleteFile} variant="destructive" className="flex-1">
                  Confirmer
                </Button>
                <Button variant="outline" onClick={() => { setShowDeleteFileModal(false); setFileToDelete(null); }} className="flex-1">
                  Annuler
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Custom Field Modal */}
        {showCustomFieldModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-background p-6 rounded-lg shadow-lg w-[400px]">
              <h3 className="font-semibold mb-4">Ajouter un champ personnalisé</h3>
              <div className="space-y-4">
                <div>
                  <Label>Nom du champ</Label>
                  <Input
                    value={newFieldName}
                    onChange={(e) => setNewFieldName(e.target.value)}
                    placeholder="Nom du champ"
                  />
                </div>
                <div>
                  <Label>Type du champ</Label>
                  <CustomDropdown
                    value={newFieldType}
                    onValueChange={(value: any) => setNewFieldType(value)}
                    items={[
                      { value: 'text', label: 'Texte' },
                      { value: 'number', label: 'Nombre' },
                      { value: 'date', label: 'Date' },
                      { value: 'liste', label: 'Liste' }
                    ]}
                  />
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <Button onClick={handleAddCustomField} className="flex-1 bg-purple-600 hover:bg-purple-700">
                  Créer
                </Button>
                <Button variant="outline" onClick={() => setShowCustomFieldModal(false)} className="flex-1">
                  Annuler
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Preview Modal */}
        {showPreviewModal && fileToPreview && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-background p-6 rounded-lg shadow-lg w-[90vw] h-[90vh] flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">{fileToPreview.name}</h3>
                <Button variant="outline" onClick={() => { setShowPreviewModal(false); setFileToPreview(null); }}>
                  Fermer
                </Button>
              </div>
              <div className="flex-1 overflow-auto">
                {fileToPreview.type.startsWith('image/') ? (
                  <img src={fileToPreview.url} alt={fileToPreview.name} className="max-w-full max-h-full" />
                ) : fileToPreview.type === 'application/pdf' ? (
                  <iframe src={fileToPreview.url} className="w-full h-full" />
                ) : (
                  <div className="text-center">
                    <Paperclip className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">{fileToPreview.name}</p>
                    <p className="text-xs text-muted-foreground">{fileToPreview.type}</p>
                    <Button onClick={() => handleDownloadFile(fileToPreview)} className="mt-4">
                      <Download className="h-4 w-4 mr-2" />
                      Télécharger
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
