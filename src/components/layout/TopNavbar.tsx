import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import { Search, Bell, Moon, Sun, User, Settings, LogOut, X, Menu, Plus, Calendar, Tag, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DepartmentAvatar } from '@/components/DepartmentAvatar';
import { getInitials } from '@/data/mockData';
import { Badge } from '@/components/ui/badge';
import { priorityLabels, statusLabels } from '@/data/mockData';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger
} from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';

export default function TopNavbar() {
  const { currentUser, darkMode, toggleDarkMode, notifications, markNotificationRead, unreadCount, logout, users, projects, getWorkspaceTasks, getWorkspaceDepartments, currentWorkspace } = useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [searchResults, setSearchResults] = useState({ tasks: [], projects: [], users: [] });
  const searchRef = useRef(null);

  // Filter data based on search query
  useEffect(() => {
    if (search.trim() && currentWorkspace) {
      const tasks = getWorkspaceTasks();
      const workspaceProjects = projects.filter(p => p.workspaceId === currentWorkspace.id);
      const workspaceUsers = users; // Filter users differently since they don't have workspaceId
      const workspaceDepartments = getWorkspaceDepartments();
      
      const filteredTasks = tasks.filter(task => 
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        task.description.toLowerCase().includes(search.toLowerCase())
      ).slice(0, 5);
      
      const filteredProjects = workspaceProjects.filter(project => 
        project.name.toLowerCase().includes(search.toLowerCase()) ||
        project.description.toLowerCase().includes(search.toLowerCase())
      ).slice(0, 5);
      
      const filteredUsers = workspaceUsers.filter(user => 
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase())
      ).slice(0, 5);
      
      setSearchResults({ tasks: filteredTasks, projects: filteredProjects, users: filteredUsers });
    } else {
      setSearchResults({ tasks: [], projects: [], users: [] });
    }
  }, [search, getWorkspaceTasks, projects, users, currentWorkspace, getWorkspaceDepartments]);

  // Close dropdown on Escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setShowSearchDropdown(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearchDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="flex h-14 items-center gap-4 border-b border-border bg-card px-6">
      {/* Search */}
      <div className="relative flex-1 max-w-md" ref={searchRef}>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input 
          value={search} 
          onChange={e => setSearch(e.target.value)} 
          onFocus={() => setShowSearchDropdown(true)}
          placeholder="Rechercher tâches, projets, membres..." 
          className="pl-10 h-9 bg-muted/50 border-0" 
        />
        
        {/* Search Dropdown */}
        {showSearchDropdown && search.trim() && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-background border border-border rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
            {/* Tasks Section */}
            {searchResults.tasks.length > 0 && (
              <div className="p-2">
                <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  <Calendar className="h-3 w-3" />
                  Tâches
                </div>
                {searchResults.tasks.map(task => {
                  const assignee = users.find(u => u.id === task.assigneeId);
                  const project = projects.find(p => p.id === task.projectId);
                  const priorityColor = {
                    urgent: 'bg-red-500',
                    high: 'bg-orange-500', 
                    normal: 'bg-blue-500',
                    low: 'bg-gray-500'
                  }[task.priority];
                  
                  return (
                    <button
                      key={task.id}
                      onClick={() => {
                        navigate(`/projects/${task.projectId}`);
                        setShowSearchDropdown(false);
                        setSearch('');
                      }}
                      className="w-full text-left p-3 rounded-lg hover:bg-accent transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={cn("px-2 py-0.5 rounded-full text-xs font-medium text-white", priorityColor)}>
                              {priorityLabels[task.priority]}
                            </span>
                            <span className="text-sm font-medium text-foreground truncate">{task.title}</span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            {project && <span>{project.emoji} {project.name}</span>}
                            {assignee && (
                              <div className="flex items-center gap-1">
                                <Avatar className="h-4 w-4">
                                  <AvatarImage src={assignee.avatar} />
                                  <AvatarFallback className="text-[8px]">
                                    {getInitials(assignee.name)}
                                  </AvatarFallback>
                                </Avatar>
                                <span>{assignee.name}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
            
            {/* Projects Section */}
            {searchResults.projects.length > 0 && (
              <div className="p-2 border-t border-border">
                <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  <Tag className="h-3 w-3" />
                  Projets
                </div>
                {searchResults.projects.map(project => {
                  const workspaceDepartments = getWorkspaceDepartments();
                  const department = workspaceDepartments.find(d => d.id === project.departmentId);
                  return (
                    <button
                      key={project.id}
                      onClick={() => {
                        navigate(`/projects/${project.id}`);
                        setShowSearchDropdown(false);
                        setSearch('');
                      }}
                      className="w-full text-left p-3 rounded-lg hover:bg-accent transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-lg">{project.emoji}</span>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-foreground">{project.name}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {department && (
                        <>
                          <DepartmentAvatar 
                            iconName={department.icon} 
                            color={department.color || '#7C3AED'} 
                            size="sm"
                            className="mr-2"
                          />
                          <span className="text-xs text-muted-foreground">
                            {department.name}
                          </span>
                        </>
                      )}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
            
            {/* Users Section */}
            {searchResults.users.length > 0 && (
              <div className="p-2 border-t border-border">
                <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  <Users className="h-3 w-3" />
                  Membres
                </div>
                {searchResults.users.map(user => (
                  <button
                    key={user.id}
                    onClick={() => {
                      navigate(`/members/${user.id}`);
                      setShowSearchDropdown(false);
                      setSearch('');
                    }}
                    className="w-full text-left p-3 rounded-lg hover:bg-accent transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user.avatar} />
                        <AvatarFallback className="text-xs">
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.role}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
            
            {/* No Results */}
            {search.trim() && searchResults.tasks.length === 0 && searchResults.projects.length === 0 && searchResults.users.length === 0 && (
              <div className="p-8 text-center">
                <p className="text-sm text-muted-foreground">Aucun résultat trouvé</p>
              </div>
            )}
            
            {/* Close Button */}
            <div className="p-2 border-t border-border">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowSearchDropdown(false);
                  setSearch('');
                }}
                className="w-full justify-start"
              >
                <X className="h-4 w-4 mr-2" />
                Fermer
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 ml-auto">
        {/* Notifications */}
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground px-1">
                  {unreadCount}
                </span>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader><SheetTitle>Notifications</SheetTitle></SheetHeader>
            <div className="mt-4 space-y-3">
              {notifications.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">Aucune notification</p>
              ) : (
                notifications.map(n => (
                  <button key={n.id} onClick={() => markNotificationRead(n.id)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${n.read ? 'bg-background border-border/50' : 'bg-primary/5 border-primary/20'}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`mt-1 h-2 w-2 rounded-full flex-shrink-0 ${n.read ? 'bg-transparent' : 'bg-primary'}`} />
                      <div>
                        <p className="text-sm font-medium text-foreground">{n.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{n.message}</p>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </SheetContent>
        </Sheet>

        {/* Dark mode */}
        <Button variant="ghost" size="icon" onClick={toggleDarkMode}>
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 font-heading text-xs font-bold text-primary">
                {currentUser ? getInitials(currentUser.name) : '?'}
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <div className="px-3 py-2">
              <p className="text-sm font-semibold text-foreground">{currentUser?.name}</p>
              <p className="text-xs text-muted-foreground">{currentUser?.email}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate('/settings')}>
              <User className="h-4 w-4 mr-2" /> Mon profil
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate('/settings')}>
              <Settings className="h-4 w-4 mr-2" /> Paramètres
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => { logout(); navigate('/'); }} className="text-destructive">
              <LogOut className="h-4 w-4 mr-2" /> Déconnexion
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
