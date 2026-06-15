import React, { useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { motion } from 'framer-motion';
import { Download, CheckCircle2, RotateCcw, Copy, Check, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

const statusConfig = {
  draft: { en: 'Draft', es: 'Borrador', cls: 'bg-muted/80 text-muted-foreground backdrop-blur-sm' },
  approved: { en: 'Approved', es: 'Aprobado', cls: 'bg-green-500/80 text-white backdrop-blur-sm' },
  regenerate: { en: 'Regenerating…', es: 'Regenerando…', cls: 'bg-amber-500/80 text-white backdrop-blur-sm' },
};

export default function PostCard({ post, index, onApprove, onRegenerate }) {
  const { lang } = useLanguage();
  const [copied, setCopied] = useState(null);
  const [expanded, setExpanded] = useState(false);

  const cfg = statusConfig[post.status] || statusConfig.draft;

  const copyText = (text, key) => {
    navigator.clipboard.writeText(text || '');
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };

  const downloadImage = () => {
    const a = document.createElement('a');
    a.href = post.image_url;
    a.download = `post-${post.aspect_ratio}-${index + 1}.png`;
    a.target = '_blank';
    a.click();
  };

  const generalCaption = lang === 'en' ? post.caption_en : post.caption_es;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ delay: index * 0.04 }}
      className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden group hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all"
    >
      {/* Image */}
      <div className="relative aspect-square bg-muted/30">
        {post.image_url ? (
          <img src={post.image_url} alt={post.hook_text} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-muted-foreground animate-spin" />
          </div>
        )}
        {/* Top badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-2">
          <Badge className={`${cfg.cls} text-[10px] font-bold uppercase tracking-wider border-0`}>
            {lang === 'en' ? cfg.en : cfg.es}
          </Badge>
          <Badge variant="secondary" className="text-[10px] font-mono font-bold bg-black/50 text-white border-0 backdrop-blur-sm">
            {post.aspect_ratio}
          </Badge>
        </div>
        {/* Region tag */}
        {post.target_region && (
          <div className="absolute bottom-2.5 left-2.5">
            <Badge className="text-[10px] font-bold bg-black/50 text-white border-0 backdrop-blur-sm">
              {post.target_region}
            </Badge>
          </div>
        )}
      </div>

      <div className="p-4 space-y-3">
        {/* Hook */}
        {post.hook_text && (
          <p className="text-xs font-bold text-primary truncate">"{post.hook_text}"</p>
        )}
        {post.core_topic && (
          <p className="text-[10px] text-muted-foreground">Topic: {post.core_topic}</p>
        )}

        {/* Platform tabs */}
        <Tabs defaultValue="general" className="w-full">
          <TabsList className="w-full h-7 text-xs p-0.5">
            <TabsTrigger value="general" className="flex-1 text-[10px] h-6">General</TabsTrigger>
            <TabsTrigger value="pinterest" className="flex-1 text-[10px] h-6">Pinterest</TabsTrigger>
            <TabsTrigger value="tiktok" className="flex-1 text-[10px] h-6">TikTok</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="mt-2">
            <div className="relative">
              <p className="text-xs text-muted-foreground line-clamp-3 pr-6">{generalCaption}</p>
              <button onClick={() => copyText(generalCaption, 'general')} className="absolute top-0 right-0 text-muted-foreground hover:text-foreground">
                {copied === 'general' ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </TabsContent>

          <TabsContent value="pinterest" className="mt-2 space-y-1.5">
            {post.pinterest_title && (
              <div className="relative">
                <p className="text-[10px] font-bold text-foreground pr-5 leading-tight">{post.pinterest_title}</p>
                <button onClick={() => copyText(post.pinterest_title, 'ptitle')} className="absolute top-0 right-0 text-muted-foreground hover:text-foreground">
                  {copied === 'ptitle' ? <Check className="w-3 h-3 text-primary" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            )}
            {post.pinterest_description && (
              <div className="relative">
                <p className="text-[10px] text-muted-foreground line-clamp-3 pr-5">{post.pinterest_description}</p>
                <button onClick={() => copyText(post.pinterest_description, 'pdesc')} className="absolute top-0 right-0 text-muted-foreground hover:text-foreground">
                  {copied === 'pdesc' ? <Check className="w-3 h-3 text-primary" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="tiktok" className="mt-2 space-y-1.5">
            {post.tiktok_hook && (
              <div className="relative flex items-start gap-1">
                <span className="text-[10px] font-bold text-accent shrink-0">⚡ Hook:</span>
                <p className="text-[10px] font-bold text-foreground flex-1 pr-5">{post.tiktok_hook}</p>
                <button onClick={() => copyText(post.tiktok_hook, 'thook')} className="absolute top-0 right-0 text-muted-foreground hover:text-foreground">
                  {copied === 'thook' ? <Check className="w-3 h-3 text-primary" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            )}
            {post.tiktok_caption && (
              <div className="relative">
                <p className="text-[10px] text-muted-foreground line-clamp-3 pr-5">{post.tiktok_caption}</p>
                <button onClick={() => copyText(post.tiktok_caption, 'tcap')} className="absolute top-0 right-0 text-muted-foreground hover:text-foreground">
                  {copied === 'tcap' ? <Check className="w-3 h-3 text-primary" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Regional hashtags */}
        {post.hashtags_regional && (
          <div className="relative pt-1 border-t border-border/30">
            <p className="text-[10px] text-muted-foreground line-clamp-2 pr-5">{post.hashtags_regional}</p>
            <button onClick={() => copyText(post.hashtags_regional, 'hash')} className="absolute top-1 right-0 text-muted-foreground hover:text-foreground">
              {copied === 'hash' ? <Check className="w-3 h-3 text-primary" /> : <Copy className="w-3 h-3" />}
            </button>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-1.5 pt-1">
          {post.status !== 'approved' && (
            <Button size="sm" onClick={onApprove} className="flex-1 gap-1 text-xs h-7 px-2">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {lang === 'en' ? 'Approve' : 'Aprobar'}
            </Button>
          )}
          {post.status === 'approved' && (
            <div className="flex-1 flex items-center justify-center gap-1 text-xs h-7 text-green-600 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {lang === 'en' ? 'Approved' : 'Aprobado'}
            </div>
          )}
          <Button size="sm" variant="outline" onClick={onRegenerate} disabled={post.status === 'regenerate'} className="gap-1 text-xs h-7 px-2">
            {post.status === 'regenerate' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
          </Button>
          <Button size="sm" variant="outline" onClick={downloadImage} className="gap-1 text-xs h-7 px-2">
            <Download className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}