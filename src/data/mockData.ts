export type UserRole = 'super_admin' | 'editor' | 'commenter' | 'reader';
export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'overdue' | 'done';
export type TaskPriority = 'urgent' | 'high' | 'normal' | 'low';
export type WorkspaceTheme = 'imhotep' | 'gamr' | 'asp' | string;

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  department: string;
  phone?: string;
  whatsapp?: string;
  status: 'active' | 'inactive' | 'pending';
  joinDate: string;
  lastActivity: string;
}

export interface Workspace {
  id: string;
  name: string;
  theme: WorkspaceTheme;
  logo?: string;
  color: string;
}

export interface Department {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  workspaceId: string;
}

export interface Space {
  id: string;
  name: string;
  workspaceId: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  emoji: string;
  color: string;
  status?: string;
  spaceId: string;
  departmentId?: string;
  workspaceId: string;
  parentId?: string;
  isFavorite: boolean;
  members?: string[];
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  assigneeIds: string[];
  assignees?: TaskAssignee[];
  projectId: string;
  departmentId?: string;
  workspaceId: string;
  tags: string[];
  comments: Comment[];
  attachments?: Attachment[];
  createdAt: string;
  updatedAt?: string;
  startDate?: string;
  isFavorite?: boolean;
  // Custom fields
  customFields?: Array<{
    id: string;
    name: string;
    type: 'texte' | 'nombre' | 'date' | 'liste';
    value: string;
  }>;
}

export interface TaskAssignee {
  memberId: string;
  memberName: string;
  memberAvatar: string;
  role: 'editor' | 'reader' | 'commenter';
}

export interface Comment {
  id: string;
  userId: string;
  text: string;
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: string;
  read: boolean;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  fileType?: string;
}

export interface Notification {
  id: string;
  type: 'task_assigned' | 'overdue' | 'comment' | 'mention' | 'completed';
  title: string;
  message: string;
  read: boolean;
  timestamp: string;
  userId: string;
}

export interface Activity {
  id: string;
  userId: string;
  action: string;
  target: string;
  timestamp: string;
}

export const defaultTags: Tag[] = [
  { id: 't1', name: 'Urgent', color: '#EF4444' },
  { id: 't2', name: 'Bug', color: '#F97316' },
  { id: 't3', name: 'Design', color: '#8B5CF6' },
  { id: 't4', name: 'Développement', color: '#3B82F6' },
  { id: 't5', name: 'Marketing', color: '#10B981' },
];

export const defaultWorkspaces: Workspace[] = [
  { id: 'ws1', name: 'Imhotep Academy', theme: 'imhotep', color: '#2563EB' },
  { id: 'ws2', name: 'GAMR Digitale', theme: 'gamr', color: '#7C3AED' },
  { id: 'ws3', name: 'ASP Consulting', theme: 'asp', color: '#0EA5E9' },
];

export const defaultUsers: User[] = [
  { id: 'u1', name: 'Amadou Diallo', email: 'amadou@taskflow.com', avatar: '', role: 'super_admin', department: 'd1', status: 'active', joinDate: '2024-01-15', lastActivity: '2025-03-18' },
  { id: 'u2', name: 'Fatima Ndiaye', email: 'fatima@taskflow.com', avatar: '', role: 'editor', department: 'd2', status: 'active', joinDate: '2024-02-20', lastActivity: '2025-03-17' },
  { id: 'u3', name: 'Ousmane Touré', email: 'ousmane@taskflow.com', avatar: '', role: 'editor', department: 'd1', status: 'active', joinDate: '2024-03-10', lastActivity: '2025-03-18' },
  { id: 'u4', name: 'Aïssatou Ba', email: 'aissatou@taskflow.com', avatar: '', role: 'commenter', department: 'd3', status: 'active', joinDate: '2024-04-05', lastActivity: '2025-03-16' },
  { id: 'u5', name: 'Ibrahim Sow', email: 'ibrahim@taskflow.com', avatar: '', role: 'reader', department: 'd4', status: 'inactive', joinDate: '2024-05-12', lastActivity: '2025-02-28' },
  { id: 'u6', name: 'Mariama Camara', email: 'mariama@taskflow.com', avatar: '', role: 'editor', department: 'd5', status: 'active', joinDate: '2024-06-01', lastActivity: '2025-03-18' },
];

export const defaultDepartments: Department[] = [
  { id: 'd1', name: 'Informatique', icon: '💻', color: '#8B5CF6', description: 'Département informatique et développement', workspaceId: 'ws1' },
  { id: 'd2', name: 'Commercial', icon: '💼', color: '#3B82F6', description: 'Équipe commerciale et ventes', workspaceId: 'ws1' },
  { id: 'd3', name: 'Commercialisation', icon: '📢', color: '#F97316', description: 'Marketing et communication', workspaceId: 'ws1' },
  { id: 'd4', name: 'Conception', icon: '🎨', color: '#EC4899', description: 'Design et conception graphique', workspaceId: 'ws1' },
  { id: 'd5', name: 'Comptabilité', icon: '📊', color: '#10B981', description: 'Finances et comptabilité', workspaceId: 'ws1' },
];

export const defaultSpaces: Space[] = [
  { id: 's1', name: 'Produit', workspaceId: 'ws1' },
  { id: 's2', name: 'Marketing', workspaceId: 'ws1' },
  { id: 's3', name: 'Opérations', workspaceId: 'ws1' },
];

export const defaultProjects: Project[] = [
  { id: 'p1', name: 'Refonte Site Web', emoji: '🌐', color: '#3B82F6', spaceId: 's1', departmentId: 'd1', workspaceId: 'ws1', isFavorite: true, members: [] },
  { id: 'p2', name: 'App Mobile', emoji: '📱', color: '#8B5CF6', spaceId: 's1', departmentId: 'd1', workspaceId: 'ws1', isFavorite: false, members: [] },
  { id: 'p3', name: 'Campagne Q2', emoji: '📣', color: '#F97316', spaceId: 's2', departmentId: 'd3', workspaceId: 'ws1', isFavorite: true, members: [] },
  { id: 'p4', name: 'Audit Financier', emoji: '📋', color: '#10B981', spaceId: 's3', departmentId: 'd5', workspaceId: 'ws1', isFavorite: false, members: [] },
  { id: 'p5', name: 'CRM Integration', emoji: '🔗', color: '#EC4899', spaceId: 's1', departmentId: 'd1', workspaceId: 'ws1', isFavorite: false, members: [] },
  { id: 'p1-1', name: 'Design UI/UX', emoji: '🎨', color: '#3B82F6', spaceId: 's1', departmentId: 'd1', workspaceId: 'ws1', parentId: 'p1', isFavorite: false, members: [] },
];

export const defaultTasks: Task[] = [
  { id: 'task1', title: 'Créer la maquette de la page d\'accueil', description: 'Designer la page principale du nouveau site', status: 'done', priority: 'high', dueDate: '2025-03-10', assigneeIds: ['u3'], projectId: 'p1', departmentId: 'd1', workspaceId: 'ws1', tags: ['t3', 't4'], comments: [{ id: 'c1', userId: 'u1', text: 'Excellent travail !', createdAt: '2025-03-10T10:00:00' }], createdAt: '2025-03-01' },
  { id: 'task2', title: 'Développer l\'API d\'authentification', description: 'Implémenter le système de connexion sécurisé', status: 'in_progress', priority: 'urgent', dueDate: '2025-03-20', assigneeIds: ['u3'], projectId: 'p1', departmentId: 'd1', workspaceId: 'ws1', tags: ['t4', 't1'], comments: [], createdAt: '2025-03-05' },
  { id: 'task3', title: 'Rédiger le contenu marketing', description: 'Créer les textes pour la campagne Q2', status: 'todo', priority: 'normal', dueDate: '2025-03-25', assigneeIds: ['u4'], projectId: 'p3', departmentId: 'd3', workspaceId: 'ws1', tags: ['t5'], comments: [], createdAt: '2025-03-08' },
  { id: 'task4', title: 'Préparer le rapport financier', description: 'Compiler les données du trimestre', status: 'in_review', priority: 'high', dueDate: '2025-03-15', assigneeIds: ['u6'], projectId: 'p4', departmentId: 'd5', workspaceId: 'ws1', tags: [], comments: [], createdAt: '2025-03-02' },
  { id: 'task5', title: 'Tests unitaires module paiement', description: 'Écrire les tests pour le module de paiement', status: 'todo', priority: 'urgent', dueDate: '2025-03-12', assigneeIds: ['u3'], projectId: 'p2', departmentId: 'd1', workspaceId: 'ws1', tags: ['t2', 't4'], comments: [], createdAt: '2025-03-06' },
  { id: 'task6', title: 'Optimiser les performances', description: 'Améliorer le temps de chargement', status: 'in_progress', priority: 'normal', dueDate: '2025-03-22', assigneeIds: ['u2'], projectId: 'p1', departmentId: 'd1', workspaceId: 'ws1', tags: ['t4'], comments: [], createdAt: '2025-03-07' },
  { id: 'task7', title: 'Design du logo', description: 'Créer le nouveau logo de la marque', status: 'done', priority: 'low', dueDate: '2025-03-08', assigneeIds: ['u4'], projectId: 'p3', departmentId: 'd3', workspaceId: 'ws1', tags: ['t3'], comments: [], createdAt: '2025-02-28' },
  { id: 'task8', title: 'Intégration CRM Salesforce', description: 'Connecter le CRM avec notre système', status: 'todo', priority: 'high', dueDate: '2025-03-28', assigneeIds: ['u2'], projectId: 'p5', workspaceId: 'ws1', tags: ['t4'], comments: [], createdAt: '2025-03-10' },
  { id: 'task9', title: 'Former l\'équipe commerciale', description: 'Session de formation sur les nouveaux outils', status: 'in_progress', priority: 'normal', dueDate: '2025-03-19', assigneeIds: ['u2'], projectId: 'p3', departmentId: 'd2', workspaceId: 'ws1', tags: ['t5'], comments: [], createdAt: '2025-03-11' },
  { id: 'task10', title: 'Audit de sécurité', description: 'Réaliser l\'audit de sécurité annuel', status: 'todo', priority: 'urgent', dueDate: '2025-03-14', assigneeIds: ['u1'], projectId: 'p2', departmentId: 'd1', workspaceId: 'ws1', tags: ['t1', 't2'], comments: [], createdAt: '2025-03-09' },
];

export const defaultMessages: Message[] = [
  { id: 'm1', senderId: 'u1', receiverId: 'u2', text: 'Bonjour Fatima, peux-tu vérifier le rapport ?', timestamp: '2025-03-18T09:30:00', read: true },
  { id: 'm2', senderId: 'u2', receiverId: 'u1', text: 'Oui bien sûr, je m\'en occupe tout de suite !', timestamp: '2025-03-18T09:35:00', read: true },
  { id: 'm3', senderId: 'u3', receiverId: 'u1', text: 'L\'API est presque terminée, il reste les tests.', timestamp: '2025-03-18T10:00:00', read: false },
  { id: 'm4', senderId: 'u1', receiverId: 'u3', text: 'Parfait, tiens-moi au courant !', timestamp: '2025-03-18T10:05:00', read: true },
  { id: 'm5', senderId: 'u4', receiverId: 'u1', text: 'Les contenus marketing sont prêts pour révision.', timestamp: '2025-03-17T16:00:00', read: false },
];

export const defaultNotifications: Notification[] = [
  { id: 'n1', type: 'task_assigned', title: 'Nouvelle tâche assignée', message: 'La tâche "Audit de sécurité" vous a été assignée', read: false, timestamp: '2025-03-18T08:00:00', userId: 'u1' },
  { id: 'n2', type: 'overdue', title: 'Tâche en retard', message: 'La tâche "Tests unitaires module paiement" est en retard', read: false, timestamp: '2025-03-18T09:00:00', userId: 'u1' },
  { id: 'n3', type: 'comment', title: 'Nouveau commentaire', message: 'Amadou a commenté sur "Créer la maquette"', read: true, timestamp: '2025-03-17T14:00:00', userId: 'u1' },
  { id: 'n4', type: 'completed', title: 'Tâche terminée', message: '"Design du logo" a été marquée comme terminée', read: true, timestamp: '2025-03-17T12:00:00', userId: 'u1' },
];

export const defaultActivities: Activity[] = [
  { id: 'a1', userId: 'u3', action: 'a terminé', target: 'Créer la maquette de la page d\'accueil', timestamp: '2025-03-18T10:30:00' },
  { id: 'a2', userId: 'u2', action: 'a commenté sur', target: 'Rapport financier Q1', timestamp: '2025-03-18T09:15:00' },
  { id: 'a3', userId: 'u1', action: 'a créé', target: 'Audit de sécurité', timestamp: '2025-03-18T08:00:00' },
  { id: 'a4', userId: 'u4', action: 'a mis à jour', target: 'Contenu marketing Q2', timestamp: '2025-03-17T16:30:00' },
  { id: 'a5', userId: 'u6', action: 'a soumis', target: 'Rapport financier mensuel', timestamp: '2025-03-17T15:00:00' },
];

export const roleLabels: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  editor: 'Éditeur',
  commenter: 'Commentateur',
  reader: 'Lecteur',
};

export const statusLabels: Record<TaskStatus, string> = {
  todo: 'À faire',
  in_progress: 'En cours',
  in_review: 'En révision',
  overdue: 'En retard',
  done: 'Terminé',
};

export const statusOrder: TaskStatus[] = ['todo', 'in_progress', 'overdue', 'in_review', 'done'];

export const priorityLabels: Record<TaskPriority, string> = {
  urgent: 'Urgent',
  high: 'Haute',
  normal: 'Normale',
  low: 'Basse',
};

export function getProgressColor(percent: number): string {
  if (percent <= 30) return 'bg-progress-low';
  if (percent <= 60) return 'bg-progress-mid';
  return 'bg-progress-high';
}

export function getInitials(name: string): string {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'À l\'instant';
  if (diffMin < 60) return `Il y a ${diffMin}min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `Il y a ${diffH}h`;
  const diffD = Math.floor(diffH / 24);
  return `Il y a ${diffD}j`;
}
