import React, { useRef, useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { FileSpreadsheet, Upload, X, CheckCircle2, AlertCircle, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';

function parseCsv(text) {
  const lines = text.trim().split('\n');
  if (lines.length < 2) return [];
  const rawHeaders = lines[0].split(',').map(h => h.replace(/"/g, '').trim().toLowerCase());
  const headerMap = {};
  rawHeaders.forEach((h, i) => {
    if (h.includes('post_num') || h.includes('post num') || h === 'num' || h === '#') headerMap.post_num = i;
    if (h.includes('core_topic') || h.includes('core topic') || h.includes('topic')) headerMap.core_topic = i;
    if (h.includes('suggested_vibe') || h.includes('suggested vibe') || h.includes('vibe')) headerMap.suggested_vibe = i;
  });
  return lines.slice(1).filter(l => l.trim()).map(line => {
    const cols = line.match(/(".*?"|[^,]+|(?<=,)(?=,)|^(?=,))/g) || line.split(',');
    const clean = cols.map(c => c.replace(/^"|"$/g, '').trim());
    return {
      post_num: headerMap.post_num !== undefined ? clean[headerMap.post_num] : '',
      core_topic: headerMap.core_topic !== undefined ? clean[headerMap.core_topic] : '',
      suggested_vibe: headerMap.suggested_vibe !== undefined ? clean[headerMap.suggested_vibe] : '',
    };
  }).filter(r => r.core_topic || r.suggested_vibe);
}

export default function NotionCsvImporter({ rows, onRowsChange }) {
  const { lang } = useLanguage();
  const { toast } = useToast();
  const fileRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [fileName, setFileName] = useState('');

  const handleFile = async (file) => {
    if (!file) return;
    setParsing(true);
    setFileName(file.name);

    if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
      try {
        const url = await base44.integrations.Core.UploadFile({ file });
        const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
          file_url: url.file_url,
          json_schema: {
            type: 'object',
            properties: {
              rows: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    post_num: { type: 'string' },
                    core_topic: { type: 'string' },
                    suggested_vibe: { type: 'string' },
                  }
                }
              }
            }
          }
        });
        if (result.status === 'success' && Array.isArray(result.output?.rows)) {
          onRowsChange(result.output.rows);
          toast({ title: lang === 'en' ? `${result.output.rows.length} rows imported!` : `¡${result.output.rows.length} filas importadas!` });
        } else {
          toast({ title: lang === 'en' ? 'Could not parse Excel file' : 'No se pudo leer el Excel', variant: 'destructive' });
        }
      } catch {
        toast({ title: lang === 'en' ? 'Parse failed' : 'Error al analizar', variant: 'destructive' });
      }
    } else {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target.result;
        const parsed = parseCsv(text);
        if (parsed.length === 0) {
          toast({
            title: lang === 'en'
              ? 'No rows found. Check columns: Post_Num, Core_Topic, Suggested_Vibe'
              : 'Sin filas. Verifica columnas: Post_Num, Core_Topic, Suggested_Vibe',
            variant: 'destructive'
          });
        } else {
          onRowsChange(parsed);
          toast({ title: lang === 'en' ? `${parsed.length} rows imported!` : `¡${parsed.length} filas importadas!` });
        }
        setParsing(false);
      };
      reader.readAsText(file);
      return;
    }
    setParsing(false);
  };

  const removeRow = (i) => onRowsChange(rows.filter((_, idx) => idx !== i));

  return (
    <div className="rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm overflow-hidden">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center">
            <FileSpreadsheet className="w-5 h-5 text-accent" />
          </div>
          <div>
            <p className="font-heading font-semibold text-sm">
              {lang === 'en' ? 'Notion CSV Importer' : 'Importador CSV de Notion'}
            </p>
            <p className="text-xs text-muted-foreground">
              {rows.length > 0
                ? (lang === 'en' ? `${rows.length} rows ready — ${fileName}` : `${rows.length} filas listas — ${fileName}`)
                : (lang === 'en' ? 'Upload CSV/Excel with Post_Num, Core_Topic, Suggested_Vibe' : 'Sube CSV/Excel con Post_Num, Core_Topic, Suggested_Vibe')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {rows.length > 0 && (
            <>
              <Badge className="bg-accent/10 text-accent border-0 text-xs font-bold">{rows.length} rows</Badge>
              <Button variant="ghost" size="icon" className="w-7 h-7" onClick={() => setExpanded(e => !e)}>
                {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </Button>
              <Button variant="ghost" size="icon" className="w-7 h-7 text-destructive hover:text-destructive" onClick={() => { onRowsChange([]); setFileName(''); }}>
                <X className="w-4 h-4" />
              </Button>
            </>
          )}
          {rows.length === 0 && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => fileRef.current?.click()}
              disabled={parsing}
              className="gap-2 text-xs"
            >
              {parsing
                ? <span className="w-3.5 h-3.5 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
                : <Upload className="w-3.5 h-3.5" />}
              {parsing
                ? (lang === 'en' ? 'Parsing...' : 'Analizando...')
                : (lang === 'en' ? 'Upload File' : 'Subir Archivo')}
            </Button>
          )}
          <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={e => handleFile(e.target.files[0])} />
        </div>
      </div>

      {rows.length === 0 && (
        <div
          className={`mx-4 mb-4 border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all
            ${dragActive ? 'border-accent bg-accent/5' : 'border-border/40 hover:border-accent/40'}`}
          onDragOver={e => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={e => { e.preventDefault(); setDragActive(false); handleFile(e.dataTransfer.files[0]); }}
          onClick={() => fileRef.current?.click()}
        >
          <FileSpreadsheet className="w-7 h-7 mx-auto mb-2 text-muted-foreground/50" />
          <p className="text-xs text-muted-foreground">
            {lang === 'en' ? 'Drop your Notion export here (.csv or .xlsx)' : 'Arrastra tu exportación de Notion aquí (.csv o .xlsx)'}
          </p>
          <p className="text-[10px] text-muted-foreground/60 mt-1">
            {lang === 'en' ? 'Required columns: Post_Num · Core_Topic · Suggested_Vibe' : 'Columnas requeridas: Post_Num · Core_Topic · Suggested_Vibe'}
          </p>
        </div>
      )}

      <AnimatePresence>
        {expanded && rows.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 max-h-52 overflow-y-auto space-y-1.5">
              {rows.map((row, i) => (
                <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg bg-muted/40 text-xs group">
                  <span className="font-mono font-bold text-muted-foreground w-6 shrink-0">#{row.post_num || i + 1}</span>
                  <span className="font-semibold flex-1 truncate">{row.core_topic}</span>
                  <Badge variant="outline" className="text-[10px] truncate max-w-[100px]">{row.suggested_vibe}</Badge>
                  <button onClick={() => removeRow(i)} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}