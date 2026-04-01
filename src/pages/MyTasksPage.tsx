import { useState } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import { getInitials, priorityLabels, statusLabels } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus, MoreHorizontal, Edit, Copy, Trash2, Heart, ArrowRight } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CustomDropdown } from '@/components/ui/custom-dropdown';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import TaskModal from '@/components/TaskModal';
import { TaskCardMenu } from '@/components/TaskCardMenu';
import type { TaskPriority, TaskStatus } from '@/data/mockData';

export default function MyTasksPage() {
  const location = useLocation();
  const { currentUser, getWorkspaceTasks, users, tags, addTask, updateTask, deleteTask, duplicateTask, toggleFavorite, currentWorkspace, getWorkspaceProjects, getWorkspaceDepartments } = useApp();

  const allTasks = getWorkspaceTasks();
  const today = new Date().toISOString().split('T')[0];

  let filteredTasks = allTasks;
  let pageTitle = 'Toutes mes tâches';

  if (location.pathname === '/tasks/assigned') {
    filteredTasks = allTasks.filter(t => t.assigneeIds?.includes(currentUser?.id || ''));
    pageTitle = 'Assigné à moi';
  } else if (location.pathname === '/tasks/today') {
    filteredTasks = allTasks.filter(t => t.dueDate === today);
    pageTitle = "Aujourd'hui";
  } else if (location.pathname === '/tasks/overdue') {
    filteredTasks = allTasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'done');
    pageTitle = 'En retard';
  }

  const [taskModalOpen, setTaskModalOpen] = useState(false);

  const projects = getWorkspaceProjects();

  const handleDuplicate = (id: string) => {
    duplicateTask(id);
  };

  return (
    <div translate="no" className="notranslate space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">{pageTitle}</h1>
          <p className="text-sm text-muted-foreground mt-1">{filteredTasks.length} tâche(s)</p>
        </div>
        <Button onClick={() => setTaskModalOpen(true)} className="bg-purple-600 hover:bg-purple-700"><Plus className="h-4 w-4 mr-2" /> Ajouter une tâche</Button>
      </div>

      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
              <span className="text-2xl">✅</span>
            </div>
            <h3 className="font-heading font-semibold text-foreground">Aucune tâche</h3>
            <p className="text-sm text-muted-foreground mt-1">Créez votre première tâche pour commencer</p>
          </div>
        ) : (
          filteredTasks.map(task => {
            const assigneeUser = users.find(u => task.assigneeIds?.includes(u.id));
            const project = projects.find(p => p.id === task.projectId);
            const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'done';
            return (
              <div key={task.id} className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:shadow-md transition-all">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant={task.priority as any} className="text-[10px]">{priorityLabels[task.priority]}</Badge>
                    {project && <span className="text-xs text-muted-foreground">{project.emoji} {project.name}</span>}
                  </div>
                  <p className="text-sm font-medium text-foreground">{task.title}</p>
                  {task.tags.length > 0 && (
                    <div className="flex gap-1 mt-1">
                      {task.tags.map(tagId => {
                        const tag = tags.find(t => t.id === tagId);
                        return tag ? <span key={tagId} className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: tag.color + '20', color: tag.color }}>{tag.name}</span> : null;
                      })}
                    </div>
                  )}
                </div>
                <CustomDropdown
                  value={task.status}
                  onValueChange={(v) => updateTask(task.id, { status: v as TaskStatus })}
                  placeholder=""
                  options={Object.entries(statusLabels).map(([k, v]) => ({
                    id: k,
                    name: v
                  }))}
                  className="w-32 h-8"
                />
                <span className={cn('text-xs whitespace-nowrap', isOverdue ? 'text-destructive font-semibold' : 'text-muted-foreground')}>
                  {new Date(task.dueDate).toLocaleDateString('fr-FR')}
                </span>
                {assigneeUser && (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary" title={assigneeUser.name}>
                    {getInitials(assigneeUser.name)}
                  </div>
                )}
                <TaskCardMenu 
                  task={task} 
                  onEdit={() => {/* Open task detail modal */}}
                />
              </div>
            );
          })
        )}
      </div>

      {/* Task Modal */}
      <TaskModal open={taskModalOpen} onOpenChange={setTaskModalOpen} />
    </div>
  );
}
