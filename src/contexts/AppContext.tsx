import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import {
  Workspace, User, Department, Space, Project, Task, Tag, Message, Notification, Activity,
  defaultWorkspaces, defaultUsers, defaultDepartments, defaultSpaces, defaultProjects,
  defaultTasks, defaultTags, defaultMessages, defaultNotifications, defaultActivities,
  UserRole, TaskStatus, TaskPriority,
} from '@/data/mockData';
import { toast } from 'sonner';

interface AppContextType {
  // Auth
  isAuthenticated: boolean;
  currentUser: User | null;
  login: (email: string, password: string) => boolean;
  register: (name: string, email: string, password: string) => boolean;
  logout: () => void;

  // Workspace
  workspaces: Workspace[];
  currentWorkspace: Workspace;
  setCurrentWorkspace: (ws: Workspace) => void;
  addWorkspace: (ws: Omit<Workspace, 'id'>) => void;

  // Dark mode
  darkMode: boolean;
  toggleDarkMode: () => void;

  // Departments
  departments: Department[];
  addDepartment: (d: Omit<Department, 'id'>) => void;
  deleteDepartment: (id: string) => void;
  updateDepartment: (id: string, updates: Partial<Department>) => void;

  // Spaces
  spaces: Space[];
  addSpace: (s: Omit<Space, 'id'>) => void;

  // Projects
  projects: Project[];
  addProject: (p: Omit<Project, 'id'>) => void;
  deleteProject: (id: string) => void;
  toggleFavorite: (id: string) => void;
  toggleProjectFavorite: (id: string) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  duplicateProject: (id: string) => void;

  // Tasks
  tasks: Task[];
  addTask: (t: Omit<Task, 'id' | 'createdAt' | 'comments'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  duplicateTask: (id: string) => void;
  calculateTaskStatus: (task: Task) => TaskStatus;
  recalculateAllTasksStatuses: () => void;

  // Tags
  tags: Tag[];
  addTag: (t: Omit<Tag, 'id'>) => void;

  // Users
  users: User[];
  addUser: (u: Omit<User, 'id' | 'joinDate' | 'lastActivity' | 'status'>) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;

  // Messages
  messages: Message[];
  sendMessage: (receiverId: string, text: string, file?: File) => void;

  // Notifications
  notifications: Notification[];
  markNotificationRead: (id: string) => void;
  unreadCount: number;

  // Activities
  activities: Activity[];

  // Helpers
  getProjectTasks: (projectId: string) => Task[];
  getProjectProgress: (projectId: string) => number;
  getDepartmentTasks: (departmentId: string) => Task[];
  getWorkspaceTasks: () => Task[];
  getWorkspaceProjects: () => Project[];
  getWorkspaceDepartments: () => Department[];
  getWorkspaceSpaces: () => Space[];
  getWorkspaceUsers: () => User[];
}

const AppContext = createContext<AppContextType | null>(null);

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return fallback;
    const parsed = JSON.parse(saved);
    return (parsed === null || parsed === undefined || (Array.isArray(parsed) && parsed.length === 0) || (typeof parsed === 'object' && Object.keys(parsed).length === 0)) ? fallback : (parsed as T);
  } catch (error) {
    console.warn('localStorage error, resetting to defaults:', error);
    // Reset all localStorage data to defaults
    const resetData = {
      'tf_auth': false,
      'tf_user': defaultUsers[0],
      'tf_workspaces': defaultWorkspaces,
      'tf_current_ws': defaultWorkspaces[0],
      'tf_dark': false,
      'tf_departments': defaultDepartments,
      'tf_spaces': defaultSpaces,
      'tf_projects': defaultProjects,
      'tf_tasks': defaultTasks,
      'tf_tags': defaultTags,
      'tf_users': defaultUsers,
      'tf_messages': defaultMessages,
      'tf_notifications': defaultNotifications
    };
    
    // Reset only the failing key first
    try {
      localStorage.setItem(key, JSON.stringify(fallback));
    } catch {
      // If even that fails, clear localStorage completely
      try {
        localStorage.clear();
      } catch {
        // localStorage is completely unavailable
      }
    }
    
    // Show toast notification if possible
    try {
      if (typeof window !== 'undefined' && window.dispatchEvent) {
        window.dispatchEvent(new CustomEvent('show-toast', { detail: { message: 'Données réinitialisées', type: 'info' } }));
      }
    } catch {
      // Ignore toast errors
    }
    
    return fallback;
  }
}

function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => loadFromStorage('tf_auth', false));
  const [currentUser, setCurrentUser] = useState<User | null>(() => loadFromStorage('tf_user', defaultUsers[0]));
  const [workspaces, setWorkspaces] = useState<Workspace[]>(() => loadFromStorage('tf_workspaces', defaultWorkspaces));
  const [currentWorkspace, setCurrentWorkspaceState] = useState<Workspace>(() => loadFromStorage('tf_current_ws', defaultWorkspaces[0]));
  const [darkMode, setDarkMode] = useState(() => loadFromStorage('tf_dark', false));
  const [departments, setDepartments] = useState<Department[]>(() => loadFromStorage('tf_departments', defaultDepartments));
  const [spaces, setSpaces] = useState<Space[]>(() => loadFromStorage('tf_spaces', defaultSpaces));
  const [projects, setProjects] = useState<Project[]>(() => loadFromStorage('tf_projects', defaultProjects));
  const [tasks, setTasks] = useState<Task[]>(() => loadFromStorage('tf_tasks', defaultTasks));
  const [tags, setTags] = useState<Tag[]>(() => loadFromStorage('tf_tags', defaultTags));
  const [users, setUsers] = useState<User[]>(() => loadFromStorage('tf_users', defaultUsers));
  const [messages, setMessages] = useState<Message[]>(() => loadFromStorage('tf_messages', defaultMessages));
  const [notifications, setNotifications] = useState<Notification[]>(() => loadFromStorage('tf_notifications', defaultNotifications));
  const [activities] = useState<Activity[]>(defaultActivities);

  // Persist to localStorage with error handling
  useEffect(() => {
    try {
      localStorage.setItem('tf_auth', JSON.stringify(isAuthenticated));
    } catch (error) {
      console.warn('Failed to save tf_auth:', error);
    }
  }, [isAuthenticated]);
  useEffect(() => {
    try {
      localStorage.setItem('tf_user', JSON.stringify(currentUser));
    } catch (error) {
      console.warn('Failed to save tf_user:', error);
    }
  }, [currentUser]);
  useEffect(() => {
    try {
      localStorage.setItem('tf_workspaces', JSON.stringify(workspaces));
    } catch (error) {
      console.warn('Failed to save tf_workspaces:', error);
    }
  }, [workspaces]);
  useEffect(() => {
    try {
      localStorage.setItem('tf_current_ws', JSON.stringify(currentWorkspace));
    } catch (error) {
      console.warn('Failed to save tf_current_ws:', error);
    }
  }, [currentWorkspace]);
  useEffect(() => {
    try {
      localStorage.setItem('tf_dark', JSON.stringify(darkMode));
    } catch (error) {
      console.warn('Failed to save tf_dark:', error);
    }
  }, [darkMode]);
  useEffect(() => {
    try {
      localStorage.setItem('tf_departments', JSON.stringify(departments));
    } catch (error) {
      console.warn('Failed to save tf_departments:', error);
    }
  }, [departments]);
  useEffect(() => {
    try {
      localStorage.setItem('tf_spaces', JSON.stringify(spaces));
    } catch (error) {
      console.warn('Failed to save tf_spaces:', error);
    }
  }, [spaces]);
  useEffect(() => {
    try {
      localStorage.setItem('tf_projects', JSON.stringify(projects));
    } catch (error) {
      console.warn('Failed to save tf_projects:', error);
    }
  }, [projects]);
  useEffect(() => {
    try {
      localStorage.setItem('tf_tasks', JSON.stringify(tasks));
    } catch (error) {
      console.warn('Failed to save tf_tasks:', error);
    }
  }, [tasks]);
  useEffect(() => {
    try {
      localStorage.setItem('tf_tags', JSON.stringify(tags));
    } catch (error) {
      console.warn('Failed to save tf_tags:', error);
    }
  }, [tags]);
  useEffect(() => {
    try {
      localStorage.setItem('tf_users', JSON.stringify(users));
    } catch (error) {
      console.warn('Failed to save tf_users:', error);
    }
  }, [users]);
  useEffect(() => {
    try {
      localStorage.setItem('tf_messages', JSON.stringify(messages));
    } catch (error) {
      console.warn('Failed to save tf_messages:', error);
    }
  }, [messages]);
  useEffect(() => {
    try {
      localStorage.setItem('tf_notifications', JSON.stringify(notifications));
    } catch (error) {
      console.warn('Failed to save tf_notifications:', error);
    }
  }, [notifications]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', currentWorkspace.theme);
  }, [currentWorkspace]);

  useEffect(() => {
    if (!currentWorkspace || !workspaces.some(ws => ws.id === currentWorkspace.id)) {
      const fallback = workspaces[0] ?? defaultWorkspaces[0];
      setCurrentWorkspaceState(fallback);
    }
  }, [currentWorkspace, workspaces]);

  const login = useCallback((email: string, _password: string) => {
    const user = users.find(u => u.email === email);
    if (user) {
      setCurrentUser(user);
      setIsAuthenticated(true);
      toast.success('Connexion réussie !');
      return true;
    }
    toast.error('Email ou mot de passe incorrect');
    return false;
  }, [users]);

  const register = useCallback((name: string, email: string, _password: string) => {
    if (users.find(u => u.email === email)) {
      toast.error('Cet email est déjà utilisé');
      return false;
    }
    const newUser: User = {
      id: generateId(), name, email, avatar: '', role: 'editor',
      department: '', status: 'active', joinDate: new Date().toISOString().split('T')[0],
      lastActivity: new Date().toISOString().split('T')[0],
    };
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    setIsAuthenticated(true);
    toast.success('Inscription réussie !');
    return true;
  }, [users]);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    toast.success('Déconnexion réussie');
  }, []);

  const setCurrentWorkspace = useCallback((ws: Workspace) => {
    setCurrentWorkspaceState(ws);
    toast.success(`Workspace "${ws.name}" activé`);
  }, []);

  const addWorkspace = useCallback((ws: Omit<Workspace, 'id'>) => {
    const newWs = { ...ws, id: generateId() };
    setWorkspaces(prev => [...prev, newWs]);
    toast.success(`Workspace "${ws.name}" créé`);
  }, []);

  const toggleDarkMode = useCallback(() => setDarkMode(prev => !prev), []);

  const addDepartment = useCallback((d: Omit<Department, 'id'>) => {
    setDepartments(prev => [...prev, { ...d, id: generateId() }]);
    toast.success(`Département "${d.name}" créé`);
  }, []);

  const updateDepartment = useCallback((id: string, updates: Partial<Department>) => {
    setDepartments(prev => prev.map(dept => 
      dept.id === id ? { ...dept, ...updates } : dept
    ));
    toast.success('Département mis à jour');
  }, []);

  const deleteDepartment = useCallback((id: string) => {
    setDepartments(prev => prev.filter(d => d.id !== id));
    toast.success('Département supprimé');
  }, []);

  const addSpace = useCallback((s: Omit<Space, 'id'>) => {
    setSpaces(prev => [...prev, { ...s, id: generateId() }]);
    toast.success(`Espace "${s.name}" créé`);
  }, []);

  const addProject = useCallback((p: Omit<Project, 'id'>) => {
    setProjects(prev => [...prev, { ...p, id: generateId() }]);
    toast.success(`Projet "${p.name}" créé`);
  }, []);

  const deleteProject = useCallback((id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    toast.success('Projet supprimé');
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, isFavorite: !p.isFavorite } : p));
    toast.success('Favoris mis à jour');
  }, []);

  const toggleProjectFavorite = toggleFavorite; // Alias for project-specific usage

  const updateProject = useCallback((id: string, updates: Partial<Project>) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  }, []);

  const duplicateProject = useCallback((id: string) => {
    const project = projects.find(p => p.id === id);
    if (project) {
      setProjects(prev => [...prev, { ...project, id: generateId(), name: `${project.name} (copie)` }]);
      toast.success('Projet dupliqué');
    }
  }, [projects]);

  // Calculate automatic task status based on dates
  const calculateTaskStatus = useCallback((task: Task): TaskStatus => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Set to start of day for accurate comparison
    
    const dueDate = task.dueDate ? new Date(task.dueDate) : null;
    const startDate = task.startDate ? new Date(task.startDate) : null;
    
    // Rule 1: If status is manually set to 'Terminé' → ALWAYS stays 'Terminé' regardless of dates
    if (task.status === 'done') {
      return 'done';
    }
    
    // Rule 2: If status is manually set to 'En révision' → stays 'En révision' regardless of dates
    if (task.status === 'in_review') {
      return 'in_review';
    }
    
    // Rule 3: If due date has passed AND status is not 'Terminé' or 'En révision' → automatically becomes 'En retard'
    if (dueDate && dueDate < today) {
      return 'overdue';
    }
    
    // Rule 4: If start date has arrived (today >= start date) AND due date not passed → automatically becomes 'En cours'
    if (startDate && startDate <= today && (!dueDate || dueDate >= today)) {
      return 'in_progress';
    }
    
    // Rule 5: If start date has NOT arrived yet → stays 'À faire'
    if (startDate && startDate > today) {
      return 'todo';
    }
    
    // Default case: no start date, not overdue → 'À faire'
    return 'todo';
  }, []);

  const addTask = useCallback((t: Omit<Task, 'id' | 'createdAt' | 'comments'>) => {
    const newTask = { ...t, id: generateId(), createdAt: new Date().toISOString(), comments: [] };
    // Calculate automatic status based on dates
    const calculatedStatus = calculateTaskStatus(newTask);
    newTask.status = calculatedStatus;
    
    setTasks(prev => [...prev, newTask]);
    toast.success(`Tâche "${t.title}" créée`);
  }, [calculateTaskStatus]);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const updatedTask = { ...t, ...updates };
        
        // If status is being manually set to 'done' or 'in_review', respect the manual override
        if (updates.status === 'done' || updates.status === 'in_review') {
          return updatedTask;
        }
        
        // If dates are changing OR status is not manually overridden, recalculate status
        if (updates.startDate || updates.dueDate || (!updates.status || updates.status !== 'overdue')) {
          const calculatedStatus = calculateTaskStatus(updatedTask);
          updatedTask.status = calculatedStatus;
        }
        
        return updatedTask;
      }
      return t;
    }));
    toast.success('Tâche mise à jour');
  }, [calculateTaskStatus]);

  // Recalculate all tasks statuses
  const recalculateAllTasksStatuses = useCallback(() => {
    setTasks(prev => prev.map(task => {
      const newStatus = calculateTaskStatus(task);
      if (task.status !== newStatus) {
        return { ...task, status: newStatus };
      }
      return task;
    }));
  }, [calculateTaskStatus]);

  // Auto-update task statuses every minute
  useEffect(() => {
    const interval = setInterval(() => {
      recalculateAllTasksStatuses();
    }, 60000); // Every minute
    
    return () => clearInterval(interval);
  }, [recalculateAllTasksStatuses]);

  // Recalculate all tasks when app loads
  useEffect(() => {
    recalculateAllTasksStatuses();
  }, [recalculateAllTasksStatuses]);

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    toast.success('Tâche supprimée');
  }, []);

  const duplicateTask = useCallback((id: string) => {
    const task = tasks.find(t => t.id === id);
    if (task) {
      setTasks(prev => [...prev, { ...task, id: generateId(), title: `${task.title} (copie)` }]);
      toast.success('Tâche dupliquée');
    }
  }, [tasks]);

  const addTag = useCallback((t: Omit<Tag, 'id'>) => {
    setTags(prev => [...prev, { ...t, id: generateId() }]);
    toast.success(`Tag "${t.name}" créé`);
  }, []);

  const addUser = useCallback((u: Omit<User, 'id' | 'joinDate' | 'lastActivity' | 'status'>) => {
    setUsers(prev => [...prev, { ...u, id: generateId(), joinDate: new Date().toISOString().split('T')[0], lastActivity: new Date().toISOString().split('T')[0], status: 'active' }]);
    toast.success(`Utilisateur "${u.name}" ajouté`);
  }, []);

  const updateUser = useCallback((id: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
    toast.success('Utilisateur mis à jour');
  }, []);

  const deleteUser = useCallback((id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
    toast.success('Utilisateur supprimé');
  }, []);

  const sendMessage = useCallback((receiverId: string, text: string, file?: File) => {
    if (!currentUser) return;
    
    if (file) {
      // Convert file to base64
      const reader = new FileReader();
      reader.onload = () => {
        const base64Url = reader.result as string;
        setMessages(prev => [...prev, {
          id: generateId(), 
          senderId: currentUser.id, 
          receiverId, 
          text,
          timestamp: new Date().toISOString(), 
          read: false,
          fileUrl: base64Url,
          fileName: file.name,
          fileSize: file.size,
          fileType: file.type
        }]);
      };
      reader.readAsDataURL(file);
    } else {
      // Send text-only message
      setMessages(prev => [...prev, {
        id: generateId(), 
        senderId: currentUser.id, 
        receiverId, 
        text,
        timestamp: new Date().toISOString(), 
        read: false
      }]);
    }
  }, [currentUser]);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const getProjectTasks = useCallback((projectId: string) => tasks.filter(t => t.projectId === projectId && t.workspaceId === currentWorkspace.id), [tasks, currentWorkspace]);
  const getProjectProgress = useCallback((projectId: string) => {
    const pt = tasks.filter(t => t.projectId === projectId && t.workspaceId === currentWorkspace.id);
    if (pt.length === 0) return 0;
    return Math.round((pt.filter(t => t.status === 'done').length / pt.length) * 100);
  }, [tasks, currentWorkspace]);
  const getDepartmentTasks = useCallback((departmentId: string) => tasks.filter(t => t.departmentId === departmentId && t.workspaceId === currentWorkspace.id), [tasks, currentWorkspace]);
  const getWorkspaceTasks = useCallback(() => tasks.filter(t => t.workspaceId === currentWorkspace.id), [tasks, currentWorkspace]);
  const getWorkspaceProjects = useCallback(() => projects.filter(p => p.workspaceId === currentWorkspace.id), [projects, currentWorkspace]);
  const getWorkspaceDepartments = useCallback(() => departments.filter(d => d.workspaceId === currentWorkspace.id), [departments, currentWorkspace]);
  const getWorkspaceSpaces = useCallback(() => spaces.filter(s => s.workspaceId === currentWorkspace.id), [spaces, currentWorkspace]);
  const getWorkspaceUsers = useCallback(() => users, [users]);

  return (
    <ErrorBoundary>
      <AppContext.Provider value={{
        isAuthenticated, currentUser, login, register, logout,
        workspaces, currentWorkspace, setCurrentWorkspace, addWorkspace,
        darkMode, toggleDarkMode,
        departments, addDepartment, deleteDepartment, updateDepartment,
        spaces, addSpace,
        projects, addProject, deleteProject, toggleFavorite, toggleProjectFavorite, updateProject, duplicateProject,
        tasks, addTask, updateTask, deleteTask, duplicateTask, calculateTaskStatus, recalculateAllTasksStatuses,
        tags, addTag,
        users, addUser, updateUser, deleteUser,
        messages, sendMessage,
        notifications, markNotificationRead, unreadCount,
        activities,
        getProjectTasks, getProjectProgress, getDepartmentTasks, getWorkspaceTasks,
        getWorkspaceProjects, getWorkspaceDepartments, getWorkspaceSpaces, getWorkspaceUsers,
      }}>
        {children}
      </AppContext.Provider>
    </ErrorBoundary>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
