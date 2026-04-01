import { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { ChevronLeft, ChevronRight, Plus, User, Calendar as CalendarIcon, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { priorityLabels, statusLabels, getInitials } from '@/data/mockData';
import TaskDetailModal from '@/components/TaskDetailModal';

export default function CalendarPage() {
  const { getWorkspaceTasks, users } = useApp();
  const tasks = getWorkspaceTasks();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [taskModalOpen, setTaskModalOpen] = useState(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const adjustedFirstDay = firstDay === 0 ? 6 : firstDay - 1;

  const monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  const prev = () => setCurrentDate(new Date(year, month - 1, 1));
  const next = () => setCurrentDate(new Date(year, month + 1, 1));

  const getTasksForDate = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return tasks.filter(t => t.dueDate === dateStr);
  };

  // Status colors and backgrounds
  const statusColors = {
    todo: { border: 'border-l-4 border-indigo-500', bg: 'bg-indigo-50', hoverBg: 'hover:bg-indigo-100' },
    in_progress: { border: 'border-l-4 border-orange-500', bg: 'bg-orange-50', hoverBg: 'hover:bg-orange-100' },
    in_review: { border: 'border-l-4 border-purple-500', bg: 'bg-purple-50', hoverBg: 'hover:bg-purple-100' },
    overdue: { border: 'border-l-4 border-red-500', bg: 'bg-red-50', hoverBg: 'hover:bg-red-100' },
    done: { border: 'border-l-4 border-green-500', bg: 'bg-green-50', hoverBg: 'hover:bg-green-100' }
  };

  // Priority dots with actual colors
  const priorityDots = {
    urgent: 'bg-red-500',
    high: 'bg-orange-500',
    normal: 'bg-blue-500',
    low: 'bg-gray-400'
  };

  const handleTaskClick = (task: any) => {
    setSelectedTask(task);
    setTaskModalOpen(true);
  };

  const getTaskInfo = (task: any) => {
    const assignee = users.find(u => u.id === task.assigneeId);
    return { assignee };
  };

  const selectedTasks = selectedDate ? tasks.filter(t => t.dueDate === selectedDate) : [];

  return (
    <div translate="no" className="notranslate space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold text-foreground">Calendrier</h1>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={prev}><ChevronLeft className="h-4 w-4" /></Button>
          <span className="font-heading font-semibold text-foreground min-w-[160px] text-center">{monthNames[month]} {year}</span>
          <Button variant="ghost" size="icon" onClick={next}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      </div>

      <div className="flex gap-6">
        <div className="flex-1 rounded-xl border border-border bg-card p-4">
          <div className="grid grid-cols-7 gap-1 mb-2">
            {dayNames.map(d => <div key={d} className="text-center text-xs font-semibold text-muted-foreground py-2">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: adjustedFirstDay }).map((_, i) => <div key={`e${i}`} />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const dayTasks = getTasksForDate(day);
              const isToday = dateStr === new Date().toISOString().split('T')[0];
              const isSelected = dateStr === selectedDate;
              return (
                <button key={day} onClick={() => setSelectedDate(dateStr)}
                  className={cn(
                    'relative p-2 rounded-lg text-sm min-h-[80px] text-left transition-all',
                    isToday && 'ring-2 ring-primary',
                    isSelected ? 'bg-primary/10' : 'hover:bg-muted/50',
                  )}
                >
                  <span className={cn('text-xs font-medium', isToday ? 'text-primary font-bold' : 'text-foreground')}>{day}</span>
                  <div className="mt-1 space-y-0.5">
                    {dayTasks.slice(0, 2).map(t => {
                      const { assignee } = getTaskInfo(t);
                      const statusColor = statusColors[t.status as keyof typeof statusColors] || statusColors.todo;
                      const priorityColor = priorityDots[t.priority as keyof typeof priorityDots] || priorityDots.normal;
                      return (
                        <div 
                          key={t.id}
                          onClick={() => handleTaskClick(t)}
                          className={cn(
                            'relative p-1 rounded-md text-xs cursor-pointer transition-all',
                            statusColor.bg,
                            statusColor.border,
                            statusColor.hoverBg,
                            'group'
                          )}
                          title={`${t.title} - ${priorityLabels[t.priority]} - ${statusLabels[t.status as keyof typeof statusLabels]}`}
                        >
                          <div className="flex items-center gap-1">
                            <div className={cn('w-2 h-2 rounded-full', priorityColor)} />
                            <span className="truncate flex-1 font-medium">{t.title}</span>
                            {assignee && (
                              <Avatar className="w-5 h-5 ml-1">
                                <AvatarFallback className="text-[8px]">
                                  {getInitials(assignee.name)}
                                </AvatarFallback>
                              </Avatar>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    {dayTasks.length > 2 && (
                      <span className="text-[9px] text-muted-foreground block text-center">
                        +{dayTasks.length - 2} plus
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Side panel */}
        {selectedDate && (
          <div className="w-80 rounded-xl border border-border bg-card p-4">
            <h3 className="font-heading font-semibold text-foreground mb-4">
              {new Date(selectedDate + 'T00:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </h3>
            {selectedTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">Aucune tâche ce jour</p>
            ) : (
              <div className="space-y-3">
                {selectedTasks.map(t => {
                  const { assignee } = getTaskInfo(t);
                  const statusColor = statusColors[t.status as keyof typeof statusColors] || statusColors.todo;
                  const priorityColor = priorityDots[t.priority as keyof typeof priorityDots] || priorityDots.normal;
                  return (
                    <div 
                      key={t.id}
                      onClick={() => handleTaskClick(t)}
                      className={cn(
                        'relative p-3 rounded-md cursor-pointer transition-all',
                        statusColor.bg,
                        statusColor.border,
                        statusColor.hoverBg,
                        'group'
                      )}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className={cn('w-2 h-2 rounded-full', priorityColor)} />
                          <span className="font-medium text-sm text-foreground line-clamp-2">{t.title}</span>
                        </div>
                        {assignee && (
                          <Avatar className="w-5 h-5">
                            <AvatarFallback className="text-[8px]">
                              {getInitials(assignee.name)}
                            </AvatarFallback>
                          </Avatar>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {priorityLabels[t.priority]}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {statusLabels[t.status as keyof typeof statusLabels]}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Color Legend */}
      <div className="rounded-xl border border-border bg-card p-4">
        <h3 className="font-heading font-semibold text-foreground mb-4">Légende</h3>
        <div className="grid grid-cols-2 gap-6">
          {/* Status Legend */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3">Statuts</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-indigo-50 border-l-4 border-indigo-500 rounded" />
                <span className="text-xs text-muted-foreground">À faire</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-orange-50 border-l-4 border-orange-500 rounded" />
                <span className="text-xs text-muted-foreground">En cours</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-purple-50 border-l-4 border-purple-500 rounded" />
                <span className="text-xs text-muted-foreground">En révision</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-50 border-l-4 border-red-500 rounded" />
                <span className="text-xs text-muted-foreground">En retard</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-50 border-l-4 border-green-500 rounded" />
                <span className="text-xs text-muted-foreground">Terminé</span>
              </div>
            </div>
          </div>
          
          {/* Priority Legend */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3">Priorités</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-red-500" />
                <span className="text-xs text-muted-foreground">Urgent</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-orange-500" />
                <span className="text-xs text-muted-foreground">Élevée</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                <span className="text-xs text-muted-foreground">Normale</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-gray-400" />
                <span className="text-xs text-muted-foreground">Basse</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Task Detail Modal */}
      <Dialog open={taskModalOpen} onOpenChange={setTaskModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Détails de la tâche</DialogTitle>
          </DialogHeader>
          {selectedTask && (
            <TaskDetailModal 
              task={selectedTask} 
              open={taskModalOpen}
              onOpenChange={setTaskModalOpen}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
