import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, Loader2, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { downloadBlob } from '@/src/lib/utils';
import { FileDropZone } from '@/src/components/FileDropZone';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

function parsePageRanges(input: string, maxPage: number): number[] {
  const pages = new Set<number>();
  const parts = input.split(',').map((s) => s.trim()).filter(Boolean);
  for (const part of parts) {
    if (part.includes('-')) {
      const [aStr, bStr] = part.split('-');
      const a = parseInt(aStr, 10);
      const b = parseInt(bStr, 10);
      if (!Number.isNaN(a) && !Number.isNaN(b) && a >= 1 && b <= maxPage && a <= b) {
        for (let p = a; p <= b; p++) pages.add(p - 1);
      } else {
        throw new Error('Invalid range');
      }
    } else {
      const p = parseInt(part, 10);
      if (!Number.isNaN(p) && p >= 1 && p <= maxPage) {
        pages.add(p - 1);
      } else {
        throw new Error('Invalid page');
      }
    }
  }
  return Array.from(pages).sort((a, b) => a - b);
}

export default function PdfSplitter() {
  const { lang, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [rangeText, setRangeText] = useState('1');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError('');
    setBusy(true);
    try {
      const bytes = await f.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const count = doc.getPageCount();
      setFile(f);
      setPageCount(count);
      setRangeText(count > 1 ? `1-${Math.min(2, count)}` : '1');
    } catch {
      setError(lang === 'ta' ? 'சரியான PDF கோப்பைத் தேர்ந்தெடுக்கவும்.' : 'Unable to read PDF file.');
    } finally {
      setBusy(false);
    }
  };

  const extractPages = async () => {
    if (!file) return;
    setError('');
    let indices: number[];
    try {
      indices = parsePageRanges(rangeText, pageCount);
      if (indices.length === 0) throw new Error('empty');
    } catch {
      setError(
        lang === 'ta'
          ? `1 முதல் ${pageCount} வரை சரியான பக்க எண்களை உள்ளிடவும் (எ.கா. 1-3, 5).`
          : `Enter valid page numbers between 1 and ${pageCount} (e.g. 1-3, 5).`
      );
      return;
    }

    setBusy(true);
    try {
      const bytes = await file.arrayBuffer();
      const src = await PDFDocument.load(bytes);
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, indices);
      copied.forEach((p) => out.addPage(p));
      const outBytes = await out.save();
      downloadBlob(new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' }), `split-${file.name}`);
      showToast(lang === 'ta' ? 'பக்கங்கள் பிரித்தெடுக்கப்பட்டன!' : 'Extracted pages downloaded!', 'success');
    } catch {
      setError(lang === 'ta' ? 'பிரித்தெடுப்பதில் பிழை ஏற்பட்டது.' : 'Failed to extract pages.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-5">
        <FileDropZone
          accept=".pdf,application/pdf"
          onFilesSelected={handleFile}
          hint={lang === 'ta' ? 'ஒரு PDF கோப்பைத் தேர்ந்தெடுக்கவும்' : 'Select a PDF file to split'}
        />

        {file && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-semibold text-slate-900 dark:text-slate-100">{file.name}</span>
              <span className="font-mono text-xs text-blue-600 dark:text-blue-400">
                {lang === 'ta' ? `மொத்த பக்கங்கள்: ${pageCount}` : `Total Pages: ${pageCount}`}
              </span>
            </div>

            <div>
              <Label htmlFor="split-range">
                {lang === 'ta'
                  ? 'பிரித்தெடுக்க வேண்டிய பக்கங்கள் (எ.கா. 1-2, 4)'
                  : 'Pages to Extract (e.g. 1-3, 5)'}
              </Label>
              <Input
                id="split-range"
                value={rangeText}
                onChange={(e) => setRangeText(e.target.value)}
                placeholder="1-3, 5"
              />
            </div>
          </div>
        )}

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={extractPages} disabled={!file || busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            <span>{lang === 'ta' ? 'பிரித்துப் பதிவிறக்கு' : 'Extract & Download PDF'}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setFile(null);
              setPageCount(0);
              setError('');
            }}
            disabled={!file}
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.reset, lang)}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
