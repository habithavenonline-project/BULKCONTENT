import React from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { Tag, Globe, Package, Link } from 'lucide-react';

const CTA_OPTIONS = [
  {
    key: 'link_in_bio',
    icon: Link,
    en: 'Link in Bio',
    es: 'Link en Bio',
    badge_style: 'bg-gradient-to-r from-violet-500 to-purple-600 text-white',
    preview_en: '🔗 Link in Bio',
    preview_es: '🔗 Link en Bio',
  },
  {
    key: 'limited_stock',
    icon: Package,
    en: 'Limited Stock',
    es: 'Unidades Limitadas',
    badge_style: 'bg-gradient-to-r from-orange-500 to-red-500 text-white',
    preview_en: '⚡ Limited Stock',
    preview_es: '⚡ Unidades Limitadas',
  },
  {
    key: 'worldwide_shipping',
    icon: Globe,
    en: 'Worldwide Shipping',
    es: 'Envíos a todo el mundo',
    badge_style: 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white',
    preview_en: '✈️ Worldwide Shipping',
    preview_es: '✈️ Envíos Mundiales',
  },
  {
    key: 'shop_now',
    icon: Tag,
    en: 'Shop Now',
    es: 'Compra Ahora',
    badge_style: 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white',
    preview_en: '🛍️ Shop Now',
    preview_es: '🛍️ Compra Ahora',
  },
];

export default function CtaBadgeSelector({ activeCtas, onToggle }) {
  const { lang } = useLanguage();

  return (
    <div className="rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm p-5">
      <div className="flex items-center gap-2 mb-4">
        <Tag className="w-4 h-4 text-primary" />
        <h3 className="font-heading font-semibold text-sm">
          {lang === 'en' ? 'Dynamic CTA Badges' : 'Badges CTA Dinámicos'}
        </h3>
        <span className="text-xs text-muted-foreground ml-1">
          {lang === 'en' ? '— overlay stickers on generated images' : '— stickers sobre las imágenes generadas'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {CTA_OPTIONS.map(cta => {
          const active = activeCtas.includes(cta.key);
          const Icon = cta.icon;
          return (
            <button
              key={cta.key}
              onClick={() => onToggle(cta.key)}
              className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left
                ${active
                  ? 'border-primary bg-primary/5 shadow-md shadow-primary/10'
                  : 'border-border/40 bg-muted/20 hover:border-primary/30'
                }`}
            >
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm ${cta.badge_style}`}>
                <Icon className="w-3 h-3" />
                {lang === 'en' ? cta.en : cta.es}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold">{lang === 'en' ? cta.en : cta.es}</p>
                <p className="text-[10px] text-muted-foreground">{lang === 'en' ? cta.es : cta.en}</p>
              </div>
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all
                ${active ? 'border-primary bg-primary' : 'border-border'}`}>
                {active && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
              </div>
            </button>
          );
        })}
      </div>

      {activeCtas.length > 0 && (
        <div className="mt-3 pt-3 border-t border-border/40">
          <p className="text-xs text-muted-foreground mb-2">
            {lang === 'en' ? 'Preview — badges will appear in image corner:' : 'Vista previa — badges en esquina de imagen:'}
          </p>
          <div className="flex flex-wrap gap-2">
            {activeCtas.map(key => {
              const cta = CTA_OPTIONS.find(c => c.key === key);
              if (!cta) return null;
              return (
                <span key={key} className={`text-xs font-bold px-2.5 py-1 rounded-lg shadow-sm ${cta.badge_style}`}>
                  {lang === 'en' ? cta.preview_en : cta.preview_es}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}