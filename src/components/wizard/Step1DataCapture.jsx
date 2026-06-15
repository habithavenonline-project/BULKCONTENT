import React, { useRef, useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Upload, X, FileText, ArrowRight, Globe, Image, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import CsvImporter from './CsvImporter';

const GEO_OPTIONS = [
  {
    value: 'North America',
    flag: '🇺🇸',
    label: 'North America',
    desc: 'High contrast · Bold fonts · Direct CTAs',
  },
  {
    value: 'Western Europe',
    flag: '🇪🇺',
    label: 'Western Europe',
    desc: 'Editorial · Elegant · Organic tones',
  },
  {
    value: 'East Asia',
    flag: '🌏',
    label: 'East Asia',
    desc: 'Ultra-minimalist · Pastel · Subtle type',
  },
];

export default function Step1DataCapture({ data, onChange, csvRows, onCsvRowsChange, onNext }) {
  const { t, lang } = useLanguage();
  const { toast } = useToast();
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // Multi-image support: data.product_images = [{url, name}]
  const images = data.product_images || [];

  const handleFiles = async (files) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    const newImages = [];
    for (const file of Array.from(files)) {
      try {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        newImages.push({ url: file_url, name: file.name });
      } catch {
        toast({ title: `Failed to upload ${file.name}`, variant: 'destructive' });
      }
    }
    onChange({ product_images: [...images, ...newImages] });
    setUploading(false);
  };

  const removeImage = (idx) => {
    const updated = images.filter((_, i) => i !== idx);
    onChange({ product_images: updated });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleFiles(e.dataTransfer.files);
  };

  const validate = () => {
    if (!data.geo_target) {
      toast({ title: 'Please select a geo-target region', variant: 'destructive' });
      return;
    }
    if (csvRows.length === 0) {
      toast({ title: 'Please upload a CSV file', variant: 'destructive' });
      return;
    }
    if (images.length === 0) {
      toast({ title: 'Please upload at least one product image', variant: 'destructive' });
      return;
    }
    onNext();
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-7">
      <div>
        <h2 className="text-2xl font-display font-bold mb-1">{t('step1Title')}</h2>
        <p className="text-sm text-muted-foreground">
          Upload your product images, import your campaign CSV, and choose your geo-target market.
        </p>
      </div>

      {/* 1. Multi-Image Uploader */}
      <div>
        <Label className="text-sm font-semibold mb-2 flex items-center gap-2">
          <Image className="w-4 h-4 text-primary" />
          Product Images <span className="text-muted-foreground font-normal">(select multiple)</span>
        </Label>

        {images.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {images.map((img, i) => (
              <div key={i} className="relative group w-20 h-20 rounded-xl overflow-hidden border border-border/50 bg-muted/30">
                <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                <button
                  onClick={() => removeImage(i)}
                  className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>
            ))}
            <button
              onClick={() => fileRef.current?.click()}
              className="w-20 h-20 rounded-xl border-2 border-dashed border-border/50 hover:border-primary/40 flex items-center justify-center text-muted-foreground hover:text-primary transition-all"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        )}

        {images.length === 0 && (
          <div
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all
              ${dragActive ? 'border-primary bg-primary/5' : 'border-border/50 hover:border-primary/40 hover:bg-muted/30'}`}
            onDragOver={e => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
          >
            <Upload className={`w-9 h-9 mx-auto mb-2 ${uploading ? 'animate-pulse text-primary' : 'text-muted-foreground'}`} />
            <p className="text-sm text-muted-foreground font-medium">
              {uploading ? 'Uploading...' : 'Drop images here or click to browse'}
            </p>
            <p className="text-xs text-muted-foreground/60 mt-1">PNG, JPG, WEBP — multiple files supported</p>
          </div>
        )}
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={e => handleFiles(e.target.files)} />
      </div>

      {/* 2. CSV Importer */}
      <CsvImporter rows={csvRows} onRowsChange={onCsvRowsChange} />

      {/* 3. Geo-Targeting */}
      <div>
        <Label className="text-sm font-semibold mb-2 flex items-center gap-2">
          <Globe className="w-4 h-4 text-primary" />
          Geo-Target Market
        </Label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {GEO_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => onChange({ geo_target: opt.value })}
              className={`p-4 rounded-2xl border text-left transition-all ${
                data.geo_target === opt.value
                  ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10'
                  : 'border-border/50 bg-muted/20 hover:border-primary/30 hover:bg-muted/30'
              }`}
            >
              <div className="text-2xl mb-1.5">{opt.flag}</div>
              <p className="font-semibold text-sm">{opt.label}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{opt.desc}</p>
              {data.geo_target === opt.value && (
                <Badge className="mt-2 text-[10px] h-5 bg-primary/20 text-primary border-0 font-bold">Selected</Badge>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Summary */}
      {csvRows.length > 0 && images.length > 0 && data.geo_target && (
        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-accent/5 border border-accent/20">
          <FileText className="w-4 h-4 text-accent shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">
              Ready to generate {csvRows.length} posts
            </span>{' '}
            from {images.length} product image{images.length > 1 ? 's' : ''} targeting{' '}
            <span className="text-foreground font-medium">{data.geo_target}</span>.
          </p>
        </div>
      )}

      <div className="flex justify-end pt-2">
        <Button onClick={validate} className="gap-2 font-semibold px-6">
          {t('next')}
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </motion.div>
  );
}