import { useEffect, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { downloadBlob } from '@/src/lib/utils';
import { FileDropZone } from '@/src/components/FileDropZone';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Label, Select } from '@/src/components/ui/select';

export default function ImageCompressor() {
  const { lang, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(75);
  const [format, setFormat] = useState<'image/jpeg' | 'image/webp'>('image/jpeg');
  const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    if (!file) return;
    let active = true;
    const img = new Image();
    const srcUrl = URL.createObjectURL(file);

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(srcUrl);
          if (!active || !blob) return;
          setCompressedBlob(blob);
          setPreviewUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return URL.createObjectURL(blob);
          });
        },
        format,
        quality / 100
      );
    };
    img.src = srcUrl;

    return () => {
      active = false;
    };
  }, [file, quality, format]);

  const savedPct =
    file && compressedBlob
      ? Math.round(((file.size - compressedBlob.size) / file.size) * 100)
      : 0;

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-5">
        <FileDropZone
          accept="image/*"
          onFilesSelected={(files) => setFile(files[0] || null)}
          hint="PNG, JPG, WebP"
        />

        {file && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div>
                <Label htmlFor="ic-qual">
                  {lang === 'ta' ? 'படத்தின் தரம்' : 'Compression Quality'}: {quality}%
                </Label>
                <input
                  id="ic-qual"
                  type="range"
                  min="10"
                  max="95"
                  step="5"
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>
              <div>
                <Label htmlFor="ic-fmt">{lang === 'ta' ? 'வெளியீட்டு வடிவம்' : 'Output Format'}</Label>
                <Select
                  id="ic-fmt"
                  value={format}
                  onChange={(e) => setFormat(e.target.value as 'image/jpeg' | 'image/webp')}
                >
                  <option value="image/jpeg">JPEG (.jpg)</option>
                  <option value="image/webp">WebP (.webp)</option>
                </Select>
              </div>
            </div>

            {compressedBlob && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-lg border border-slate-200 p-3.5 dark:border-slate-800">
                  <div className="text-xs text-slate-500">{lang === 'ta' ? 'அசல் அளவு' : 'Original Size'}</div>
                  <div className="font-mono text-lg font-bold tabular-nums">
                    {(file.size / 1024).toFixed(1)} KB
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 p-3.5 dark:border-slate-800">
                  <div className="text-xs text-slate-500">{lang === 'ta' ? 'குறைக்கப்பட்ட அளவு' : 'Compressed Size'}</div>
                  <div className="font-mono text-lg font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                    {(compressedBlob.size / 1024).toFixed(1)} KB
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 p-3.5 dark:border-slate-800">
                  <div className="text-xs text-slate-500">{lang === 'ta' ? 'சேமித்த அளவு' : 'Size Reduction'}</div>
                  <div className="font-mono text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {savedPct > 0 ? `-${savedPct}%` : `${Math.abs(savedPct)}% larger`}
                  </div>
                </div>
              </div>
            )}

            {previewUrl && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <img
                  src={previewUrl}
                  alt="Compressed preview"
                  className="max-h-72 mx-auto rounded-lg object-contain"
                />
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                disabled={!compressedBlob}
                onClick={() => {
                  if (!compressedBlob) return;
                  const ext = format === 'image/webp' ? 'webp' : 'jpg';
                  const base = file.name.replace(/\.[^.]+$/, '');
                  downloadBlob(compressedBlob, `${base}-compressed.${ext}`);
                  showToast(
                    lang === 'ta'
                      ? 'சுருக்கப்பட்ட படம் பதிவிறக்கத்திற்குத் தயார்!'
                      : 'Compressed image ready to download!',
                    'success'
                  );
                }}
              >
                <Download className="h-4 w-4" />
                <span>{t(UI_TEXT.actions.download, lang)}</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setFile(null);
                  setCompressedBlob(null);
                  setPreviewUrl('');
                }}
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t(UI_TEXT.actions.reset, lang)}</span>
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
