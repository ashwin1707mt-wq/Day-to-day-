import { useRef, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { downloadBlob } from '@/src/lib/utils';
import { FileDropZone } from '@/src/components/FileDropZone';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Label, Select } from '@/src/components/ui/select';

export default function ImageFormatConverter() {
  const { lang, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [target, setTarget] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [previewUrl, setPreviewUrl] = useState('');
  const imgRef = useRef<HTMLImageElement | null>(null);

  const handleSelect = (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
    };
    img.src = url;
    setFile(f);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
  };

  const convertAndDownload = () => {
    if (!file || !previewUrl) return;
    const drawAndExport = (img: HTMLImageElement) => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      if (target === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            showToast(lang === 'ta' ? 'படத்தை மாற்ற முடியவில்லை.' : 'Could not convert image.', 'error');
            return;
          }
          const ext = target === 'image/png' ? 'png' : target === 'image/webp' ? 'webp' : 'jpg';
          const base = file.name.replace(/\.[^.]+$/, '');
          downloadBlob(blob, `${base}.${ext}`);
          showToast(lang === 'ta' ? 'படம் மாற்றப்பட்டது!' : 'Converted image ready to download!', 'success');
        },
        target,
        0.92
      );
    };

    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      drawAndExport(imgRef.current);
      return;
    }

    const img = new Image();
    img.onload = () => drawAndExport(img);
    img.src = previewUrl;
  };

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-5">
        <FileDropZone accept="image/*" onFilesSelected={handleSelect} hint="JPG, PNG, WebP, GIF, BMP" />

        {file && (
          <>
            <div className="sm:w-64">
              <Label htmlFor="ifc-target">{lang === 'ta' ? 'மாற்ற வேண்டிய வடிவம்' : 'Convert To'}</Label>
              <Select
                id="ifc-target"
                value={target}
                onChange={(e) => setTarget(e.target.value as typeof target)}
              >
                <option value="image/png">PNG (.png)</option>
                <option value="image/jpeg">JPEG (.jpg)</option>
                <option value="image/webp">WebP (.webp)</option>
              </Select>
            </div>

            {previewUrl && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <img src={previewUrl} alt="Preview" className="max-h-64 mx-auto rounded-lg object-contain" />
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={convertAndDownload}>
                <Download className="h-4 w-4" />
                <span>{t(UI_TEXT.actions.convert, lang)} & {t(UI_TEXT.actions.download, lang)}</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setFile(null);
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
