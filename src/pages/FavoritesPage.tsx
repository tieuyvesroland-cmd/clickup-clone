import { useApp } from '@/contexts/AppContext';
import { getProgressColor } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { MoreHorizontal, Star, Eye, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useState } from 'react';

export default function FavoritesPage() {
  const { getWorkspaceProjects, getProjectProgress, toggleFavorite } = useApp();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const projects = getWorkspaceProjects().filter(p => p.isFavorite);

  const filtered = projects.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div translate="no" className="notranslate space-y-6 animate-fade-in">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Favoris</h1>
        <p className="text-sm text-muted-foreground mt-1">Vos projets épinglés</p>
      </div>

      <div className="flex items-center gap-3">
        {['all', 'projects', 'tasks', 'spaces'].map(f => (
          <Button key={f} variant={filter === f ? 'default' : 'outline'} size="sm" onClick={() => setFilter(f)}>
            {{ all: 'Tout', projects: 'Projets', tasks: 'Tâches', spaces: 'Espaces' }[f]}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <Star className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="font-heading font-semibold text-foreground">Aucun favori</h3>
          <p className="text-sm text-muted-foreground mt-1">Ajoutez des projets en favoris pour les retrouver ici</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(p => {
            const progress = getProjectProgress(p.id);
            return (
              <div key={p.id} className="stat-card">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{p.emoji}</span>
                    <div>
                      <p className="font-heading font-semibold text-foreground">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{progress}% complété</p>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => toggleFavorite(p.id)}><Star className="h-4 w-4 mr-2" /> Retirer des favoris</DropdownMenuItem>
                      <DropdownMenuItem><Eye className="h-4 w-4 mr-2" /> Voir</DropdownMenuItem>
                      <DropdownMenuItem><Share2 className="h-4 w-4 mr-2" /> Partager</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="progress-bar">
                  <div className={cn('h-full rounded-full', getProgressColor(progress))} style={{ width: `${progress}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
