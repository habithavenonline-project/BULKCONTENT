import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/lib/LanguageContext';
import { motion } from 'framer-motion';
import { Plus, Image, BarChart3, FolderOpen, Sparkles, Library, FileSpreadsheet, Globe2, Tag, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import MetricCard from '@/components/dashboard/MetricCard';
import ProjectCard from '@/components/dashboard/ProjectCard';
import { useNavigate, Link } from 'react-router-dom';

export default function Home() {
  const { t, lang } = useLanguage();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [projectList, postList] = await Promise.all([
      base44.entities.Project.list('-created_date'),
      base44.entities.GeneratedPost.list(),
    ]);
    setProjects(projectList);
    setPosts(postList);
    setLoading(false);
  };

  const createProject = async () => {
    if (!newName.trim()) return;
    setCreating(true);
    const project = await base44.entities.Project.create({ name: newName.trim() });
    setShowCreate(false);
    setNewName('');
    setCreating(false);
    navigate(`/project/${project.id}`);
  };

  const downloadCsvTemplate = () => {
    const headers = ['Product_name', 'Reference_quote', 'Concept', 'Key_words', 'Platform', 'Store_link', 'Target_pain_point', 'Discount_or_promo', 'Visual_density'];
    const example = [
      'Wireless Headphones Pro',
      'Sound that moves your soul',
      'Minimalist product on gradient background',
      'wireless headphones audio premium noise cancelling',
      'Both',
      'https://mystore.com/headphones',
      'Tired of distracting background noise at work',
      '20% OFF this week',
      'Bold',
    ];
    const csv = [headers.join(','), example.map(v => `"${v}"`).join(',')].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bulkcontent-campaign-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteProject = async (id) => {
    await base44.entities.Project.delete(id);
    setProjects(projects.filter(p => p.id !== id));
    toast({ title: lang === 'en' ? 'Project deleted' : 'Proyecto eliminado' });
  };

  const totalPosts = posts.length;
  const totalAssets = projects.reduce((acc, p) => acc + (p.total_posts || 0), 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/10 via-accent/5 to-background border border-border/50 p-8 md:p-10">
        <div className="absolute top-0 right-0 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-56 h-56 bg-accent/10 rounded-full blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-primary" />
            <span className="text-xs font-bold uppercase tracking-widest text-primary">BulkContent AI</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">{t('welcome')}</h1>
          <p className="text-muted-foreground max-w-lg mb-6">{t('welcomeSub')}</p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => setShowCreate(true)} className="gap-2 font-semibold px-6 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" />
              {t('newProject')}
            </Button>
            <Button variant="outline" onClick={downloadCsvTemplate} className="gap-2 font-semibold border-border/60 hover:border-primary/40">
              <Download className="w-4 h-4" />
              Download CSV Template
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard icon={Image} label={t('totalPosts')} value={totalPosts} gradient="bg-primary" />
        <MetricCard icon={BarChart3} label={t('assetsUploaded')} value={totalAssets} gradient="bg-accent" />
        <MetricCard icon={FolderOpen} label={t('activeProjects')} value={projects.length} gradient="bg-chart-3" />
      </div>

      {/* Feature Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            icon: Library,
            titleEn: 'Media Library',
            titleEs: 'Librería de Imágenes',
            descEn: 'Store & reuse product photos',
            descEs: 'Almacena y reutiliza fotos',
            to: '/library',
            color: 'text-primary',
            bg: 'bg-primary/5 border-primary/20 hover:border-primary/40',
          },
          {
            icon: FileSpreadsheet,
            titleEn: 'Notion CSV Import',
            titleEs: 'Importar CSV Notion',
            descEn: 'Bulk generate from spreadsheet rows',
            descEs: 'Generación masiva desde filas',
            to: null,
            color: 'text-accent',
            bg: 'bg-accent/5 border-accent/20 hover:border-accent/40',
          },
          {
            icon: Globe2,
            titleEn: 'Region Targeting',
            titleEs: 'Segmentación Regional',
            descEn: 'NA · Europe · Asia hashtags',
            descEs: 'Hashtags NA · Europa · Asia',
            to: null,
            color: 'text-chart-3',
            bg: 'bg-chart-3/5 border-chart-3/20 hover:border-chart-3/40',
          },
          {
            icon: Tag,
            titleEn: 'Dynamic CTAs',
            titleEs: 'CTAs Dinámicos',
            descEn: 'Badge stickers on generated images',
            descEs: 'Stickers en imágenes generadas',
            to: null,
            color: 'text-chart-5',
            bg: 'bg-chart-5/5 border-chart-5/20 hover:border-chart-5/40',
          },
        ].map((item, i) => {
          const Icon = item.icon;
          const inner = (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`rounded-2xl border p-4 transition-all cursor-pointer ${item.bg}`}
            >
              <Icon className={`w-5 h-5 ${item.color} mb-2`} />
              <p className="font-heading font-semibold text-sm">{lang === 'en' ? item.titleEn : item.titleEs}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{lang === 'en' ? item.descEn : item.descEs}</p>
            </motion.div>
          );
          return item.to
            ? <Link key={i} to={item.to}>{inner}</Link>
            : <div key={i}>{inner}</div>;
        })}
      </div>

      {/* Projects */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-bold text-lg">{t('activeProjects')}</h2>
          <Button variant="outline" size="sm" onClick={() => setShowCreate(true)} className="gap-2">
            <Plus className="w-3.5 h-3.5" />
            {t('newProject')}
          </Button>
        </div>
        {projects.length === 0 ? (
          <div className="text-center py-16 rounded-2xl border border-dashed border-border/50 bg-muted/20">
            <FolderOpen className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">{t('noProjects')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project, i) => (
              <ProjectCard key={project.id} project={project} index={i} onDelete={deleteProject} />
            ))}
          </div>
        )}
      </div>

      {/* Create Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">{t('createProject')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <Input
              placeholder={t('enterProjectName')}
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && createProject()}
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowCreate(false)}>{t('cancel')}</Button>
              <Button onClick={createProject} disabled={creating || !newName.trim()} className="font-semibold">
                {t('create')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}