import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { ArrowDown, ArrowUp, Download, Loader2, RotateCcw, Trash2 } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { downloadBlob } from '@/src/lib/utils';
import { FileDropZone } from '@/src/components/FileDropZone';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';

function imageFileToPngBytes(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        return reject(new Error('No canvas'));
      }
      ctx.drawImage(img, 0, 0);
      canvas.toBlob((blob) => {
        URL.revokeObjectURL(url);
        if (!blob) return reject(new Error('Blob failed'));
        blob.arrayBuffer().then(resolve).catch(reject);
      }, 'image/png');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Load failed'));
    };
    img.src = url;
  });
}

export default function ImageToPdf() {
  const { lang, showToast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const addFiles = (incoming: File[]) => {
    setError('');
    const imgs = incoming.filter((f) => f.type.startsWith('image/'));
    if (imgs.length === 0) {
      setError(lang === 'ta' ? 'படக் கோப்புகளை மட்டும் தேர்ந்தெடுக்கவும்.' : 'Please select image files.');
      return;
    }
    setFiles((prev) => [...prev, ...imgs]);
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= files.length) return;
    const copy = [...files];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    setFiles(copy);
  };

  const buildPdf = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setError('');
    try {
      const pdf = await PDFDocument.create();
      const A4_W = 595.28;
      const A4_H = 841.89;
      const margin = 28;

      for (const file of files) {
        const pngBytes = await imageFileToPngBytes(file);
        const embedded = await pdf.embedPng(pngBytes);
        const page = pdf.addPage([A4_W, A4_H]);

        const maxW = A4_W - margin * 2;
        const maxH = A4_H - margin * 2;
        const scale = Math.min(maxW / embedded.width, maxH / embedded.height, 1);
        const drawW = embedded.width * scale;
        const drawH = embedded.height * scale;

        page.drawImage(embedded, {
          x: (A4_W - drawW) / 2,
          y: (A4_H - drawH) / 2,
          width: drawW,
          height: drawH,
        });
      }

      const bytes = await pdf.save();
      downloadBlob(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }), 'everydayhub-images.pdf');
      showToast(lang === 'ta' ? 'PDF உருவாக்கப்பட்டது!' : 'PDF created and downloaded!', 'success');
    } catch {
      setError(lang === 'ta' ? 'படங்களை PDF-ஆக மாற்ற முடியவில்லை.' : 'Failed to convert images to PDF.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-5">
        <FileDropZone
          accept="image/*"
          multiple
          onFilesSelected={addFiles}
          hint="JPG, PNG, WebP"
        />

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        {files.length > 0 && (
          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {files.map((file, idx) => (
              <div key={`${file.name}-${idx}`} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <span className="text-sm font-medium truncate">
                  {idx + 1}. {file.name}
                </span>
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
          <Button type="button" onClick={buildPdf} disabled={busy || files.length === 0}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            <span>{lang === 'ta' ? 'PDF-ஆக பதிவிறக்கு' : 'Create & Download PDF'}</span>
          </Button>
          <Button type="button" variant="outline" onClick={() => setFiles([])} disabled={files.length === 0}>
            <RotateCcw className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.reset, lang)}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
