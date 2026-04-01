import { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { getInitials } from '@/data/mockData';

export default function SettingsPage() {
  const { currentUser, currentWorkspace, updateUser, darkMode, toggleDarkMode } = useApp();
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [whatsapp, setWhatsapp] = useState(currentUser?.whatsapp || '');
  const [wsName, setWsName] = useState(currentWorkspace.name);
  const [wsColor, setWsColor] = useState(currentWorkspace.color);
  const [emailNotif, setEmailNotif] = useState(true);
  const [pushNotif, setPushNotif] = useState(true);
  const [waNotif, setWaNotif] = useState(false);
  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  const handleSaveProfile = () => {
    if (currentUser) {
      updateUser(currentUser.id, { name, email, phone, whatsapp });
    }
    toast.success('Profil mis à jour');
  };

  const handleSavePassword = () => {
    if (newPw !== confirmPw) { toast.error('Les mots de passe ne correspondent pas'); return; }
    toast.success('Mot de passe modifié');
    setOldPw(''); setNewPw(''); setConfirmPw('');
  };

  return (
    <div translate="no" className="notranslate max-w-3xl space-y-6 animate-fade-in">
      <h1 className="font-heading text-2xl font-bold text-foreground">Paramètres</h1>

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">Profil</TabsTrigger>
          <TabsTrigger value="workspace">Workspace</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="security">Sécurité</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6 mt-6">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary font-heading">
              {currentUser ? getInitials(currentUser.name) : '?'}
            </div>
            <Button variant="outline">Changer l'avatar</Button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Nom</Label><Input value={name} onChange={e => setName(e.target.value)} /></div>
            <div><Label>Email</Label><Input value={email} onChange={e => setEmail(e.target.value)} /></div>
            <div><Label>Téléphone</Label><Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+33 6 12 34 56 78" /></div>
            <div><Label>WhatsApp</Label><Input value={whatsapp} onChange={e => setWhatsapp(e.target.value)} placeholder="+33 6 12 34 56 78" /></div>
          </div>
          <Button onClick={handleSaveProfile}>Enregistrer</Button>
        </TabsContent>

        <TabsContent value="workspace" className="space-y-6 mt-6">
          <div><Label>Nom du workspace</Label><Input value={wsName} onChange={e => setWsName(e.target.value)} /></div>
          <div><Label>Couleur du thème</Label><input type="color" value={wsColor} onChange={e => setWsColor(e.target.value)} className="h-10 w-full rounded-lg cursor-pointer" /></div>
          <div><Label>Logo</Label><Button variant="outline">Changer le logo</Button></div>
          <Button onClick={() => toast.success('Workspace mis à jour')}>Enregistrer</Button>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6 mt-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div><p className="text-sm font-medium text-foreground">Notifications email</p><p className="text-xs text-muted-foreground">Recevoir les notifications par email</p></div>
              <Switch checked={emailNotif} onCheckedChange={setEmailNotif} />
            </div>
            <div className="flex items-center justify-between">
              <div><p className="text-sm font-medium text-foreground">Notifications push</p><p className="text-xs text-muted-foreground">Notifications dans le navigateur</p></div>
              <Switch checked={pushNotif} onCheckedChange={setPushNotif} />
            </div>
            <div className="flex items-center justify-between">
              <div><p className="text-sm font-medium text-foreground">Rappels WhatsApp</p><p className="text-xs text-muted-foreground">Recevoir les rappels de tâches sur WhatsApp</p></div>
              <Switch checked={waNotif} onCheckedChange={setWaNotif} />
            </div>
          </div>
          <Button onClick={() => toast.success('Notifications mises à jour')}>Enregistrer</Button>
        </TabsContent>

        <TabsContent value="security" className="space-y-6 mt-6">
          <div><Label>Ancien mot de passe</Label><Input type="password" value={oldPw} onChange={e => setOldPw(e.target.value)} /></div>
          <div><Label>Nouveau mot de passe</Label><Input type="password" value={newPw} onChange={e => setNewPw(e.target.value)} /></div>
          <div><Label>Confirmer</Label><Input type="password" value={confirmPw} onChange={e => setConfirmPw(e.target.value)} /></div>
          <Button onClick={handleSavePassword}>Changer le mot de passe</Button>
        </TabsContent>
      </Tabs>
    </div>
  );
}
