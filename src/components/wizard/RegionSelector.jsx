import React from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { Globe2 } from 'lucide-react';

const REGIONS = [
  { value: 'North America', flag: '🇺🇸', en: 'North America', es: 'América del Norte' },
  { value: 'Europe', flag: '🇪🇺', en: 'Europe', es: 'Europa' },
  { value: 'Asia', flag: '🌏', en: 'Asia', es: 'Asia' },
];

export default function RegionSelector({ value, onChange }) {
  const { lang } = useLanguage();

  return (
    <div className="rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm p-5">
      <div className="flex items-center gap-2 mb-4">
        <Globe2 className="w-4 h-4 text-primary" />
        <h3 className="font-heading font-semibold text-sm">
          {lang === 'en' ? 'Target Audience Region' : 'Región Objetivo'}
        </h3>
        <span className="text-xs text-muted-foreground ml-1">
          {lang === 'en' ? '— for localized hashtags & copy' : '— para hashtags y copias localizadas'}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {REGIONS.map(region => (
          <button
            key={region.value}
            onClick={() => onChange(region.value)}
            className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all
              ${value === region.value
                ? 'border-primary bg-primary/5 shadow-md shadow-primary/10'
                : 'border-border/40 bg-muted/20 hover:border-primary/30'
              }`}
          >
            <span className="text-2xl">{region.flag}</span>
            <span className="text-xs font-semibold text-center leading-tight">
              {lang === 'en' ? region.en : region.es}
            </span>
            {value === region.value && (
              <span className="text-[10px] font-bold text-primary uppercase tracking-wider">
                {lang === 'en' ? 'Selected' : 'Seleccionado'}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}