import { useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { Download, Loader2, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { dataUrlToBlob, downloadBlob } from '@/src/lib/utils';
import { FileDropZone } from '@/src/components/FileDropZone';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Label, Select } from '@/src/components/ui/select';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

interface RenderedPage {
  pageNum: number;
  dataUrl: string;
}

export default function PdfToImage() {
  const { lang, showToast } = useApp();
  const [format, setFormat] = useState<'png' | 'jpeg'>('png');
  const [pages, setPages] = useState<RenderedPage[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState('');

  const handleFile = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError('');
    setBusy(true);
    setPages([]);
    setFileName(file.name.replace(/\.pdf$/i, ''));

    try {
      const buffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
      const rendered: RenderedPage[] = [];
      const limit = Math.min(pdf.numPages, 25);

      for (let p = 1; p <= limit; p++) {
        const page = await pdf.getPage(p);
        const viewport = page.getViewport({ scale: 1.75 });
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) continue;
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        rendered.push({
          pageNum: p,
          dataUrl: canvas.toDataURL(`image/${format}`, 0.92),
        });
      }
      setPages(rendered);
    } catch {
      setError(
        lang === 'ta'
          ? 'PDF பக்கங்களைப் படமாக மாற்ற முடியவில்லை.'
          : 'Failed to render PDF pages. Please check that the file is a valid PDF.'
      );
    } finally {
      setBusy(false);
    }
  };

  const downloadPage = (page: RenderedPage) => {
    const blob = dataUrlToBlob(page.dataUrl);
    downloadBlob(blob, `${fileName || 'page'}-${page.pageNum}.${format === 'jpeg' ? 'jpg' : 'png'}`);
    showToast(lang === 'ta' ? 'படம் பதிவிறக்கத்திற்குத் தயார்!' : 'Image ready to download!', 'success');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-5">
          <div className="sm:w-56">
            <Label htmlFor="pti-fmt">{lang === 'ta' ? 'பட வடிவம்' : 'Output Image Format'}</Label>
            <Select id="pti-fmt" value={format} onChange={(e) => setFormat(e.target.value as 'png' | 'jpeg')}>
              <option value="png">PNG (High Clarity)</option>
              <option value="jpeg">JPG (Smaller Size)</option>
            </Select>
          </div>

          <FileDropZone
            accept=".pdf,application/pdf"
            onFilesSelected={handleFile}
            hint={lang === 'ta' ? 'முதல் 25 பக்கங்கள் வரை படமாக மாற்றப்படும்' : 'Renders up to 25 pages locally in your browser'}
          />

          {busy && (
            <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{t(UI_TEXT.actions.processing, lang)}</span>
            </div>
          )}

          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

          {pages.length > 0 && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setPages([]);
                setError('');
              }}
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.reset, lang)}</span>
            </Button>
          )}
        </CardContent>
      </Card>

      {pages.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {pages.map((p) => (
            <Card key={p.pageNum}>
              <CardContent className="p-4 space-y-3">
                <img
                  src={p.dataUrl}
                  alt={`Page ${p.pageNum}`}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800"
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    {lang === 'ta' ? `பக்கம் ${p.pageNum}` : `Page ${p.pageNum}`}
                  </span>
                  <Button type="button" size="sm" onClick={() => downloadPage(p)}>
                    <Download className="h-3.5 w-3.5" />
                    <span>{t(UI_TEXT.actions.download, lang)}</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
