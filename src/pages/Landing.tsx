import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import {
  CheckSquare, BarChart3, Users, Calendar, Shield, Zap,
  Star, ArrowRight, Check
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }),
};

const features = [
  { icon: CheckSquare, title: 'Gestion de tâches', desc: 'Tableaux Kanban, listes et calendriers pour organiser votre travail efficacement.' },
  { icon: BarChart3, title: 'Tableaux de bord', desc: 'Visualisez la progression de vos projets avec des graphiques interactifs.' },
  { icon: Users, title: 'Collaboration d\'équipe', desc: 'Messagerie intégrée, commentaires et notifications en temps réel.' },
  { icon: Calendar, title: 'Calendrier intelligent', desc: 'Planifiez vos tâches et suivez les échéances dans un calendrier visuel.' },
  { icon: Shield, title: 'Rôles & permissions', desc: 'Contrôlez les accès avec 4 niveaux de rôles personnalisables.' },
  { icon: Zap, title: 'Automatisations', desc: 'Rappels WhatsApp automatiques et notifications intelligentes.' },
];

const plans = [
  { name: 'Gratuit', price: '0€', period: '/mois', features: ['5 projets', '3 membres', 'Tableau Kanban', 'Calendrier', 'Support email'], cta: 'Commencer', popular: false },
  { name: 'Pro', price: '12€', period: '/utilisateur/mois', features: ['Projets illimités', '50 membres', 'Tout du Gratuit', 'Rapports avancés', 'Rappels WhatsApp', 'Export PDF/Excel', 'Support prioritaire'], cta: 'Essai gratuit 14 jours', popular: true },
  { name: 'Entreprise', price: 'Sur mesure', period: '', features: ['Tout du Pro', 'Membres illimités', 'SSO & SAML', 'API dédiée', 'Audit & conformité', 'Manager dédié', 'SLA garanti'], cta: 'Contacter les ventes', popular: false },
];

const testimonials = [
  { name: 'Sophie Martin', role: 'Directrice Produit, TechCorp', text: 'TaskFlow a transformé la façon dont notre équipe collabore. Nous avons réduit nos délais de livraison de 40%.', rating: 5 },
  { name: 'Karim Benali', role: 'CTO, StartupFlow', text: 'L\'interface est incroyablement intuitive. Nos développeurs l\'ont adoptée en une journée. Les rappels WhatsApp sont un game changer.', rating: 5 },
  { name: 'Claire Dubois', role: 'Chef de Projet, AgenceDigitale', text: 'Nous gérons plus de 30 projets simultanément avec TaskFlow. Les tableaux de bord nous donnent une visibilité parfaite.', rating: 5 },
];

export default function Landing() {
  return (
    <div translate="no" className="notranslate min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <CheckSquare className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-heading text-xl font-bold text-foreground">TaskFlow</span>
          </Link>
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Fonctionnalités</a>
            <a href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Tarifs</a>
            <a href="#testimonials" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Témoignages</a>
          </nav>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild><Link to="/login">Se connecter</Link></Button>
            <Button variant="hero" asChild><Link to="/register">Commencer gratuitement</Link></Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden pt-32 pb-20">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,hsl(var(--ws-primary)/0.08),transparent_50%)]" />
        <div className="container">
          <motion.div
            className="mx-auto max-w-3xl text-center"
            initial="hidden" animate="visible"
          >
            <motion.div variants={fadeUp} custom={0}
              className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-1.5 text-sm font-medium text-muted-foreground"
            >
              <Zap className="h-4 w-4 text-primary" /> Nouveau : Rappels WhatsApp automatiques
            </motion.div>
            <motion.h1 variants={fadeUp} custom={1}
              className="font-heading text-5xl font-extrabold leading-tight tracking-tight text-foreground md:text-6xl lg:text-7xl"
            >
              Gérez vos projets avec{' '}
              <span className="text-gradient">puissance et simplicité</span>
            </motion.h1>
            <motion.p variants={fadeUp} custom={2}
              className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground md:text-xl"
            >
              TaskFlow réunit la gestion de tâches, la collaboration d'équipe et le suivi de projets dans une seule plateforme intuitive. Libérez le potentiel de votre équipe.
            </motion.p>
            <motion.div variants={fadeUp} custom={3} className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Button variant="hero" size="xl" asChild>
                <Link to="/register">Commencer gratuitement <ArrowRight className="h-5 w-5" /></Link>
              </Button>
              <Button variant="hero-outline" size="xl" asChild>
                <Link to="#features">Découvrir les fonctionnalités</Link>
              </Button>
            </motion.div>
          </motion.div>

          {/* App preview placeholder */}
          <motion.div
            variants={fadeUp} custom={4}
            initial="hidden" animate="visible"
            className="mx-auto mt-16 max-w-5xl"
          >
            <div className="rounded-2xl border border-border/50 bg-card p-2 shadow-xl">
              <div className="flex items-center gap-2 border-b border-border px-4 py-3">
                <div className="h-3 w-3 rounded-full bg-destructive/60" />
                <div className="h-3 w-3 rounded-full bg-accent/60" />
                <div className="h-3 w-3 rounded-full bg-progress-high/60" />
                <span className="ml-2 text-xs text-muted-foreground">TaskFlow — Tableau de bord</span>
              </div>
              <div className="grid grid-cols-4 gap-4 p-6">
                {[
                  { label: 'Total tâches', value: '156', color: 'bg-primary/10 text-primary' },
                  { label: 'En cours', value: '42', color: 'bg-accent/10 text-accent' },
                  { label: 'Terminées', value: '98', color: 'bg-progress-high/10 text-progress-high' },
                  { label: 'En retard', value: '16', color: 'bg-destructive/10 text-destructive' },
                ].map((s) => (
                  <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
                    <div className="text-2xl font-bold">{s.value}</div>
                    <div className="text-xs font-medium opacity-70">{s.label}</div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-4 px-6 pb-6">
                {['À faire', 'En cours', 'Terminé'].map(col => (
                  <div key={col} className="rounded-lg bg-muted/50 p-3">
                    <div className="mb-3 text-sm font-semibold text-foreground">{col}</div>
                    {[1, 2].map(i => (
                      <div key={i} className="mb-2 rounded-lg bg-card p-3 shadow-sm border border-border/30">
                        <div className="h-3 w-20 rounded bg-muted mb-2" />
                        <div className="h-2 w-32 rounded bg-muted/60" />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 bg-muted/30">
        <div className="container">
          <motion.div className="mx-auto max-w-2xl text-center mb-16" initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <motion.h2 variants={fadeUp} custom={0} className="font-heading text-3xl font-bold text-foreground md:text-4xl">
              Tout ce dont votre équipe a besoin
            </motion.h2>
            <motion.p variants={fadeUp} custom={1} className="mt-4 text-lg text-muted-foreground">
              Des outils puissants pour gérer chaque aspect de vos projets.
            </motion.p>
          </motion.div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <motion.div key={f.title} variants={fadeUp} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }}
                className="group rounded-2xl border border-border/50 bg-card p-8 transition-all duration-300 hover:border-primary/20 hover:shadow-lg"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <f.icon className="h-6 w-6" />
                </div>
                <h3 className="font-heading text-lg font-bold text-foreground">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="font-heading text-3xl font-bold text-foreground md:text-4xl">Tarifs simples et transparents</h2>
            <p className="mt-4 text-lg text-muted-foreground">Commencez gratuitement, évoluez quand vous êtes prêt.</p>
          </div>
          <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
            {plans.map((plan) => (
              <motion.div key={plan.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                className={`relative rounded-2xl border p-8 transition-all duration-300 ${
                  plan.popular ? 'border-primary bg-card shadow-xl scale-105' : 'border-border/50 bg-card hover:border-primary/20 hover:shadow-lg'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1 text-xs font-bold text-primary-foreground">
                    Populaire
                  </div>
                )}
                <h3 className="font-heading text-xl font-bold text-foreground">{plan.name}</h3>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="font-heading text-4xl font-extrabold text-foreground">{plan.price}</span>
                  <span className="text-sm text-muted-foreground">{plan.period}</span>
                </div>
                <ul className="mt-8 space-y-3">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-center gap-3 text-sm text-foreground">
                      <Check className="h-4 w-4 text-primary flex-shrink-0" />{f}
                    </li>
                  ))}
                </ul>
                <Button variant={plan.popular ? 'hero' : 'hero-outline'} className="mt-8 w-full" asChild>
                  <Link to="/register">{plan.cta}</Link>
                </Button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 bg-muted/30">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="font-heading text-3xl font-bold text-foreground md:text-4xl">Ils nous font confiance</h2>
            <p className="mt-4 text-lg text-muted-foreground">Découvrez pourquoi des milliers d'équipes choisissent TaskFlow.</p>
          </div>
          <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
            {testimonials.map((t, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                className="rounded-2xl border border-border/50 bg-card p-8"
              >
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="h-4 w-4 fill-accent text-accent" />
                  ))}
                </div>
                <p className="text-sm text-foreground leading-relaxed mb-6">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-heading font-bold text-primary text-sm">
                    {t.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-foreground">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12">
        <div className="container">
          <div className="grid gap-8 md:grid-cols-4">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                  <CheckSquare className="h-4 w-4 text-primary-foreground" />
                </div>
                <span className="font-heading text-lg font-bold text-foreground">TaskFlow</span>
              </div>
              <p className="text-sm text-muted-foreground">La plateforme de gestion de projets qui libère le potentiel de votre équipe.</p>
            </div>
            <div>
              <h4 className="font-heading font-semibold text-foreground mb-4">Produit</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#features" className="hover:text-foreground transition-colors">Fonctionnalités</a></li>
                <li><a href="#pricing" className="hover:text-foreground transition-colors">Tarifs</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Changelog</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-heading font-semibold text-foreground mb-4">Ressources</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Support</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-heading font-semibold text-foreground mb-4">Légal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Confidentialité</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">CGU</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Mentions légales</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 border-t border-border pt-8 text-center text-sm text-muted-foreground">
            © 2025 TaskFlow. Tous droits réservés.
          </div>
        </div>
      </footer>
    </div>
  );
}
