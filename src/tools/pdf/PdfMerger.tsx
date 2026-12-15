import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { ArrowDown, ArrowUp, Download, Loader2, RotateCcw, Trash2 } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { downloadBlob } from '@/src/lib/utils';
import { FileDropZone } from '@/src/components/FileDropZone';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';

export default function PdfMerger() {
  const { lang, showToast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const addFiles = (incoming: File[]) => {
    setError('');
    const pdfs = incoming.filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
    );
    if (pdfs.length === 0) {
      setError(lang === 'ta' ? 'PDF கோப்புகளை மட்டும் தேர்ந்தெடுக்கவும்.' : 'Please select valid PDF files.');
      return;
    }
    setFiles((prev) => [...prev, ...pdfs]);
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= files.length) return;
    const copy = [...files];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    setFiles(copy);
  };

  const mergeAndDownload = async () => {
    if (files.length < 2) {
      setError(
        lang === 'ta'
          ? 'இணைக்க குறைந்தது 2 PDF கோப்புகளைத் தேர்ந்தெடுக்கவும்.'
          : 'Please add at least 2 PDF files to merge.'
      );
      return;
    }
    setBusy(true);
    setError('');
    try {
      const mergedPdf = await PDFDocument.create();
      for (const file of files) {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const copiedPages = await mergedPdf.copyPages(doc, doc.getPageIndices());
        copiedPages.forEach((p) => mergedPdf.addPage(p));
      }
      const outBytes = await mergedPdf.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
      downloadBlob(blob, 'everydayhub-merged.pdf');
      showToast(lang === 'ta' ? 'PDF வெற்றிகரமாக இணைக்கப்பட்டது!' : 'PDFs merged and downloaded!', 'success');
    } catch {
      setError(
        lang === 'ta'
          ? 'PDF கோப்பைப் படிக்க முடியவில்லை (கடவுச்சொல் பூட்டு உள்ளதா எனச் சரிபார்க்கவும்).'
          : 'Could not merge one of the PDF files. Please make sure none are password-protected.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-5">
        <FileDropZone
          accept=".pdf,application/pdf"
          multiple
          onFilesSelected={addFiles}
          hint={lang === 'ta' ? '2 அல்லது அதற்கு மேற்பட்ட PDF கோப்புகள்' : 'Select 2 or more PDF files'}
        />

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        {files.length > 0 && (
          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {files.map((file, idx) => (
              <div key={`${file.name}-${idx}`} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {idx + 1}. {file.name}
                  </div>
                  <div className="text-xs text-slate-500 font-mono tabular-nums">
                    {(file.size / 1024).toFixed(1)} KB
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button type="button" size="icon" variant="ghost" onClick={() => move(idx, -1)} disabled={idx === 0}>
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => move(idx, 1)}
                    disabled={idx === files.length - 1}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={mergeAndDownload} disabled={busy || files.length < 2}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            <span>
              {busy
                ? t(UI_TEXT.actions.processing, lang)
                : lang === 'ta'
                ? 'இணைத்துப் பதிவிறக்கு'
                : 'Merge & Download PDF'}
            </span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setFiles([]);
              setError('');
            }}
            disabled={files.length === 0}
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.reset, lang)}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
