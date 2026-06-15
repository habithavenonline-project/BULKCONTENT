import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '@/lib/LanguageContext';
import { base44 } from '@/api/base44Client';
import { Zap, LayoutDashboard, LogOut, Globe, Library } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AppHeader() {
  const { lang, toggleLang, t } = useLanguage();
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/60 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto flex items-center justify-between h-16 px-4 md:px-6">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/25 group-hover:shadow-primary/40 transition-shadow">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            BulkContent AI
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          <Link to="/">
            <Button
              variant={location.pathname === '/' ? 'secondary' : 'ghost'}
              size="sm"
              className="gap-2 font-medium"
            >
              <LayoutDashboard className="w-4 h-4" />
              {t('dashboard')}
            </Button>
          </Link>
          <Link to="/library">
            <Button
              variant={location.pathname === '/library' ? 'secondary' : 'ghost'}
              size="sm"
              className="gap-2 font-medium"
            >
              <Library className="w-4 h-4" />
              {lang === 'en' ? 'Media Library' : 'Librería'}
            </Button>
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={toggleLang}
            className="gap-2 font-mono text-xs font-semibold border-primary/30 hover:border-primary/60 hover:bg-primary/5 transition-all"
          >
            <Globe className="w-3.5 h-3.5" />
            {lang.toUpperCase()}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => base44.auth.logout('/')}
            className="text-muted-foreground hover:text-foreground"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}