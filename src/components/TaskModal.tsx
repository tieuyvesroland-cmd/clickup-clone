import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RoleSelector } from '@/components/RoleSelector';
import { IconPicker } from '@/components/ui/icon-picker';
import { DepartmentAvatar } from '@/components/DepartmentAvatar';
import { useApp } from '@/contexts/AppContext';
import { getInitials } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Paperclip, X, FileText, Image, Download, Building2, FolderOpen, Users } from 'lucide-react';
import { TaskPriority, TaskStatus, Attachment, TaskAssignee } from '@/data/mockData';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface TaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultProjectId?: string;
  hideProjectAndDepartment?: boolean;
}


const priorityOptions = [
  { value: 'urgent', label: 'Urgent', icon: '🔴' },
  { value: 'high', label: 'Élevée', icon: '🟠' },
  { value: 'normal', label: 'Normale', icon: '🔵' },
  { value: 'low', label: 'Basse', icon: '⚫' },
];

const roleOptions = [
  { value: 'editor', label: 'Éditeur', icon: '👑' },
  { value: 'reader', label: 'Lecteur', icon: '👁️' },
  { value: 'commenter', label: 'Commentateur', icon: '💬' },
];

export default function TaskModal({ open, onOpenChange, defaultProjectId, hideProjectAndDepartment }: TaskModalProps) {
  const { addTask, projects, users, currentWorkspace, tags, departments } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'normal' as TaskPriority,
    departmentId: '',
    projectId: defaultProjectId || '',
    startDate: undefined as Date | undefined,
    dueDate: undefined as Date | undefined,
    tags: [] as string[],
  });
  
  const [assignedMembers, setAssignedMembers] = useState<TaskAssignee[]>([]);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [newTag, setNewTag] = useState('');

  // Update projectId when defaults change
  useEffect(() => {
    if (defaultProjectId && !formData.projectId) {
      setFormData(prev => ({ ...prev, projectId: defaultProjectId }));
    }
  }, [defaultProjectId, formData.projectId]);

  // Handle department change
  const handleDepartmentChange = (departmentId: string) => {
    setFormData(prev => ({ 
      ...prev, 
      departmentId,
      projectId: '', // Reset project when department changes
    }));
  };

  // Handle project change
  const handleProjectChange = (projectId: string) => {
    setFormData(prev => ({ 
      ...prev, 
      projectId,
    }));
  };

  // Handle member assignment
  const handleMemberSelect = (memberId: string) => {
    const user = users.find(u => u.id === memberId);
    if (user && !assignedMembers.find(m => m.memberId === memberId)) {
      setAssignedMembers(prev => [...prev, {
        memberId: memberId,
        memberName: user.name,
        memberAvatar: user.avatar || '',
        role: 'reader' // Default role: Lecteur
      }]);
    }
  };

  // Handle member removal
  const handleMemberRemove = (memberId: string) => {
    setAssignedMembers(prev => prev.filter(m => m.memberId !== memberId));
  };

  // Handle role change for specific member
  const handleMemberRoleChange = (memberId: string, role: 'editor' | 'reader' | 'commenter') => {
    setAssignedMembers(prev => prev.map(m => 
      m.memberId === memberId ? { ...m, role } : m
    ));
  };

  // Handle tag addition
  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && newTag.trim()) {
      e.preventDefault();
      if (!formData.tags.includes(newTag.trim())) {
        setFormData(prev => ({ ...prev, tags: [...prev.tags, newTag.trim()] }));
      }
      setNewTag('');
    }
  };

  // Handle tag removal
  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(tag => tag !== tagToRemove) }));
  };

  // Handle file selection
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const validFiles = files.filter(file => {
      const validTypes = [
        'image/jpeg', 'image/png', 'image/gif',
        'application/pdf',
        'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ];
      return validTypes.includes(file.type);
    });

    if (validFiles.length !== files.length) {
      toast.error('Certains fichiers ne sont pas pris en charge');
    }

    // Convert files to base64 for persistence
    const filesWithBase64 = validFiles.map(file => {
      return new Promise<{file: File, base64: string}>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          resolve({
            file,
            base64: reader.result as string
          });
        };
        reader.readAsDataURL(file);
      });
    });

    Promise.all(filesWithBase64).then(filesData => {
      setAttachments(prev => [...prev, ...filesData.map(f => f.file)]);
    });
  };

  // Remove attachment
  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  // Format file size
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Get file icon
  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) return Image;
    return FileText;
  };

  // Calculate automatic status based on dates
  const calculateAutomaticStatus = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (formData.startDate) {
      const startDate = new Date(formData.startDate);
      startDate.setHours(0, 0, 0, 0);
      
      if (startDate > today) {
        return 'todo'; // Start date not arrived yet
      }
    }
    
    if (formData.dueDate) {
      const dueDate = new Date(formData.dueDate);
      dueDate.setHours(0, 0, 0, 0);
      
      if (dueDate < today) {
        return 'overdue'; // Due date has passed
      }
    }
    
    return 'in_progress'; // Start date arrived and not overdue
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title.trim()) {
      toast.error('Le titre de la tâche est requis');
      return;
    }

    try {
      // Calculate automatic status
      const automaticStatus = calculateAutomaticStatus();
      
      // Convert files to base64 for persistence
      const convertFilesToBase64 = async (files: File[]) => {
        return Promise.all(files.map(file => {
          return new Promise<{id: string, name: string, size: number, type: string, base64: string, url: string}>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => {
              const base64 = reader.result as string;
              resolve({
                id: Math.random().toString(36).substr(2, 9),
                name: file.name,
                size: file.size,
                type: file.type,
                base64: base64,
                url: base64 // Use base64 as URL for compatibility
              });
            };
            reader.readAsDataURL(file);
          });
        }));
      };

      convertFilesToBase64(attachments).then(filesWithBase64 => {
        addTask({
          title: formData.title,
          description: formData.description,
          priority: formData.priority,
          status: automaticStatus,
          startDate: formData.startDate ? formData.startDate.toISOString().split('T')[0] : '',
          dueDate: formData.dueDate ? formData.dueDate.toISOString().split('T')[0] : '',
          assigneeIds: assignedMembers.map(m => m.memberId),
          assignees: assignedMembers,
          projectId: formData.projectId,
          departmentId: formData.departmentId || '',
          workspaceId: currentWorkspace.id,
          tags: formData.tags,
          attachments: filesWithBase64
        });
      });

      // Succès
      toast.success('Tâche créée avec succès !');
      
      // Fermer et réinitialiser
      onOpenChange(false);
      setFormData({
        title: '',
        description: '',
        priority: 'normal',
        departmentId: '',
        projectId: defaultProjectId || '',
        startDate: undefined,
        dueDate: undefined,
        tags: [],
      });
      setAssignedMembers([]);
      setAttachments([]);
      setNewTag('');
    } catch (error) {
      toast.error('Erreur lors de la création de la tâche');
      console.error('Task creation error:', error);
    }
  };

  const workspaceProjects = projects.filter(p => p.workspaceId === currentWorkspace.id);
  const workspaceDepartments = departments.filter(d => d.workspaceId === currentWorkspace.id);
  const workspaceUsers = users.filter(u => u.status === 'active');
  
  // Filter projects based on selected department
  const filteredProjects = formData.departmentId 
    ? workspaceProjects.filter(p => p.departmentId === formData.departmentId)
    : workspaceProjects;
    
  const selectedProject = filteredProjects.find(p => p.id === formData.projectId);
  const selectedDepartment = workspaceDepartments.find(d => d.id === formData.departmentId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Ajouter une tâche</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            {/* 1. TITRE */}
            <div>
              <Label htmlFor="title" className="flex items-center gap-1">
                TITRE
                <span className="text-red-500">*</span>
              </Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Titre de la tâche"
                required
                className={!formData.title.trim() ? "border-red-300 focus:border-red-500" : ""}
              />
              {!formData.title.trim() && (
                <p className="text-sm text-red-500 mt-1">Le titre est obligatoire</p>
              )}
            </div>

            {/* 2. DESCRIPTION */}
            <div>
              <Label htmlFor="description">DESCRIPTION</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Ajouter une description..."
                rows={4}
              />
            </div>

            {/* 3. PRIORITÉ */}
            <div>
              <Label>PRIORITÉ</Label>
              <div className="relative mt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    const dropdown = document.getElementById('priority-dropdown');
                    if (dropdown) {
                      dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
                    }
                  }}
                  className="w-full justify-between"
                >
                  <span className="flex items-center">
                    {priorityOptions.find(p => p.value === formData.priority)?.icon} {priorityOptions.find(p => p.value === formData.priority)?.label}
                  </span>
                  <span className="ml-2">▼</span>
                </Button>
                <div
                  id="priority-dropdown"
                  className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg hidden"
                >
                  {priorityOptions.map((priority) => (
                    <button
                      key={priority.value}
                      type="button"
                      onClick={() => {
                        setFormData({ ...formData, priority: priority.value as TaskPriority });
                        document.getElementById('priority-dropdown')!.style.display = 'none';
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-gray-100 flex items-center gap-2"
                    >
                      <span>{priority.icon}</span>
                      <span>{priority.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. DÉPARTEMENT */}
            {!hideProjectAndDepartment && (
              <div>
                <Label>DÉPARTEMENT</Label>
                <div className="relative mt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const dropdown = document.getElementById('department-dropdown');
                      if (dropdown) {
                        dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
                      }
                    }}
                    className="w-full justify-between"
                  >
                    <span className="flex items-center">
                      {selectedDepartment ? (
                        <>
                          <DepartmentAvatar 
                            iconName={selectedDepartment.icon} 
                            color={selectedDepartment.color || '#7C3AED'} 
                            size="sm"
                            className="mr-2"
                          />
                          <span>{selectedDepartment.name}</span>
                        </>
                      ) : (
                        'Sélectionner un département'
                      )}
                    </span>
                    <span className="ml-2">▼</span>
                  </Button>
                  <div
                    id="department-dropdown"
                    className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg hidden max-h-60 overflow-y-auto"
                  >
                    {workspaceDepartments.map((dept) => (
                      <button
                        key={dept.id}
                        type="button"
                        onClick={() => {
                          handleDepartmentChange(dept.id);
                          document.getElementById('department-dropdown')!.style.display = 'none';
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-gray-100 flex items-center gap-2"
                      >
                        <DepartmentAvatar
                          iconName={dept?.icon}
                          color={dept?.color}
                          size="sm"
                        />
                        <span>{dept.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 5. PROJET */}
            {!hideProjectAndDepartment && (
              <div>
                <Label>PROJET</Label>
                <div className="relative mt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const dropdown = document.getElementById('project-dropdown');
                      if (dropdown) {
                        dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
                      }
                    }}
                    className="w-full justify-between"
                  >
                    <span className="flex items-center">
                      {selectedProject ? (
                        <>
                          <span className="text-lg mr-2">{selectedProject.emoji}</span>
                          <span>{selectedProject.name}</span>
                        </>
                      ) : (
                        'Sélectionner un projet'
                      )}
                    </span>
                    <span className="ml-2">▼</span>
                  </Button>
                  <div
                    id="project-dropdown"
                    className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg hidden max-h-60 overflow-y-auto"
                  >
                    {filteredProjects.map((project) => (
                      <button
                        key={project.id}
                        type="button"
                        onClick={() => {
                          handleProjectChange(project.id);
                          document.getElementById('project-dropdown')!.style.display = 'none';
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-gray-100 flex items-center gap-2"
                      >
                        <span className="text-lg">{project.emoji}</span>
                        <span>{project.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 6. DATES on ONE line */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Date de début</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal mt-2",
                        !formData.startDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.startDate ? format(formData.startDate, "dd/MM/yyyy", { locale: fr }) : "DD/MM/YYYY"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.startDate}
                      onSelect={(date) => setFormData({ ...formData, startDate: date })}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div>
                <Label>Date d'échéance</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal mt-2",
                        !formData.dueDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.dueDate ? format(formData.dueDate, "dd/MM/yyyy", { locale: fr }) : "DD/MM/YYYY"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.dueDate}
                      onSelect={(date) => setFormData({ ...formData, dueDate: date })}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* 7. ASSIGNÉS - multiple selection */}
            <div>
              <Label>ASSIGNÉS</Label>
              <div className="relative mt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    const dropdown = document.getElementById('members-dropdown');
                    if (dropdown) {
                      dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
                    }
                  }}
                  className="w-full justify-between"
                >
                  <span className="flex items-center">
                    <Users className="mr-2 h-4 w-4" />
                    {assignedMembers.length > 0 ? `${assignedMembers.length} membre(s) sélectionné(s)` : 'Sélectionner les membres'}
                  </span>
                  <span className="ml-2">▼</span>
                </Button>
                <div
                  id="members-dropdown"
                  className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg hidden max-h-60 overflow-y-auto"
                >
                  {workspaceUsers.map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => {
                        handleMemberSelect(user.id);
                        document.getElementById('members-dropdown')!.style.display = 'none';
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-gray-100 flex items-center gap-2"
                      disabled={assignedMembers.some(m => m.memberId === user.id)}
                    >
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={user.avatar} />
                        <AvatarFallback className="text-xs">
                          {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span>{user.name}</span>
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Selected members with individual role selectors */}
              {assignedMembers.length > 0 && (
                <div className="mt-3 space-y-2">
                  {assignedMembers.map((member) => (
                    <RoleSelector
                      key={member.memberId}
                      member={{
                        id: member.memberId,
                        name: member.memberName,
                        avatar: member.memberAvatar,
                        role: member.role
                      }}
                      onRoleChange={handleMemberRoleChange}
                      onRemove={handleMemberRemove}
                      size="md"
                    />
                  ))}
                </div>
              )}
            </div>

            {/* 8. TAGS */}
            <div>
              <Label>TAGS</Label>
              <div className="mt-2">
                <Input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={handleAddTag}
                  placeholder="Ajouter un tag..."
                  className="mb-2"
                />
                {formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.map((tag, index) => (
                      <Badge key={index} className="bg-purple-600 text-white hover:bg-purple-700">
                        {tag}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveTag(tag)}
                          className="h-4 w-4 p-0 ml-1 text-white hover:text-gray-200"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 9. PIÈCES JOINTES */}
            <div>
              <Label>PIÈCES JOINTES</Label>
              <div className="mt-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                  accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full"
                >
                  <Paperclip className="mr-2 h-4 w-4" />
                  Ajouter des fichiers
                </Button>
                
                {attachments.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {attachments.map((file, index) => {
                      const FileIcon = getFileIcon(file);
                      return (
                        <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                          <FileIcon className="h-4 w-4 text-gray-500" />
                          <span className="text-sm flex-1 truncate">{file.name}</span>
                          <span className="text-xs text-gray-500">{formatFileSize(file.size)}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeAttachment(index)}
                            className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 10. FOOTER BUTTONS */}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
              + Créer la tâche
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
