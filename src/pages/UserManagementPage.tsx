import { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { getInitials, roleLabels } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus, MoreHorizontal, Eye, Edit, Shield, Trash2, UserX, Users, UserCheck, Clock } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CustomDropdown } from '@/components/ui/custom-dropdown';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import type { UserRole } from '@/data/mockData';

const roleBadgeVariant: Record<UserRole, 'admin' | 'editor' | 'commenter' | 'reader'> = {
  super_admin: 'admin', editor: 'editor', commenter: 'commenter', reader: 'reader',
};

export default function UserManagementPage() {
  const { users, addUser, updateUser, deleteUser, departments } = useApp();
  const [modal, setModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('editor');
  const [dept, setDept] = useState('');
  const [filter, setFilter] = useState('all');

  const active = users.filter(u => u.status === 'active').length;
  const inactive = users.filter(u => u.status === 'inactive').length;
  const pending = users.filter(u => u.status === 'pending').length;

  const stats = [
    { label: 'Total', value: users.length, icon: Users, color: 'text-primary bg-primary/10' },
    { label: 'Actifs', value: active, icon: UserCheck, color: 'text-progress-high bg-progress-high/10' },
    { label: 'Inactifs', value: inactive, icon: UserX, color: 'text-muted-foreground bg-muted' },
    { label: 'En attente', value: pending, icon: Clock, color: 'text-accent bg-accent/10' },
  ];

  const filteredUsers = filter === 'all' ? users : users.filter(u => {
    if (filter === 'active') return u.status === 'active';
    if (filter === 'inactive') return u.status === 'inactive';
    return u.role === filter;
  });

  const handleCreate = () => {
    if (!name.trim() || !email.trim()) return;
    addUser({ name, email, avatar: '', role, department: dept, phone: '', whatsapp: '' });
    setModal(false);
    setName(''); setEmail(''); setPassword('');
  };

  return (
    <div translate="no" className="notranslate space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Gestion des Utilisateurs</h1>
          <p className="text-sm text-muted-foreground mt-1">Gérez les membres et leurs rôles</p>
        </div>
        <Button onClick={() => setModal(true)}><Plus className="h-4 w-4 mr-2" /> Créer un utilisateur</Button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className="font-heading text-2xl font-bold text-foreground mt-1">{s.value}</p>
              </div>
              <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl', s.color)}>
                <s.icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left text-xs font-semibold text-muted-foreground p-4">Utilisateur</th>
                <th className="text-left text-xs font-semibold text-muted-foreground p-4">Rôle</th>
                <th className="text-left text-xs font-semibold text-muted-foreground p-4">Département</th>
                <th className="text-left text-xs font-semibold text-muted-foreground p-4">Statut</th>
                <th className="text-left text-xs font-semibold text-muted-foreground p-4">Dernière activité</th>
                <th className="text-right text-xs font-semibold text-muted-foreground p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(u => {
                const deptObj = departments.find(d => d.id === u.department);
                return (
                  <tr key={u.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                          {getInitials(u.name)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{u.name}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <CustomDropdown
                        value={u.role}
                        onValueChange={(v) => updateUser(u.id, { role: v as UserRole })}
                        placeholder=""
                        options={Object.entries(roleLabels).map(([k, v]) => ({
                          id: k,
                          name: v
                        }))}
                        className="h-7 w-32 border-0 bg-transparent p-0"
                      />
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">{deptObj ? `${deptObj.icon} ${deptObj.name}` : '—'}</td>
                    <td className="p-4">
                      <span className={cn('text-xs font-medium px-2 py-1 rounded-full', u.status === 'active' ? 'bg-progress-high/10 text-progress-high' : 'bg-muted text-muted-foreground')}>
                        {u.status === 'active' ? 'Actif' : u.status === 'inactive' ? 'Inactif' : 'En attente'}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-muted-foreground">{new Date(u.lastActivity).toLocaleDateString('fr-FR')}</td>
                    <td className="p-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem><Eye className="h-4 w-4 mr-2" /> Voir activité</DropdownMenuItem>
                          <DropdownMenuItem><Edit className="h-4 w-4 mr-2" /> Modifier rôle</DropdownMenuItem>
                          <DropdownMenuItem><Shield className="h-4 w-4 mr-2" /> Bloquer</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => deleteUser(u.id)} className="text-destructive"><Trash2 className="h-4 w-4 mr-2" /> Supprimer</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      <Dialog open={modal} onOpenChange={setModal}>
        <DialogContent>
          <DialogHeader><DialogTitle>Créer un utilisateur</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Nom complet</Label><Input value={name} onChange={e => setName(e.target.value)} placeholder="Nom complet" /></div>
            <div><Label>Email</Label><Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="email@example.com" /></div>
            <div><Label>Mot de passe</Label><Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Rôle</Label>
                <CustomDropdown
                  value={role}
                  onValueChange={(v) => setRole(v as UserRole)}
                  placeholder="Sélectionner un rôle"
                  options={Object.entries(roleLabels).map(([k, v]) => ({
                    id: k,
                    name: v
                  }))}
                  className="mt-2"
                />
              </div>
              <div>
                <Label>Département</Label>
                <CustomDropdown
                  value={dept}
                  onValueChange={setDept}
                  placeholder="Choisir un département"
                  options={departments.map(d => ({
                    id: d.id,
                    name: d.name,
                    emoji: d.icon
                  }))}
                  className="mt-2"
                />
              </div>
            </div>
          </div>
          <DialogFooter><Button onClick={handleCreate}>Créer</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
