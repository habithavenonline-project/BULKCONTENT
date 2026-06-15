import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/LanguageContext';
import { motion } from 'framer-motion';
import { Eye, Trash2, Image, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import moment from 'moment';

const statusColors = {
  draft: 'bg-muted text-muted-foreground',
  in_progress: 'bg-primary/10 text-primary',
  completed: 'bg-accent/10 text-accent-foreground',
};

export default function ProjectCard({ project, onDelete, index }) {
  const { t } = useLanguage();
  const statusLabel = t(project.status) || project.status;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="min-w-0 flex-1">
          <h3 className="font-heading font-semibold text-base truncate">{project.name}</h3>
          <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {moment(project.created_date).fromNow()}
            </span>
            <span className="flex items-center gap-1">
              <Image className="w-3 h-3" />
              {project.total_posts || 0} {t('posts')}
            </span>
          </div>
        </div>
        <Badge variant="secondary" className={`text-[10px] font-semibold uppercase tracking-wider ${statusColors[project.status]}`}>
          {statusLabel}
        </Badge>
      </div>
      <div className="flex items-center gap-2">
        <Link to={`/project/${project.id}`} className="flex-1">
          <Button size="sm" className="w-full gap-2 font-medium">
            <Eye className="w-3.5 h-3.5" />
            {t('viewProject')}
          </Button>
        </Link>
        <Button
          size="sm"
          variant="ghost"
          className="text-muted-foreground hover:text-destructive"
          onClick={() => onDelete(project.id)}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>
    </motion.div>
  );
}