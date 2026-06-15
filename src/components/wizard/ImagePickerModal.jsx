import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/lib/LanguageContext';
import { motion } from 'framer-motion';
import { Search, Check, Upload, Library } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function ImagePickerModal({ open, onClose, onSelect }) {
  const { lang } = useLanguage();
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    if (open) loadAssets();
  }, [open]);

  const loadAssets = async () => {
    setLoading(true);
    const list = await base44.entities.ProductAsset.list('-created_date');
    setAssets(list);
    setLoading(false);
  };

  const filtered = assets.filter(a =>
    !search ||
    a.name?.toLowerCase().includes(search.toLowerCase()) ||
    a.tags?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] flex flex-col gap-0">
        <DialogHeader className="pb-4">
          <DialogTitle className="font-display flex items-center gap-2">
            <Library className="w-5 h-5 text-primary" />
            {lang === 'en' ? 'Select from Media Library' : 'Seleccionar de Librería'}
          </DialogTitle>
        </DialogHeader>

        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={lang === 'en' ? 'Search assets...' : 'Buscar activos...'}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 bg-muted/50"
            autoFocus
          />
        </div>

        <div className="flex-1 overflow-y-auto min-h-0">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-7 h-7 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <Upload className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                {lang === 'en'
                  ? 'No assets found. Upload some in the Media Library first.'
                  : 'Sin activos. Sube imágenes en la Librería primero.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 md:grid-cols-4 gap-3 pb-4">
              {filtered.map((asset, i) => (
                <motion.button
                  key={asset.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.02 }}
                  onClick={() => { onSelect(asset.image_url, asset.name); onClose(); }}
                  onMouseEnter={() => setHovered(asset.id)}
                  onMouseLeave={() => setHovered(null)}
                  className="relative aspect-square rounded-xl overflow-hidden border-2 border-transparent hover:border-primary transition-all group"
                >
                  <img src={asset.image_url} alt={asset.name} className="w-full h-full object-cover" />
                  <div className={`absolute inset-0 bg-primary/20 flex items-center justify-center transition-opacity ${hovered === asset.id ? 'opacity-100' : 'opacity-0'}`}>
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2 translate-y-full group-hover:translate-y-0 transition-transform">
                    <p className="text-white text-[10px] font-semibold truncate">{asset.name}</p>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}