import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckSquare, Mail, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    toast.success('Lien de réinitialisation envoyé !');
  };

  return (
    <div translate="no" className="notranslate min-h-screen flex items-center justify-center p-8 bg-background">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center gap-2 mb-8">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
            <CheckSquare className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-heading text-xl font-bold text-foreground">TaskFlow</span>
        </Link>
        <h1 className="font-heading text-3xl font-bold text-foreground">Mot de passe oublié</h1>
        <p className="mt-2 text-muted-foreground">Entrez votre email pour recevoir un lien de réinitialisation</p>
        {!sent ? (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="email" type="email" placeholder="votre@email.com" value={email} onChange={e => setEmail(e.target.value)} className="pl-10" required />
              </div>
            </div>
            <Button type="submit" variant="hero" className="w-full" size="lg">Envoyer le lien</Button>
          </form>
        ) : (
          <div className="mt-8 rounded-xl border border-border bg-muted/30 p-6 text-center">
            <Mail className="mx-auto h-12 w-12 text-primary mb-4" />
            <h3 className="font-heading font-semibold text-foreground">Email envoyé !</h3>
            <p className="mt-2 text-sm text-muted-foreground">Vérifiez votre boîte de réception à <strong>{email}</strong></p>
          </div>
        )}
        <Link to="/login" className="mt-6 flex items-center gap-2 text-sm text-primary hover:underline justify-center">
          <ArrowLeft className="h-4 w-4" /> Retour à la connexion
        </Link>
      </div>
    </div>
  );
}
