import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '@/contexts/AppContext';
import { getInitials, timeAgo } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { CustomDropdown } from '@/components/ui/custom-dropdown';
import { CustomMultiDropdown } from '@/components/ui/custom-multi-dropdown';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import {
  Send, Search, Users, MoreHorizontal, Phone, Video, Star,
  X, Paperclip, File, Download, Link, Palette, Lock, Unlock,
  Volume2, VolumeX, Share2, UserPlus, UserMinus, Trash2,
  LogOut, Shield, MessageSquare, Clock, Mail, Settings,
  ImageIcon, Reply, Forward, ArrowUpRight,
} from 'lucide-react';

interface Group {
  id: string;
  name: string;
  members: string[];
  createdAt: string;
}

interface ChatTheme {
  senderColor: string;
  receiverColor: string;
  background: string;
}

export default function InboxPage() {
  const { currentUser, users, messages, sendMessage } = useApp();

  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [newMsg, setNewMsg] = useState('');
  const [search, setSearch] = useState('');
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [groups, setGroups] = useState<Group[]>([
    { id: 'group1', name: 'Équipe Marketing', members: ['user2', 'user3', 'user4'], createdAt: new Date().toISOString() },
    { id: 'group2', name: 'Développement', members: ['user5', 'user6'], createdAt: new Date().toISOString() },
  ]);
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [addMemberModalOpen, setAddMemberModalOpen] = useState(false);
  const [memberToAdd, setMemberToAdd] = useState('');

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<string | null>(null);
  const [groupInfoModalOpen, setGroupInfoModalOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);

  const [themeModalOpen, setThemeModalOpen] = useState(false);
  const [groupThemeModalOpen, setGroupThemeModalOpen] = useState(false);
  const [chatThemes, setChatThemes] = useState<Record<string, ChatTheme>>({});
  const [pendingTheme, setPendingTheme] = useState<ChatTheme>({ senderColor: '#8B5CF6', receiverColor: '#F3F4F6', background: '' });

  const [mediaPanelOpen, setMediaPanelOpen] = useState(false);
  const [groupMediaPanelOpen, setGroupMediaPanelOpen] = useState(false);
  const [mediaTab, setMediaTab] = useState('medias');

  const [notifModalOpen, setNotifModalOpen] = useState(false);
  const [groupNotifModalOpen, setGroupNotifModalOpen] = useState(false);
  const [notifSettings, setNotifSettings] = useState<Record<string, boolean>>({});

  const [blockedUsers, setBlockedUsers] = useState<string[]>([]);
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [deleteChatModalOpen, setDeleteChatModalOpen] = useState(false);
  const [groupDeleteModalOpen, setGroupDeleteModalOpen] = useState(false);
  const [groupLeaveModalOpen, setGroupLeaveModalOpen] = useState(false);

  const [lockedChats, setLockedChats] = useState<Record<string, boolean>>({});
  const [importantMessages, setImportantMessages] = useState<Record<string, boolean>>({});
  const [importantModalOpen, setImportantModalOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchActive, setSearchActive] = useState(false);
  const [deletedChats, setDeletedChats] = useState<string[]>([]);

  // États pour les nouvelles fonctionnalités
  const [replyTo, setReplyTo] = useState<any>(null);
  const [deletedMessageIds, setDeletedMessageIds] = useState<string[]>([]);
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [selectedMessageToTransfer, setSelectedMessageToTransfer] = useState<any>(null);
  const [transferRecipient, setTransferRecipient] = useState<string>('');
  const [localFileMessages, setLocalFileMessages] = useState<Record<string, { fileUrl: string; fileName: string; fileSize: number; fileType: string }>>({});

  const otherUsers = users.filter(u => u.id !== currentUser?.id);
  const filteredUsers = otherUsers.filter(u => u.name.toLowerCase().includes(search.toLowerCase()));
  const filteredGroups = groups.filter(g => g.name.toLowerCase().includes(search.toLowerCase()));

  const isGroup = (id: string) => groups.some(g => g.id === id);

  const getConversation = (userId: string) => {
    if (!currentUser) return [];
    if (deletedChats.includes(userId)) return [];
    return messages
      .filter(m =>
        (m.senderId === currentUser.id && m.receiverId === userId) ||
        (m.senderId === userId && m.receiverId === currentUser.id)
      )
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  };

  const getLastMessage = (userId: string) => {
    const conv = getConversation(userId);
    return conv[conv.length - 1];
  };

  const getCurrentTheme = (): ChatTheme => {
    if (!selectedUser) return { senderColor: '#8B5CF6', receiverColor: '#F3F4F6', background: '' };
    return chatThemes[selectedUser] || { senderColor: '#8B5CF6', receiverColor: '#F3F4F6', background: '' };
  };

  const selectedConv = selectedUser ? getConversation(selectedUser).filter(m => !deletedMessageIds.includes(m.id)) : [];
  const selectedUserObj = users.find(u => u.id === selectedUser);
  const selectedGroupObj = groups.find(g => g.id === selectedUser);
  const currentTheme = getCurrentTheme();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedConv.length]);

  const handleSend = () => {
    if ((!newMsg.trim() && !attachedFile) || !selectedUser) return;
    if (!isGroup(selectedUser) && blockedUsers.includes(selectedUser)) return;

    if (attachedFile) {
      // Convertir le fichier en base64 puis envoyer
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        const msgId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        let messageText = newMsg.trim();
        if (replyTo) {
          const replyText = replyTo.fileUrl ? `[Fichier: ${replyTo.fileName || 'Document'}]` : replyTo.text;
          messageText = `> ${replyText}\n${messageText}`;
        }

        // Stocker le fichier localement avec l'ID du message
        setLocalFileMessages(prev => ({
          ...prev,
          [msgId]: {
            fileUrl: base64,
            fileName: attachedFile.name,
            fileSize: attachedFile.size,
            fileType: attachedFile.type,
          }
        }));

        // Envoyer le message avec un marqueur d'ID
        sendMessage(selectedUser, `__FILE__${msgId}__${messageText}`);
        setNewMsg('');
        setAttachedFile(null);
        setReplyTo(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
      };
      reader.readAsDataURL(attachedFile);
    } else {
      try {
        let messageText = newMsg.trim();
        if (replyTo) {
          const replyText = replyTo.fileUrl ? `[Fichier: ${replyTo.fileName || 'Document'}]` : replyTo.text;
          messageText = `> ${replyText}\n${messageText}`;
        }
        sendMessage(selectedUser, messageText);
        setNewMsg('');
        setReplyTo(null);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setAttachedFile(file);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const downloadFile = (fileUrl: string, fileName: string) => {
  const link = document.createElement('a');
  link.href = fileUrl;
  link.download = fileName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    document.body.removeChild(link);
  }, 100);
};

  const handleCreateGroup = () => {
    if (!groupName.trim() || selectedMembers.length === 0) return;
    const newGroup: Group = {
      id: `group_${Date.now()}`,
      name: groupName.trim(),
      members: selectedMembers,
      createdAt: new Date().toISOString(),
    };
    setGroups(prev => [...prev, newGroup]);
    setGroupModalOpen(false);
    setGroupName('');
    setSelectedMembers([]);
  };

  const handleAddMemberToGroup = () => {
    if (!selectedGroup || !memberToAdd) return;
    setGroups(prev => prev.map(g =>
      g.id === selectedGroup
        ? { ...g, members: g.members.includes(memberToAdd) ? g.members : [...g.members, memberToAdd] }
        : g
    ));
    setMemberToAdd('');
    setAddMemberModalOpen(false);
  };

  const handleApplyTheme = () => {
    if (!selectedUser) return;
    setChatThemes(prev => ({ ...prev, [selectedUser]: pendingTheme }));
    setThemeModalOpen(false);
    setGroupThemeModalOpen(false);
  };

  const openTheme = (forGroup = false) => {
    if (!selectedUser) return;
    setPendingTheme(chatThemes[selectedUser] || { senderColor: '#8B5CF6', receiverColor: '#F3F4F6', background: '' });
    if (forGroup) {
      setGroupThemeModalOpen(true);
    } else {
      setThemeModalOpen(true);
    }
  };

  // Fonctions pour les nouvelles fonctionnalités
  const handleReply = (message: any) => {
    setReplyTo(message);
  };

  const handleTransfer = (message: any) => {
    setSelectedMessageToTransfer(message);
    setTransferModalOpen(true);
  };

  const handleTransferMessage = () => {
    if (!selectedMessageToTransfer || !transferRecipient) return;
    const transferText = `Transféré : ${selectedMessageToTransfer.fileUrl ? `[Fichier: ${selectedMessageToTransfer.fileName || 'Document'}]` : selectedMessageToTransfer.text}`;
    sendMessage(transferRecipient, transferText);
    toast.success('Message transféré avec succès');
    setTransferModalOpen(false);
    setSelectedMessageToTransfer(null);
    setTransferRecipient('');
  };

  const handleDeleteMessage = (messageId: string) => {
    setDeletedMessageIds(prev => [...prev, messageId]);
    toast.success('Message supprimé');
  };

  const checkIsImportant = (messageId: string) => {
    const key = `${selectedUser}_${messageId}`;
    return !!importantMessages[key];
  };

  const handleToggleImportant = (messageId: string) => {
    const key = `${selectedUser}_${messageId}`;
    setImportantMessages(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleDeleteChat = () => {
    if (!selectedUser) return;
    setDeletedChats(prev => [...prev, selectedUser]);
    setDeleteChatModalOpen(false);
    setProfileModalOpen(false);
    setSelectedUser(null);
  };

  const handleBlockUser = () => {
    const target = selectedProfile || selectedUser;
    if (!target) return;
    if (blockedUsers.includes(target)) {
      setBlockedUsers(prev => prev.filter(id => id !== target));
    } else {
      setBlockedUsers(prev => [...prev, target]);
      if (selectedUser === target) setSelectedUser(null);
    }
    setBlockModalOpen(false);
    setProfileModalOpen(false);
  };

  const handleLeaveGroup = () => {
    if (!selectedGroup || !currentUser) return;
    setGroups(prev => prev.map(g =>
      g.id === selectedGroup
        ? { ...g, members: g.members.filter(m => m !== currentUser.id) }
        : g
    ));
    setGroupLeaveModalOpen(false);
    setGroupInfoModalOpen(false);
    if (selectedUser === selectedGroup) setSelectedUser(null);
    setSelectedGroup(null);
  };

  const handleDeleteGroup = () => {
    if (!selectedGroup) return;
    setDeletedChats(prev => [...prev, selectedGroup]);
    setGroupDeleteModalOpen(false);
    setGroupInfoModalOpen(false);
    if (selectedUser === selectedGroup) setSelectedUser(null);
    setSelectedGroup(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'busy': return 'bg-orange-500';
      case 'away': return 'bg-yellow-500';
      default: return 'bg-gray-400';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'Disponible';
      case 'busy': return 'Occupé';
      case 'away': return 'Absent';
      default: return 'Hors ligne';
    }
  };

  const displayedConv = searchActive && searchQuery.trim()
    ? selectedConv.filter(m => m.text.toLowerCase().includes(searchQuery.toLowerCase()))
    : selectedConv;

  const senderColors = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#6366F1', '#14B8A6'];
  const receiverColors = ['#F3F4F6', '#FEF3C7', '#DBEAFE', '#E0E7FF', '#F3E8FF', '#FCE7F3', '#D1FAE5', '#FED7AA'];
  const bgImages = ['', 'https://picsum.photos/800/600?random=1', 'https://picsum.photos/800/600?random=2', 'https://picsum.photos/800/600?random=3'];

  const ThemePanel = ({ onApply, onClose }: { onApply: () => void; onClose: () => void }) => (
    <div className="space-y-5">
      <div>
        <Label className="mb-2 block">Couleur de vos messages</Label>
        <div className="flex flex-wrap gap-2">
          {senderColors.map(c => (
            <button key={c} onClick={() => setPendingTheme(prev => ({ ...prev, senderColor: c }))}
              className={cn('h-8 w-8 rounded-full border-2 transition-all', pendingTheme.senderColor === c ? 'border-primary scale-110' : 'border-transparent')}
              style={{ backgroundColor: c }} />
          ))}
        </div>
      </div>
      <div>
        <Label className="mb-2 block">Couleur des messages reçus</Label>
        <div className="flex flex-wrap gap-2">
          {receiverColors.map(c => (
            <button key={c} onClick={() => setPendingTheme(prev => ({ ...prev, receiverColor: c }))}
              className={cn('h-8 w-8 rounded-full border-2 transition-all', pendingTheme.receiverColor === c ? 'border-primary scale-110' : 'border-transparent')}
              style={{ backgroundColor: c }} />
          ))}
        </div>
      </div>
      <div>
        <Label className="mb-2 block">Arrière-plan</Label>
        <div className="flex gap-2">
          {bgImages.map((bg, i) => (
            <button key={i} onClick={() => setPendingTheme(prev => ({ ...prev, background: bg }))}
              className={cn('h-12 w-16 rounded-lg border-2 overflow-hidden transition-all', pendingTheme.background === bg ? 'border-primary scale-105' : 'border-border')}>
              {bg
                ? <img src={bg} className="w-full h-full object-cover" alt="" />
                : <div className="w-full h-full bg-muted flex items-center justify-center text-[10px] text-muted-foreground">Aucun</div>
              }
            </button>
          ))}
        </div>
      </div>
      <div className="border rounded-lg p-3 space-y-2" style={{ backgroundImage: pendingTheme.background ? `url(${pendingTheme.background})` : 'none', backgroundSize: 'cover' }}>
        <div className="flex justify-end">
          <div className="rounded-2xl rounded-br-md px-3 py-2 text-white text-sm" style={{ backgroundColor: pendingTheme.senderColor }}>Message envoyé</div>
        </div>
        <div className="flex justify-start">
          <div className="rounded-2xl rounded-bl-md px-3 py-2 text-sm" style={{ backgroundColor: pendingTheme.receiverColor }}>Message reçu</div>
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>Annuler</Button>
        <Button onClick={onApply}>Appliquer</Button>
      </DialogFooter>
    </div>
  );

  return (
    <div translate="no" className="notranslate flex h-[calc(100vh-8rem)] rounded-xl border border-border overflow-hidden bg-card">

      {/* LEFT */}
      <div className="w-80 border-r border-border flex flex-col shrink-0">
        <div className="p-4 border-b border-border space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-foreground text-lg">Messages</h2>
            <Button size="sm" onClick={() => setGroupModalOpen(true)} className="h-8 px-3 text-xs">
              <Users className="h-3 w-3 mr-1" />Nouveau groupe
            </Button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher..." className="pl-10 h-9 bg-muted/50 border-0" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filteredGroups.map(group => (
            <button key={group.id} onClick={() => setSelectedUser(group.id)}
              className={cn('w-full flex items-center gap-3 p-4 text-left transition-colors border-b border-border/30', selectedUser === group.id ? 'bg-primary/5' : 'hover:bg-muted/50')}>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 shrink-0">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium truncate">{group.name}</span>
                  <span className="text-[10px] text-muted-foreground">{group.members.length} membres</span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">Groupe</p>
              </div>
            </button>
          ))}
          {filteredUsers.map(u => {
            const last = getLastMessage(u.id);
            return (
              <button key={u.id} onClick={() => setSelectedUser(u.id)}
                className={cn('w-full flex items-center gap-3 p-4 text-left transition-colors border-b border-border/30', selectedUser === u.id ? 'bg-primary/5' : 'hover:bg-muted/50')}>
                <div className="relative shrink-0">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={u.avatar} />
                    <AvatarFallback className="text-sm font-bold bg-primary/10 text-primary">{getInitials(u.name)}</AvatarFallback>
                  </Avatar>
                  <div className={cn('absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-card', getStatusColor(u.status))} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium truncate">{u.name}</span>
                    {last && <span className="text-[10px] text-muted-foreground shrink-0 ml-1">{timeAgo(last.timestamp)}</span>}
                  </div>
                  {last
                    ? <p className="text-xs text-muted-foreground truncate mt-0.5">{last.text}</p>
                    : <p className="text-xs text-muted-foreground mt-0.5">{getStatusText(u.status)}</p>
                  }
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex-1 flex flex-col min-w-0">
        {selectedUser && (selectedUserObj || selectedGroupObj) ? (
          <>
            {/* Header */}
            <div className="flex items-center gap-3 p-4 border-b border-border shrink-0">
              <button className="flex items-center gap-3 flex-1 text-left" onClick={() => {
                if (isGroup(selectedUser)) { setSelectedGroup(selectedUser); setGroupInfoModalOpen(true); }
                else if (selectedUserObj) { setSelectedProfile(selectedUserObj.id); setProfileModalOpen(true); }
              }}>
                {selectedGroupObj
                  ? <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0"><Users className="h-5 w-5 text-primary" /></div>
                  : <div className="relative shrink-0">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={selectedUserObj?.avatar} />
                        <AvatarFallback className="text-sm font-bold bg-primary/10 text-primary">{getInitials(selectedUserObj?.name || '')}</AvatarFallback>
                      </Avatar>
                      <div className={cn('absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-card', getStatusColor(selectedUserObj?.status || ''))} />
                    </div>
                }
                <div>
                  <div className="font-semibold text-sm">{selectedGroupObj ? selectedGroupObj.name : selectedUserObj?.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {selectedGroupObj ? `${selectedGroupObj.members.length} membres` : getStatusText(selectedUserObj?.status || '')}
                  </div>
                </div>
              </button>

              {searchActive && (
                <div className="flex items-center gap-2">
                  <Input autoFocus value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Rechercher dans la conversation..." className="h-8 w-52 text-sm" />
                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { setSearchActive(false); setSearchQuery(''); }}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {isGroup(selectedUser) ? (
                    <>
                      <DropdownMenuItem onClick={() => { setSelectedGroup(selectedUser); setGroupInfoModalOpen(true); }}>
                        <Settings className="h-4 w-4 mr-2" />Infos du groupe
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setSearchActive(true)}>
                        <Search className="h-4 w-4 mr-2" />Rechercher
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => { setSelectedGroup(selectedUser); setGroupLeaveModalOpen(true); }} className="text-destructive">
                        <LogOut className="h-4 w-4 mr-2" />Quitter le groupe
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuItem onClick={() => { setSelectedProfile(selectedUser); setProfileModalOpen(true); }}>
                        <Users className="h-4 w-4 mr-2" />Voir le profil
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setSearchActive(true)}>
                        <Search className="h-4 w-4 mr-2" />Rechercher
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setNotifModalOpen(true)}>
                        <Volume2 className="h-4 w-4 mr-2" />Notifications
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => { setSelectedProfile(selectedUser); setBlockModalOpen(true); }} className="text-destructive">
                        <UserMinus className="h-4 w-4 mr-2" />{blockedUsers.includes(selectedUser) ? 'Débloquer' : 'Bloquer'}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setDeleteChatModalOpen(true)} className="text-destructive">
                        <Trash2 className="h-4 w-4 mr-2" />Supprimer la conversation
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3"
              style={{ backgroundImage: currentTheme.background ? `url(${currentTheme.background})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }}>
              {searchActive && searchQuery && (
                <div className="p-2 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800 mb-2">
                  {displayedConv.length} résultat(s) pour "{searchQuery}"
                </div>
              )}
              {displayedConv.map(m => {
                const isMine = m.senderId === currentUser?.id;
                const msgIsImportant = checkIsImportant(m.id);

                // Détecter fichier local
                const isFileMsg = m.text?.startsWith('__FILE__');
                let fileData: { fileUrl: string; fileName: string; fileSize: number; fileType: string } | null = null;
                let cleanText = m.text || '';
                if (isFileMsg) {
                  const match = m.text.match(/^__FILE__(msg_\w+)__([\s\S]*)/);
                  if (match) {
                    fileData = localFileMessages[match[1]] || null;
                    cleanText = match[2] || '';
                  }
                }

                const msgForMenu = { ...m, text: cleanText, ...(fileData || {}) };

                return (
                  <div key={m.id} className={cn('flex group items-end gap-1', isMine ? 'justify-end' : 'justify-start')}>

                    {/* Bouton "..." à gauche pour messages reçus */}
                    {!isMine && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity mb-1 shrink-0">
                            <MoreHorizontal className="h-3 w-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                          <DropdownMenuItem onClick={() => handleReply(msgForMenu)}>
                            <Reply className="h-4 w-4 mr-2" />Répondre
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleTransfer(msgForMenu)}>
                            <Forward className="h-4 w-4 mr-2" />Transférer
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleToggleImportant(m.id)}>
                            <Star className="h-4 w-4 mr-2" />
                            {msgIsImportant ? 'Non important' : 'Important'}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDeleteMessage(m.id)} className="text-destructive">
                            <Trash2 className="h-4 w-4 mr-2" />Supprimer
                          </DropdownMenuItem>
                          {fileData && (
                            <DropdownMenuItem onClick={() => downloadFile(fileData!.fileUrl, fileData!.fileName)}>
                              <Download className="h-4 w-4 mr-2" />Télécharger
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}

                    <div
                      data-message-id={m.id}
                      className={cn('max-w-xs lg:max-w-sm rounded-2xl px-4 py-2.5 relative',
                        isMine ? 'rounded-br-md' : 'rounded-bl-md',
                        msgIsImportant && 'ring-2 ring-yellow-400')}
                      style={{ backgroundColor: isMine ? currentTheme.senderColor : currentTheme.receiverColor, color: isMine ? '#FFFFFF' : '#111111' }}
                      onDoubleClick={() => handleToggleImportant(m.id)}
                    >
                      {msgIsImportant && <Star className="absolute -top-2 -right-2 h-4 w-4 text-yellow-500 fill-yellow-500" />}

                      {/* Texte avec support citation */}
                      {cleanText && (
                        <div className="text-sm break-words">
                          {cleanText.startsWith('>') ? (
                            <>
                              <div className="bg-black/10 rounded p-2 mb-2 text-xs italic border-l-2 border-current/30">
                                {cleanText.split('\n').slice(0, -1).join('\n').replace(/^> /, '')}
                              </div>
                              <p>{cleanText.split('\n').slice(-1)[0]}</p>
                            </>
                          ) : (
                            <p>{cleanText}</p>
                          )}
                        </div>
                      )}

                      {/* Fichier joint */}
                      {fileData && (
                        <div className="mt-2">
                          {fileData.fileType.startsWith('image/') ? (
                            <img
                              src={fileData.fileUrl}
                              alt={fileData.fileName}
                              className="max-w-full h-auto rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                              onClick={() => downloadFile(fileData!.fileUrl, fileData!.fileName)}
                            />
                          ) : (
                            <div className="flex items-center gap-2 p-2 bg-black/10 rounded-lg">
                              <File className="h-7 w-7 shrink-0" />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium truncate">{fileData.fileName}</p>
                                <p className="text-[10px] opacity-70">{formatFileSize(fileData.fileSize)}</p>
                              </div>
                              <Button
                                size="sm"
                                variant="secondary"
                                className="h-7 text-xs shrink-0"
                                onClick={() => downloadFile(fileData!.fileUrl, fileData!.fileName)}
                              >
                                <Download className="h-3 w-3 mr-1" />DL
                              </Button>
                            </div>
                          )}
                        </div>
                      )}

                      <p className={cn('text-[10px] mt-1', isMine ? 'text-white/60' : 'text-black/40')}>
                        {new Date(m.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>

                    {/* Bouton "..." à droite pour mes messages */}
                    {isMine && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity mb-1 shrink-0">
                            <MoreHorizontal className="h-3 w-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleReply(msgForMenu)}>
                            <Reply className="h-4 w-4 mr-2" />Répondre
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleTransfer(msgForMenu)}>
                            <Forward className="h-4 w-4 mr-2" />Transférer
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleToggleImportant(m.id)}>
                            <Star className="h-4 w-4 mr-2" />
                            {msgIsImportant ? 'Non important' : 'Important'}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDeleteMessage(m.id)} className="text-destructive">
                            <Trash2 className="h-4 w-4 mr-2" />Supprimer
                          </DropdownMenuItem>
                          {fileData && (
                            <DropdownMenuItem onClick={() => downloadFile(fileData!.fileUrl, fileData!.fileName)}>
                              <Download className="h-4 w-4 mr-2" />Télécharger
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                );
              })}
              {selectedConv.length === 0 && (
                <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
                  Aucun message. Commencez la conversation !
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {!isGroup(selectedUser) && blockedUsers.includes(selectedUser) && (
              <div className="p-3 bg-destructive/10 text-destructive text-sm text-center border-t border-border">
                Vous avez bloqué cet utilisateur.{' '}
                <button className="underline" onClick={() => setBlockedUsers(prev => prev.filter(id => id !== selectedUser))}>Débloquer</button>
              </div>
            )}

            {attachedFile && (
              <div className="px-4 pt-2 shrink-0">
                <div className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                  <File className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm truncate flex-1">{attachedFile.name}</span>
                  <span className="text-xs text-muted-foreground">{formatFileSize(attachedFile.size)}</span>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setAttachedFile(null)}><X className="h-3 w-3" /></Button>
                </div>
              </div>
            )}

            {/* Reply bar */}
            {replyTo && (
              <div className="flex items-center gap-2 p-3 bg-muted/50 border-t border-border">
                <Reply className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-muted-foreground truncate">
                    Réponse à : {replyTo.fileUrl ? `[Fichier: ${replyTo.fileName || 'Document'}]` : replyTo.text}
                  </p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setReplyTo(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}

            {/* Input */}
            <div className="flex items-center gap-2 p-4 border-t border-border shrink-0">
              <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileSelect} />
              <Button size="icon" variant="ghost" onClick={() => fileInputRef.current?.click()}><Paperclip className="h-4 w-4" /></Button>
              <Input value={newMsg} onChange={e => setNewMsg(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
                placeholder="Votre message..." className="flex-1"
                disabled={!isGroup(selectedUser) && blockedUsers.includes(selectedUser)} />
              <Button size="icon" onClick={handleSend} disabled={(!newMsg.trim() && !attachedFile)}><Send className="h-4 w-4" /></Button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center flex-col gap-3 text-center p-8">
            <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center">
              <MessageSquare className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-foreground">Sélectionnez une conversation</h3>
            <p className="text-sm text-muted-foreground">Choisissez un contact ou un groupe pour commencer</p>
          </div>
        )}
      </div>

      {/* ── Créer un groupe ── */}
      <Dialog open={groupModalOpen} onOpenChange={setGroupModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Créer un nouveau groupe</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nom du groupe</Label>
              <Input value={groupName} onChange={e => setGroupName(e.target.value)} placeholder="Nom du groupe..." />
            </div>
            <div>
              <Label>Ajouter des membres</Label>
              <CustomMultiDropdown
                value={selectedMembers}
                onValueChange={setSelectedMembers}
                placeholder="Sélectionner des membres..."
                options={otherUsers.map((u) => ({
                  id: u.id,
                  name: u.name,
                  avatar: u.avatar
                }))}
                className="mt-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setGroupModalOpen(false)}>Annuler</Button>
            <Button onClick={handleCreateGroup} disabled={!groupName.trim() || selectedMembers.length === 0}>Créer le groupe</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Profil contact ── */}
      <Dialog open={profileModalOpen} onOpenChange={setProfileModalOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Profil du contact</DialogTitle></DialogHeader>
          {selectedProfile && (() => {
            const profile = users.find(u => u.id === selectedProfile);
            if (!profile) return null;
            return (
              <div className="space-y-4">
                <div className="text-center space-y-2">
                  <Avatar className="h-20 w-20 mx-auto">
                    <AvatarImage src={profile.avatar} />
                    <AvatarFallback className="text-2xl">{getInitials(profile.name)}</AvatarFallback>
                  </Avatar>
                  <h2 className="text-xl font-bold">{profile.name}</h2>
                  <Badge variant="outline">{getStatusText(profile.status)}</Badge>
                  {profile.email && (
                    <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                      <Mail className="h-4 w-4" /><span>{profile.email}</span>
                    </div>
                  )}
                </div>
                <div className="flex justify-center gap-3">
                  <Button size="sm"><Phone className="h-4 w-4 mr-1" />Audio</Button>
                  <Button size="sm"><Video className="h-4 w-4 mr-1" />Vidéo</Button>
                  <Button size="sm" variant="outline" onClick={() => { setSearchActive(true); setProfileModalOpen(false); }}>
                    <Search className="h-4 w-4 mr-1" />Rechercher
                  </Button>
                </div>
                <div className="space-y-2">
                  <Button variant="outline" className="w-full justify-between" onClick={() => { setMediaPanelOpen(true); setProfileModalOpen(false); }}>
                    <span className="flex items-center gap-2"><ImageIcon className="h-4 w-4" />Médias, liens et documents</span><span>→</span>
                  </Button>
                  <Button variant="outline" className="w-full justify-between" onClick={() => { setImportantModalOpen(true); setProfileModalOpen(false); }}>
                    <span className="flex items-center gap-2"><Star className="h-4 w-4" />Messages importants</span><span>→</span>
                  </Button>
                  <Button variant="outline" className="w-full justify-between" onClick={() => setNotifModalOpen(true)}>
                    <span className="flex items-center gap-2"><Volume2 className="h-4 w-4" />Notifications</span><span>→</span>
                  </Button>
                  <Button variant="outline" className="w-full justify-between" onClick={() => { openTheme(false); setProfileModalOpen(false); }}>
                    <span className="flex items-center gap-2"><Palette className="h-4 w-4" />Thème de la discussion</span><span>→</span>
                  </Button>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <span className="flex items-center gap-2">
                      {lockedChats[selectedProfile] ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                      Verrouiller la discussion
                    </span>
                    <Switch checked={!!lockedChats[selectedProfile]} onCheckedChange={v => setLockedChats(prev => ({ ...prev, [selectedProfile]: v }))} />
                  </div>
                  <Button variant="outline" className="w-full justify-between" onClick={() => { setSelectedMembers([selectedProfile]); setGroupModalOpen(true); setProfileModalOpen(false); }}>
                    <span className="flex items-center gap-2"><UserPlus className="h-4 w-4" />Créer un groupe avec cette personne</span><span>→</span>
                  </Button>
                  <Button variant="destructive" className="w-full justify-between" onClick={() => setDeleteChatModalOpen(true)}>
                    <span className="flex items-center gap-2"><Trash2 className="h-4 w-4" />Effacer la discussion</span><span>→</span>
                  </Button>
                  <Button variant="destructive" className="w-full justify-between" onClick={() => setBlockModalOpen(true)}>
                    <span className="flex items-center gap-2"><UserMinus className="h-4 w-4" />{blockedUsers.includes(selectedProfile) ? 'Débloquer' : 'Bloquer'}</span><span>→</span>
                  </Button>
                </div>
              </div>
            );
          })()}
          <DialogFooter>
            <Button variant="outline" onClick={() => setProfileModalOpen(false)}>Fermer</Button>
            <Button onClick={() => { if (selectedProfile) setSelectedUser(selectedProfile); setProfileModalOpen(false); }}>Envoyer un message</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Info groupe ── */}
      <Dialog open={groupInfoModalOpen} onOpenChange={setGroupInfoModalOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Informations du groupe</DialogTitle></DialogHeader>
          {selectedGroup && (() => {
            const group = groups.find(g => g.id === selectedGroup);
            if (!group) return null;
            const availableToAdd = otherUsers.filter(u => !group.members.includes(u.id));
            return (
              <div className="space-y-4">
                <div className="text-center space-y-2">
                  <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                    <Users className="h-10 w-10 text-primary" />
                  </div>
                  <h2 className="text-xl font-bold">{group.name}</h2>
                  <p className="text-sm text-muted-foreground">{group.members.length} membres</p>
                </div>
                <div className="flex justify-center gap-3">
                  <Button size="sm"><Phone className="h-4 w-4 mr-1" />Audio</Button>
                  <Button size="sm"><Video className="h-4 w-4 mr-1" />Vidéo</Button>
                  <Button size="sm" variant="outline" onClick={() => { setSearchActive(true); setGroupInfoModalOpen(false); }}>
                    <Search className="h-4 w-4 mr-1" />Rechercher
                  </Button>
                </div>
                <div className="space-y-2">
                  <Button variant="outline" className="w-full justify-between" onClick={() => { setGroupMediaPanelOpen(true); setGroupInfoModalOpen(false); }}>
                    <span className="flex items-center gap-2"><ImageIcon className="h-4 w-4" />Médias, liens et documents</span><span>→</span>
                  </Button>
                  <Button variant="outline" className="w-full justify-between" onClick={() => { openTheme(true); setGroupInfoModalOpen(false); }}>
                    <span className="flex items-center gap-2"><Palette className="h-4 w-4" />Thème de la discussion</span><span>→</span>
                  </Button>
                  <Button variant="outline" className="w-full justify-between" onClick={() => setGroupNotifModalOpen(true)}>
                    <span className="flex items-center gap-2"><Volume2 className="h-4 w-4" />Notifications</span><span>→</span>
                  </Button>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>Membres ({group.members.length})</Label>
                    {availableToAdd.length > 0 && (
                      <Button size="sm" variant="outline" onClick={() => setAddMemberModalOpen(true)}>
                        <UserPlus className="h-3 w-3 mr-1" />Ajouter
                      </Button>
                    )}
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {group.members.map(memberId => {
                      const member = users.find(u => u.id === memberId);
                      if (!member) return null;
                      const isAdmin = memberId === group.members[0];
                      return (
                        <div key={memberId} className="flex items-center justify-between p-2 border rounded-lg">
                          <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={member.avatar} />
                              <AvatarFallback className="text-xs">{getInitials(member.name)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="text-sm font-medium flex items-center gap-1">
                                {member.name}
                                {isAdmin && <Badge className="text-[10px] px-1 py-0 h-4">Admin</Badge>}
                              </div>
                              <div className="text-xs text-muted-foreground">{getStatusText(member.status)}</div>
                            </div>
                          </div>
                          {memberId !== currentUser?.id && (
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:bg-destructive/10"
                              onClick={() => setGroups(prev => prev.map(g => g.id === selectedGroup ? { ...g, members: g.members.filter(m => m !== memberId) } : g))}>
                              <UserMinus className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="space-y-2 pt-2 border-t">
                  <Button variant="destructive" className="w-full" onClick={() => setGroupDeleteModalOpen(true)}>
                    <Trash2 className="h-4 w-4 mr-2" />Effacer la discussion
                  </Button>
                  <Button variant="destructive" className="w-full" onClick={() => setGroupLeaveModalOpen(true)}>
                    <LogOut className="h-4 w-4 mr-2" />Quitter le groupe
                  </Button>
                </div>
              </div>
            );
          })()}
          <DialogFooter><Button variant="outline" onClick={() => setGroupInfoModalOpen(false)}>Fermer</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Ajouter membre groupe ── */}
      <Dialog open={addMemberModalOpen} onOpenChange={setAddMemberModalOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Ajouter un membre</DialogTitle></DialogHeader>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {selectedGroup && groups.find(g => g.id === selectedGroup) && otherUsers
              .filter(u => !groups.find(g => g.id === selectedGroup)!.members.includes(u.id))
              .map(u => (
                <button key={u.id} onClick={() => setMemberToAdd(u.id)}
                  className={cn('w-full flex items-center gap-3 p-3 border rounded-lg text-left transition-colors', memberToAdd === u.id ? 'border-primary bg-primary/5' : 'hover:bg-muted/50')}>
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={u.avatar} />
                    <AvatarFallback className="text-xs">{getInitials(u.name)}</AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium">{u.name}</span>
                </button>
              ))
            }
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddMemberModalOpen(false)}>Annuler</Button>
            <Button onClick={handleAddMemberToGroup} disabled={!memberToAdd}>Ajouter</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Thème contact ── */}
      <Dialog open={themeModalOpen} onOpenChange={setThemeModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Thème de la discussion</DialogTitle></DialogHeader>
          <ThemePanel onApply={handleApplyTheme} onClose={() => setThemeModalOpen(false)} />
        </DialogContent>
      </Dialog>

      {/* ── Thème groupe ── */}
      <Dialog open={groupThemeModalOpen} onOpenChange={setGroupThemeModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Thème du groupe</DialogTitle></DialogHeader>
          <ThemePanel onApply={handleApplyTheme} onClose={() => setGroupThemeModalOpen(false)} />
        </DialogContent>
      </Dialog>

      {/* ── Médias contact ── */}
      <Dialog open={mediaPanelOpen} onOpenChange={setMediaPanelOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Médias, liens et documents</DialogTitle></DialogHeader>
          <Tabs value={mediaTab} onValueChange={setMediaTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="medias">Médias</TabsTrigger>
              <TabsTrigger value="links">Liens</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
            </TabsList>
            <TabsContent value="medias">
              <div className="grid grid-cols-3 gap-3 mt-3">
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} className="relative group aspect-square rounded-lg overflow-hidden bg-muted">
                    <img src={`https://picsum.photos/200/200?random=${i}`} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Button size="sm" variant="secondary" onClick={() => downloadFile(`https://picsum.photos/200/200?random=${i}`, `image_${i}.jpg`)}>
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
            <TabsContent value="links">
              <div className="space-y-2 mt-3">
                {['https://example.com/article', 'https://github.com/project'].map((link, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 border rounded-lg">
                    <Link className="h-4 w-4 text-muted-foreground shrink-0" />
                    <a href={link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm truncate flex-1">{link}</a>
                    <Button size="sm" variant="outline" onClick={() => window.open(link, '_blank')}>Ouvrir</Button>
                  </div>
                ))}
              </div>
            </TabsContent>
            <TabsContent value="documents">
              <div className="space-y-2 mt-3">
                {[{name:'Rapport.pdf',size:'2.3 MB',url:'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'}].map((doc, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 border rounded-lg">
                    <File className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">{doc.name}</div>
                      <div className="text-xs text-muted-foreground">{doc.size}</div>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => downloadFile(doc.url, doc.name)}>
                      <Download className="h-4 w-4 mr-1" />Télécharger
                    </Button>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
          <DialogFooter><Button variant="outline" onClick={() => setMediaPanelOpen(false)}>Fermer</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Médias groupe ── */}
      <Dialog open={groupMediaPanelOpen} onOpenChange={setGroupMediaPanelOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Médias du groupe</DialogTitle></DialogHeader>
          <Tabs defaultValue="medias">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="medias">Médias</TabsTrigger>
              <TabsTrigger value="links">Liens</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
            </TabsList>
            <TabsContent value="medias">
              <div className="grid grid-cols-3 gap-3 mt-3">
                {[7,8,9,10,11,12].map(i => (
                  <div key={i} className="relative group aspect-square rounded-lg overflow-hidden bg-muted">
                    <img src={`https://picsum.photos/200/200?random=${i}`} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Button size="sm" variant="secondary" onClick={() => downloadFile(`https://picsum.photos/200/200?random=${i}`, `image_${i}.jpg`)}>
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
            <TabsContent value="links">
              <div className="space-y-2 mt-3">
                {['https://example.com/groupe'].map((link, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 border rounded-lg">
                    <Link className="h-4 w-4 text-muted-foreground shrink-0" />
                    <a href={link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm truncate flex-1">{link}</a>
                    <Button size="sm" variant="outline">Ouvrir</Button>
                  </div>
                ))}
              </div>
            </TabsContent>
            <TabsContent value="documents">
              <div className="space-y-2 mt-3">
                {[{name:'Rapport_Groupe.pdf',size:'3.5 MB',url:'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'}].map((doc, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 border rounded-lg">
                    <File className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">{doc.name}</div>
                      <div className="text-xs text-muted-foreground">{doc.size}</div>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => downloadFile(doc.url, doc.name)}>
                      <Download className="h-4 w-4 mr-1" />Télécharger
                    </Button>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
          <DialogFooter><Button variant="outline" onClick={() => setGroupMediaPanelOpen(false)}>Fermer</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Messages importants ── */}
      <Dialog open={importantModalOpen} onOpenChange={setImportantModalOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Messages importants</DialogTitle></DialogHeader>
          <div className="space-y-2">
            {selectedUser && selectedConv.filter(m => checkIsImportant(m.id)).map(m => (
              <div key={m.id} className="p-3 border rounded-lg bg-yellow-50 border-yellow-200 flex gap-2">
                <Star className="h-4 w-4 text-yellow-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm">{m.text}</p>
                  <p className="text-xs text-muted-foreground">{timeAgo(m.timestamp)}</p>
                </div>
              </div>
            ))}
            {(!selectedUser || !selectedConv.some(m => checkIsImportant(m.id))) && (
              <div className="text-center py-8 text-muted-foreground">
                <Star className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Aucun message important.<br />Double-cliquez sur un message pour le marquer.</p>
              </div>
            )}
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setImportantModalOpen(false)}>Fermer</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Notifications contact ── */}
      <Dialog open={notifModalOpen} onOpenChange={setNotifModalOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Notifications</DialogTitle></DialogHeader>
          <div className="space-y-3">
            {[{label:'Sonnerie activée', val: true},{label:'Mode silence', val: false}].map((opt, i) => (
              <div key={i} className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-muted/50"
                onClick={() => selectedUser && setNotifSettings(prev => ({ ...prev, [selectedUser]: opt.val }))}>
                <div className="flex items-center gap-2">
                  {opt.val ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                  <span className="text-sm">{opt.label}</span>
                </div>
                {selectedUser && notifSettings[selectedUser] === opt.val && <div className="h-2 w-2 rounded-full bg-primary" />}
              </div>
            ))}
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setNotifModalOpen(false)}>Fermer</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Notifications groupe ── */}
      <Dialog open={groupNotifModalOpen} onOpenChange={setGroupNotifModalOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Notifications du groupe</DialogTitle></DialogHeader>
          <div className="space-y-3">
            {[{label:'Sonnerie activée', val: true},{label:'Mode silence', val: false}].map((opt, i) => (
              <div key={i} className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-muted/50"
                onClick={() => selectedGroup && setNotifSettings(prev => ({ ...prev, [selectedGroup]: opt.val }))}>
                <div className="flex items-center gap-2">
                  {opt.val ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                  <span className="text-sm">{opt.label}</span>
                </div>
                {selectedGroup && notifSettings[selectedGroup] === opt.val && <div className="h-2 w-2 rounded-full bg-primary" />}
              </div>
            ))}
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setGroupNotifModalOpen(false)}>Fermer</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Bloquer ── */}
      <Dialog open={blockModalOpen} onOpenChange={setBlockModalOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{selectedProfile && blockedUsers.includes(selectedProfile) ? 'Débloquer' : 'Bloquer'} l'utilisateur</DialogTitle>
          </DialogHeader>
          <div className="text-center py-4">
            <UserMinus className="h-12 w-12 text-destructive mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              {users.find(u => u.id === (selectedProfile || selectedUser))?.name}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBlockModalOpen(false)}>Annuler</Button>
            <Button variant="destructive" onClick={handleBlockUser}>Confirmer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Effacer discussion ── */}
      <Dialog open={deleteChatModalOpen} onOpenChange={setDeleteChatModalOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Effacer la discussion</DialogTitle></DialogHeader>
          <div className="text-center py-4">
            <Trash2 className="h-12 w-12 text-destructive mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">Cette action supprimera tous les messages de cette conversation.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteChatModalOpen(false)}>Annuler</Button>
            <Button variant="destructive" onClick={handleDeleteChat}>Effacer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Effacer discussion groupe ── */}
      <Dialog open={groupDeleteModalOpen} onOpenChange={setGroupDeleteModalOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Effacer la discussion du groupe</DialogTitle></DialogHeader>
          <div className="text-center py-4">
            <Trash2 className="h-12 w-12 text-destructive mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">Cette action supprimera tous les messages de ce groupe.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setGroupDeleteModalOpen(false)}>Annuler</Button>
            <Button variant="destructive" onClick={handleDeleteGroup}>Effacer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Quitter le groupe ── */}
      <Dialog open={groupLeaveModalOpen} onOpenChange={setGroupLeaveModalOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Quitter le groupe</DialogTitle></DialogHeader>
          <div className="text-center py-4">
            <LogOut className="h-12 w-12 text-destructive mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              Voulez-vous quitter {groups.find(g => g.id === selectedGroup)?.name} ?
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setGroupLeaveModalOpen(false)}>Annuler</Button>
            <Button variant="destructive" onClick={handleLeaveGroup}>Quitter</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Transférer message ── */}
      <Dialog open={transferModalOpen} onOpenChange={setTransferModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Transférer le message</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Message à transférer :</Label>
              <div className="p-3 bg-muted rounded-lg mt-2">
                <p className="text-sm">
                  {selectedMessageToTransfer?.fileUrl 
                    ? `[Fichier: ${selectedMessageToTransfer.fileName || 'Document'}]` 
                    : selectedMessageToTransfer?.text}
                </p>
              </div>
            </div>
            
            <div>
              <Label>Destinataire :</Label>
              <CustomDropdown
                value={transferRecipient}
                onValueChange={setTransferRecipient}
                placeholder="Sélectionner un destinataire..."
                options={[
                  ...groups.map(group => ({
                    id: group.id,
                    name: group.name,
                    icon: <Users className="h-4 w-4" />
                  })),
                  ...otherUsers.map(user => ({
                    id: user.id,
                    name: user.name,
                    avatar: user.avatar
                  }))
                ]}
                className="mt-2"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setTransferModalOpen(false)}>
              Annuler
            </Button>
            <Button 
              onClick={handleTransferMessage}
              disabled={!transferRecipient}
            >
              Transférer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
