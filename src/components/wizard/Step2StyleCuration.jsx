import React, { useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Palette, Type, Lightbulb, Ratio, ArrowLeft, ArrowRight, Loader2, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/components/ui/use-toast';
import RegionSelector from './RegionSelector';
import CtaBadgeSelector from './CtaBadgeSelector';

const ratioOptions = [
  { value: '1:1', label: 'feed' },
  { value: '9:16', label: 'story' },
  { value: '16:9', label: 'landscape' },
];

export default function Step2StyleCuration({
  inputData, style, onStyleChange,
  selectedHooks, onHooksChange,
  selectedRatios, onRatiosChange,
  targetRegion, onTargetRegionChange,
  activeCtas, onCtasChange,
  onBack, onNext
}) {
  const { t, lang } = useLanguage();
  const { toast } = useToast();
  const [extracting, setExtracting] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState(null);

  const GEO_RULES = {
    'North America': 'High contrast, bold fonts, clear value propositions, direct CTAs, vibrant colors.',
    'Western Europe': 'Artistic editorial, elegant typography, organic tones, refined whitespace.',
    'East Asia': 'Ultra-minimalist, pastel/neutral palettes, subtle typography, generous negative space.',
  };

  const extractStyle = async () => {
    setExtracting(true);
    const geoTarget = inputData.geo_target || 'North America';
    const geoRule = GEO_RULES[geoTarget] || '';
    const firstImage = (inputData.product_images || [])[0];
    try {
      const prompt = `You are a brand design strategist for social media. Generate a cohesive design system.

GEO-TARGET: ${geoTarget}
AESTHETIC DIRECTION: ${geoRule}
Products from CSV include: ${inputData.csvProductNames || 'Various products'}
Style inspiration: ${inputData.inspiration_keywords || 'Modern and clean'}
${firstImage ? 'A product image is attached for color/mood reference.' : ''}

Return JSON with:
- color_palette: exactly 4 hex codes matching the geo-aesthetic (${geoTarget} market aesthetic)
- heading_font: Google Font for headings
- subtitle_font: Google Font for body
- hooks_en: 5 punchy ENGLISH text overlay hooks for social media (max 8 words each, psychology-driven, geo-appropriate)
- hooks_es: 5 matching Spanish hooks`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            color_palette: { type: 'array', items: { type: 'string' } },
            heading_font: { type: 'string' },
            subtitle_font: { type: 'string' },
            hooks_en: { type: 'array', items: { type: 'string' } },
            hooks_es: { type: 'array', items: { type: 'string' } },
          }
        },
        file_urls: firstImage ? [firstImage.url] : undefined,
      });

      onStyleChange(result);
      const allIdxs = (result.hooks_en || []).map((_, i) => i);
      onHooksChange(allIdxs);
    } catch (e) {
      toast({ title: 'Style extraction failed', variant: 'destructive' });
    }
    setExtracting(false);
  };

  const toggleHook = (idx) => {
    onHooksChange(
      selectedHooks.includes(idx)
        ? selectedHooks.filter(i => i !== idx)
        : [...selectedHooks, idx]
    );
  };

  const toggleRatio = (val) => {
    onRatiosChange(
      selectedRatios.includes(val)
        ? selectedRatios.filter(v => v !== val)
        : [...selectedRatios, val]
    );
  };

  const toggleCta = (key) => {
    onCtasChange(
      activeCtas.includes(key)
        ? activeCtas.filter(k => k !== key)
        : [...activeCtas, key]
    );
  };

  const copyText = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  const hasStyle = style && style.color_palette?.length > 0;

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold mb-1">{t('step2Title')}</h2>
          <p className="text-sm text-muted-foreground">
            {lang === 'en' ? 'Set your region, CTAs, and extract an AI design system.' : 'Configura tu región, CTAs y extrae un sistema de diseño IA.'}
          </p>
        </div>
        <Button onClick={extractStyle} disabled={extracting} className="gap-2 font-semibold shrink-0">
          {extracting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Palette className="w-4 h-4" />}
          {extracting ? t('processing') : t('extractStyle')}
        </Button>
      </div>

      {/* Region + CTA in parallel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <RegionSelector value={targetRegion} onChange={onTargetRegionChange} />
        <CtaBadgeSelector activeCtas={activeCtas} onToggle={toggleCta} />
      </div>

      {hasStyle && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Color Palette */}
          <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-5">
            <h3 className="font-heading font-semibold text-sm mb-4 flex items-center gap-2">
              <Palette className="w-4 h-4 text-primary" />
              {t('colorPalette')}
            </h3>
            <div className="flex items-center gap-4 flex-wrap">
              {style.color_palette.map((color, i) => (
                <button
                  key={i}
                  className="group flex flex-col items-center gap-2"
                  onClick={() => copyText(color, `color-${i}`)}
                >
                  <div
                    className="w-13 h-13 w-[52px] h-[52px] rounded-2xl shadow-lg border-2 border-white/20 transition-transform group-hover:scale-110"
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">{color}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Typography */}
          <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-5">
            <h3 className="font-heading font-semibold text-sm mb-4 flex items-center gap-2">
              <Type className="w-4 h-4 text-primary" />
              {t('typographyPairs')}
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-muted/50">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('headingFont')}</span>
                <span className="font-heading font-bold text-lg">{style.heading_font}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-muted/50">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('subtitleFont')}</span>
                <span className="font-body text-base">{style.subtitle_font}</span>
              </div>
            </div>
          </div>

          {/* Hooks */}
          <div className="lg:col-span-2 rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-5">
            <h3 className="font-heading font-semibold text-sm mb-4 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-primary" />
              {t('hooksCopy')}
            </h3>
            <p className="text-xs text-muted-foreground mb-3">{t('selectHooks')}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{t('english')}</p>
                <div className="space-y-2">
                  {(style.hooks_en || []).map((hook, i) => (
                    <label
                      key={i}
                      className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all border
                        ${selectedHooks.includes(i) ? 'border-primary/40 bg-primary/5' : 'border-transparent bg-muted/30 hover:bg-muted/50'}`}
                    >
                      <Checkbox checked={selectedHooks.includes(i)} onCheckedChange={() => toggleHook(i)} />
                      <span className="text-sm flex-1">{hook}</span>
                      <button onClick={e => { e.preventDefault(); copyText(hook, `en-${i}`); }} className="text-muted-foreground hover:text-foreground">
                        {copiedIdx === `en-${i}` ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{t('spanish')}</p>
                <div className="space-y-2">
                  {(style.hooks_es || []).map((hook, i) => (
                    <div
                      key={i}
                      className={`flex items-center gap-3 p-3 rounded-xl border transition-all
                        ${selectedHooks.includes(i) ? 'border-accent/40 bg-accent/5' : 'border-transparent bg-muted/30'}`}
                    >
                      <span className="text-sm flex-1">{hook}</span>
                      <button onClick={() => copyText(hook, `es-${i}`)} className="text-muted-foreground hover:text-foreground">
                        {copiedIdx === `es-${i}` ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Aspect Ratios */}
          <div className="lg:col-span-2 rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-5">
            <h3 className="font-heading font-semibold text-sm mb-3 flex items-center gap-2">
              <Ratio className="w-4 h-4 text-primary" />
              {t('aspectRatio')}
            </h3>
            <p className="text-xs text-muted-foreground mb-3">{t('selectRatios')}</p>
            <div className="flex flex-wrap gap-3">
              {ratioOptions.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => toggleRatio(opt.value)}
                  className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-all border
                    ${selectedRatios.includes(opt.value)
                      ? 'bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20'
                      : 'bg-muted/50 text-muted-foreground border-border/50 hover:border-primary/40'
                    }`}
                >
                  {opt.value} {t(opt.label)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between pt-2">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          {t('back')}
        </Button>
        <Button
          onClick={onNext}
          disabled={!hasStyle || selectedHooks.length === 0 || selectedRatios.length === 0}
          className="gap-2 font-semibold px-6"
        >
          {t('next')}
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </motion.div>
  );
}