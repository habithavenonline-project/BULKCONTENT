import React, { useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileSpreadsheet, X, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';

// Required columns in the campaign template
const TEMPLATE_COLUMNS = [
  'Product_name',
  'Reference_quote',
  'Concept',
  'Key_words',
  'Platform',
  'Store_link',
  'Target_pain_point',
  'Discount_or_promo',
  'Visual_density',
];

function parseCsvText(text) {
  const lines = text.split('\n').filter(l => l.trim());
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));

  return lines.slice(1).map(line => {
    const vals = line.match(/(".*?"|[^,]+|(?<=,)(?=,)|(?<=,)$)/g) || [];
    const row = {};
    headers.forEach((h, i) => {
      row[h.toLowerCase().replace(/[^a-z_]/g, '')] = (vals[i] || '').trim().replace(/^"|"$/g, '');
    });
    return row;
  }).filter(r => Object.values(r).some(v => v.trim()));
}

function normalizeRow(raw) {
  // Normalize keys to snake_case lowercase for flexible matching
  const normalized = {};
  Object.keys(raw).forEach(k => {
    const clean = k.toLowerCase().replace(/[^a-z]/g, '_').replace(/_+/g, '_');
    normalized[clean] = raw[k];
  });
  return {
    product_name: normalized.product_name || '',
    reference_quote: normalized.reference_quote || '',
    concept: normalized.concept || '',
    key_words: normalized.key_words || normalized.keywords || '',
    platform: normalized.platform || 'Both',
    store_link: normalized.store_link || '',
    target_pain_point: normalized.target_pain_point || '',
    discount_or_promo: normalized.discount_or_promo || '',
    visual_density: normalized.visual_density || 'Bold',
  };
}

export default function CsvImporter({ rows, onRowsChange }) {
  const { toast } = useToast();
  const fileRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [expanded, setExpanded] = useState(null);

  const processFile = async (file) => {
    setLoading(true);
    try {
      if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
          file_url,
          json_schema: {
            type: 'object',
            properties: TEMPLATE_COLUMNS.reduce((acc, col) => {
              acc[col] = { type: 'string' };
              return acc;
            }, {}),
          },
        });
        if (result.status === 'success' && Array.isArray(result.output)) {
          const parsed = result.output.map(normalizeRow).filter(r => r.product_name);
          onRowsChange(parsed);
          toast({ title: `${parsed.length} rows imported from Excel` });
        } else {
          throw new Error('Extraction failed');
        }
      } else {
        const text = await file.text();
        const raw = parseCsvText(text);
        const parsed = raw.map(normalizeRow).filter(r => r.product_name);
        if (parsed.length === 0) throw new Error('No valid rows found');
        onRowsChange(parsed);
        toast({ title: `${parsed.length} rows imported from CSV` });
      }
    } catch (e) {
      toast({ title: 'Import failed — check your CSV matches the template', variant: 'destructive' });
    }
    setLoading(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  return (
    <div>
      <Label className="text-sm font-semibold mb-2 flex items-center gap-2">
        <FileSpreadsheet className="w-4 h-4 text-primary" />
        Campaign CSV / Excel
      </Label>

      {rows.length === 0 ? (
        <div
          className={`border-2 border-dashed rounded-2xl p-7 text-center cursor-pointer transition-all
            ${dragActive ? 'border-primary bg-primary/5' : 'border-border/50 hover:border-primary/40 hover:bg-muted/30'}`}
          onDragOver={e => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
        >
          <FileSpreadsheet className={`w-8 h-8 mx-auto mb-2 ${loading ? 'animate-pulse text-primary' : 'text-muted-foreground'}`} />
          <p className="text-sm text-muted-foreground font-medium">
            {loading ? 'Parsing file...' : 'Drop your CSV or Excel file here'}
          </p>
          <p className="text-xs text-muted-foreground/60 mt-1">
            Must match the campaign template — <span className="text-primary font-medium">download it from the Dashboard</span>
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-border/50 bg-card/60 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border/30">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold">{rows.length} rows loaded</span>
              <Badge className="text-[10px] h-5 bg-primary/10 text-primary border-0">Ready</Badge>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive gap-1.5 text-xs h-7"
              onClick={() => onRowsChange([])}
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </Button>
          </div>
          <div className="divide-y divide-border/20 max-h-56 overflow-y-auto">
            <AnimatePresence>
              {rows.map((row, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="px-4 py-2.5"
                >
                  <div
                    className="flex items-center justify-between cursor-pointer"
                    onClick={() => setExpanded(expanded === i ? null : i)}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-[10px] font-mono text-muted-foreground shrink-0">#{i + 1}</span>
                      <span className="text-sm font-medium truncate">{row.product_name || 'Unnamed'}</span>
                      {row.platform && (
                        <Badge variant="outline" className="text-[10px] h-4 shrink-0">{row.platform}</Badge>
                      )}
                      {row.visual_density && (
                        <Badge variant="secondary" className="text-[10px] h-4 shrink-0">{row.visual_density}</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 ml-2">
                      <button onClick={(e) => { e.stopPropagation(); onRowsChange(rows.filter((_, ri) => ri !== i)); }} className="text-muted-foreground hover:text-destructive">
                        <X className="w-3.5 h-3.5" />
                      </button>
                      {expanded === i ? <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />}
                    </div>
                  </div>
                  {expanded === i && (
                    <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                      {row.reference_quote && <div><span className="text-foreground font-medium">Quote:</span> {row.reference_quote}</div>}
                      {row.concept && <div><span className="text-foreground font-medium">Concept:</span> {row.concept}</div>}
                      {row.key_words && <div><span className="text-foreground font-medium">Keywords:</span> {row.key_words}</div>}
                      {row.target_pain_point && <div><span className="text-foreground font-medium">Pain point:</span> {row.target_pain_point}</div>}
                      {row.discount_or_promo && <div><span className="text-foreground font-medium">Promo:</span> {row.discount_or_promo}</div>}
                      {row.store_link && <div className="col-span-2"><span className="text-foreground font-medium">Link:</span> {row.store_link}</div>}
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
      <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={e => processFile(e.target.files[0])} />
    </div>
  );
}