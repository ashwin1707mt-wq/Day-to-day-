import { useRef, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { downloadBlob } from '@/src/lib/utils';
import { FileDropZone } from '@/src/components/FileDropZone';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

export default function ImageResizer() {
  const { lang, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [origW, setOrigW] = useState(0);
  const [origH, setOrigH] = useState(0);
  const [width, setWidth] = useState('800');
  const [height, setHeight] = useState('600');
  const [lockRatio, setLockRatio] = useState(true);
  const [previewUrl, setPreviewUrl] = useState('');
  const imgRef = useRef<HTMLImageElement | null>(null);

  const handleSelect = (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      setFile(f);
      setOrigW(img.naturalWidth);
      setOrigH(img.naturalHeight);
      setWidth(String(img.naturalWidth));
      setHeight(String(img.naturalHeight));
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    };
    img.src = url;
  };

  const onWidthChange = (val: string) => {
    setWidth(val);
    const w = parseInt(val, 10);
    if (lockRatio && origW > 0 && !Number.isNaN(w) && w > 0) {
      setHeight(String(Math.round((w * origH) / origW)));
    }
  };

  const onHeightChange = (val: string) => {
    setHeight(val);
    const h = parseInt(val, 10);
    if (lockRatio && origH > 0 && !Number.isNaN(h) && h > 0) {
      setWidth(String(Math.round((h * origW) / origH)));
    }
  };

  const downloadResized = () => {
    if (!file || !previewUrl) return;
    const w = Math.max(1, parseInt(width, 10) || origW);
    const h = Math.max(1, parseInt(height, 10) || origH);
    const drawAndExport = (img: HTMLImageElement) => {
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob((blob) => {
        if (!blob) {
          showToast(lang === 'ta' ? 'படத்தைச் சேமிக்க முடியவில்லை.' : 'Could not export image.', 'error');
          return;
        }
        const base = file.name.replace(/\.[^.]+$/, '');
        downloadBlob(blob, `${base}-${w}x${h}.png`);
        showToast(lang === 'ta' ? 'படம் பதிவிறக்கத்திற்குத் தயார்!' : 'Resized image ready to download!', 'success');
      }, 'image/png');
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
        <FileDropZone
          accept="image/*"
          onFilesSelected={handleSelect}
          hint="PNG, JPG, WebP"
        />

        {file && (
          <>
            <div className="flex flex-wrap gap-2">
              {[
                { label: 'Passport (413×531)', w: 413, h: 531 },
                { label: 'Square (1080×1080)', w: 1080, h: 1080 },
                { label: 'HD (1280×720)', w: 1280, h: 720 },
                { label: '50% Scale', w: Math.round(origW / 2), h: Math.round(origH / 2) },
              ].map((preset) => (
                <Button
                  key={preset.label}
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setLockRatio(false);
                    setWidth(String(preset.w));
                    setHeight(String(preset.h));
                  }}
                >
                  {preset.label}
                </Button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="ir-w">{lang === 'ta' ? 'அகலம் (px)' : 'Width (px)'}</Label>
                <Input id="ir-w" type="number" min="1" value={width} onChange={(e) => onWidthChange(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="ir-h">{lang === 'ta' ? 'உயரம் (px)' : 'Height (px)'}</Label>
                <Input id="ir-h" type="number" min="1" value={height} onChange={(e) => onHeightChange(e.target.value)} />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={lockRatio}
                onChange={(e) => setLockRatio(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
              <span>{lang === 'ta' ? 'விகிதத்தைப் பூட்டு (Lock aspect ratio)' : 'Lock aspect ratio'}</span>
            </label>

            <div className="text-xs text-slate-500 font-mono">
              {lang === 'ta' ? 'அசல் அளவு' : 'Original'}: {origW} × {origH} px
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={downloadResized}>
                <Download className="h-4 w-4" />
                <span>{t(UI_TEXT.actions.download, lang)}</span>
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
