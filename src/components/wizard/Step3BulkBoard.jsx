import React, { useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Loader2, Image, Package, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { Progress } from '@/components/ui/progress';
import PostCard from './PostCard';

// Geo aesthetic rules injected into every AI prompt
const GEO_RULES = {
  'North America': 'HIGH CONTRAST bold typography, strong direct CTAs, clear value propositions, vibrant saturated colors, punchy headlines.',
  'Western Europe': 'Artistic editorial layout, elegant refined typography, organic neutral tones, whitespace-driven composition, subtle sophistication.',
  'East Asia': 'Ultra-minimalist clean framing, pastel and neutral color palettes, subtle delicate typography, generous negative space, serene aesthetic.',
};

export default function Step3BulkBoard({
  inputData, style,
  selectedHooks, selectedRatios,
  activeCtas, csvRows,
  onBack
}) {
  const { lang } = useLanguage();
  const { toast } = useToast();

  // Ephemeral — posts live in state only, never saved to DB
  const [posts, setPosts] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState('');

  const geoTarget = inputData.geo_target || 'North America';
  const geoRule = GEO_RULES[geoTarget] || GEO_RULES['North America'];
  const images = inputData.product_images || [];

  const generatePosts = async () => {
    setGenerating(true);
    setProgress(0);
    setPosts([]);

    const total = csvRows.length * selectedRatios.length;
    let done = 0;
    const newPosts = [];

    for (const row of csvRows) {
      // Pick the image to use — cycle through available images
      const imageForRow = images[newPosts.length % images.length];

      for (const ratio of selectedRatios) {
        setProgressLabel(`${row.product_name} — ${ratio}`);

        try {
          // Determine platforms to generate for
          const platformVal = (row.platform || 'Both').toLowerCase();
          const doTiktok = platformVal === 'tiktok' || platformVal === 'both';
          const doPinterest = platformVal === 'pinterest' || platformVal === 'both';

          const ctaBadges = activeCtas.length > 0
            ? activeCtas.join(', ')
            : row.discount_or_promo || 'none';

          const aiResult = await base44.integrations.Core.InvokeLLM({
            prompt: `You are a world-class social media content strategist. Generate EXCLUSIVELY IN ENGLISH.

GEO-TARGET: ${geoTarget}
AESTHETIC RULES: ${geoRule}

Product: ${row.product_name}
Concept / Visual Theme: ${row.concept}
Emotional Hook / Quote: ${row.reference_quote}
SEO Keywords to inject: ${row.key_words}
Target Pain Point: ${row.target_pain_point}
Promo / Discount: ${row.discount_or_promo || 'none'}
Visual Density: ${row.visual_density || 'Bold'}
Store Link: ${row.store_link}
Active CTAs: ${ctaBadges}
Aspect ratio: ${ratio}
Brand colors: ${style?.color_palette?.join(', ') || 'auto'}

Generate ALL outputs EXCLUSIVELY IN ENGLISH:

1. IMAGE_HOOK: A bold text overlay for the image (max 7 words). Must be punchy and psychological.
2. CAPTION: A compelling Instagram/general caption (2-3 sentences, emojis, relevant hashtags injected from Key_words). ENGLISH ONLY.
${doPinterest ? `3. PINTEREST_TITLE: SEO-optimized Pinterest title using Key_words (max 12 words). HIGH-PERFORMING keywords must lead the title.
4. PINTEREST_DESC: Pinterest visual search description (2-3 sentences with natural keyword integration). ENGLISH ONLY.` : ''}
${doTiktok ? `5. TIKTOK_HOOK: Ultra-viral 3-second scroll-stopper hook using psychology (curiosity gap, fear of missing out, or desire trigger). Max 6 words. ENGLISH ONLY.
6. TIKTOK_CAPTION: TikTok FYP caption (punchy, trend-aware, 3-5 viral hashtags from Key_words). ENGLISH ONLY.` : ''}
7. REGIONAL_HASHTAGS: 10 localized high-performing hashtags for ${geoTarget} market (English + platform-appropriate). Mix niche and broad.

Return as JSON.`,
            response_json_schema: {
              type: 'object',
              properties: {
                image_hook: { type: 'string' },
                caption: { type: 'string' },
                pinterest_title: { type: 'string' },
                pinterest_description: { type: 'string' },
                tiktok_hook: { type: 'string' },
                tiktok_caption: { type: 'string' },
                regional_hashtags: { type: 'string' },
              }
            }
          });

          const imagePrompt = buildImagePrompt(row, style, aiResult.image_hook, ratio, geoTarget, geoRule, ctaBadges);

          const imageResult = await base44.integrations.Core.GenerateImage({
            prompt: imagePrompt,
            existing_image_urls: imageForRow ? [imageForRow.url] : undefined,
          });

          // Ephemeral post object — no DB write
          const post = {
            id: `post-${Date.now()}-${Math.random().toString(36).slice(2)}`,
            image_url: imageResult.url,
            hook_text: aiResult.image_hook,
            caption_en: aiResult.caption,
            pinterest_title: aiResult.pinterest_title || '',
            pinterest_description: aiResult.pinterest_description || '',
            tiktok_hook: aiResult.tiktok_hook || '',
            tiktok_caption: aiResult.tiktok_caption || '',
            hashtags_regional: aiResult.regional_hashtags || '',
            target_region: geoTarget,
            aspect_ratio: ratio,
            platform: row.platform || 'Both',
            status: 'draft',
            product_name: row.product_name,
            concept: row.concept,
            store_link: row.store_link,
            discount_or_promo: row.discount_or_promo,
          };

          newPosts.push(post);
          done++;
          setProgress(Math.round((done / total) * 100));
          setPosts([...newPosts]);
        } catch (e) {
          console.error('Generation error:', e);
          done++;
          setProgress(Math.round((done / total) * 100));
        }
      }
    }

    setGenerated(true);
    setGenerating(false);
    setProgressLabel('');
    toast({ title: `${newPosts.length} posts generated!` });
  };

  const updateStatus = (id, status) => {
    setPosts(prev => prev.map(p => p.id === id ? { ...p, status } : p));
  };

  const regeneratePost = async (post) => {
    updateStatus(post.id, 'regenerate');
    try {
      const images = inputData.product_images || [];
      const refImage = images.length > 0 ? images[0] : null;
      const geoRule2 = GEO_RULES[geoTarget];
      const ctaBadges = activeCtas.join(', ') || post.discount_or_promo || 'none';
      const imagePrompt = buildImagePrompt(
        { product_name: post.product_name, concept: post.concept, key_words: '', discount_or_promo: post.discount_or_promo },
        style, post.hook_text, post.aspect_ratio, geoTarget, geoRule2, ctaBadges, true
      );
      const imageResult = await base44.integrations.Core.GenerateImage({
        prompt: imagePrompt,
        existing_image_urls: refImage ? [refImage.url] : undefined,
      });
      setPosts(prev => prev.map(p => p.id === post.id ? { ...p, image_url: imageResult.url, status: 'draft' } : p));
    } catch {
      updateStatus(post.id, 'draft');
      toast({ title: 'Regeneration failed', variant: 'destructive' });
    }
  };

  const exportBatch = () => {
    const approved = posts.filter(p => p.status === 'approved');
    const headers = [
      'product_name', 'concept', 'hook_text', 'aspect_ratio', 'platform', 'target_region',
      'caption', 'pinterest_title', 'pinterest_description',
      'tiktok_hook', 'tiktok_caption', 'regional_hashtags', 'store_link', 'image_url'
    ];
    const csvLines = [headers.join(',')];
    approved.forEach(p => {
      const row = [
        p.product_name, p.concept, p.hook_text, p.aspect_ratio, p.platform, p.target_region,
        p.caption_en, p.pinterest_title, p.pinterest_description,
        p.tiktok_hook, p.tiktok_caption, p.hashtags_regional, p.store_link, p.image_url
      ].map(v => `"${String(v || '').replace(/"/g, '""')}"`);
      csvLines.push(row.join(','));
    });
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bulkcontent-export.csv';
    a.click();
    URL.revokeObjectURL(url);

    // Clear cache after export
    setPosts([]);
    setGenerated(false);
    toast({ title: 'CSV exported & cache cleared!' });
  };

  const approvedCount = posts.filter(p => p.status === 'approved').length;
  const totalToGenerate = csvRows.length * selectedRatios.length;

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold mb-1">Bulk Generation Board</h2>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <Badge className="bg-accent/10 text-accent border-0 text-xs font-bold">
              {csvRows.length} CSV rows × {selectedRatios.length} ratio{selectedRatios.length > 1 ? 's' : ''} = {totalToGenerate} posts
            </Badge>
            <Badge variant="outline" className="text-xs">{geoTarget}</Badge>
            <Badge variant="outline" className="text-xs font-mono">Ephemeral mode</Badge>
            {generated && (
              <span className="text-sm text-muted-foreground">
                {posts.length} generated · {approvedCount} approved
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          {!generated && !generating && (
            <Button onClick={generatePosts} className="gap-2 font-semibold">
              <Sparkles className="w-4 h-4" />
              Generate {totalToGenerate} Posts
            </Button>
          )}
          {generating && (
            <Button disabled className="gap-2 font-semibold">
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating...
            </Button>
          )}
          {generated && approvedCount > 0 && (
            <Button className="gap-2 font-semibold" onClick={exportBatch}>
              <Package className="w-4 h-4" />
              Export & Clear ({approvedCount})
            </Button>
          )}
        </div>
      </div>

      {generating && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
              {progressLabel}
            </span>
            <span className="font-mono font-bold">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      )}

      {generating && posts.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
            <Sparkles className="w-7 h-7 text-primary animate-pulse" />
          </div>
          <p className="text-muted-foreground font-medium text-sm">AI is crafting your content package...</p>
          <p className="text-xs text-muted-foreground/60 mt-1">Images are generated on-the-fly and never stored permanently</p>
        </div>
      )}

      {posts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence mode="popLayout">
            {posts.map((post, i) => (
              <PostCard
                key={post.id}
                post={post}
                index={i}
                onApprove={() => updateStatus(post.id, 'approved')}
                onRegenerate={() => regeneratePost(post)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {!generating && posts.length === 0 && !generated && (
        <div className="text-center py-16 rounded-2xl border border-dashed border-border/40 bg-muted/10">
          <Image className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">Press Generate to start batch processing</p>
          <p className="text-xs text-muted-foreground/60 mt-1">
            {totalToGenerate} posts from {csvRows.length} CSV rows · {geoTarget} market
          </p>
        </div>
      )}

      <div className="flex justify-start pt-2">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
      </div>
    </motion.div>
  );
}

function buildImagePrompt(row, style, hookText, ratio, geoTarget, geoRule, ctaBadges, isDifferent = false) {
  const ctaInstructions = ctaBadges && ctaBadges !== 'none'
    ? `MANDATORY: Place high-contrast CTA badge stickers in the corner: "${ctaBadges}". Style each badge as a bold pill/rounded rectangle with vivid gradient colors, white bold text, drop shadow. Must look like premium social media sticker overlays.`
    : '';

  return `Create a ${isDifferent ? 'DIFFERENT VARIATION of a ' : ''}professional social media product advertisement.
GEO-AESTHETIC: ${geoTarget} market — ${geoRule}
Visual density: ${row.visual_density || 'Bold'}
Brand color palette: ${style?.color_palette?.join(', ') || 'auto'}
Product: ${row.product_name}
Visual concept: ${row.concept || ''}
Bold text overlay displayed prominently: "${hookText}"
Aspect ratio format: ${ratio}
${ctaInstructions}
The result must be a stunning, high-end social media ad with premium product photography aesthetic. Strong visual hierarchy. ${isDifferent ? 'Make it visually distinct.' : ''}`.trim();
}