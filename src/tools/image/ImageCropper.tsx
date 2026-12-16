import { useRef, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { downloadBlob } from '@/src/lib/utils';
import { FileDropZone } from '@/src/components/FileDropZone';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Label } from '@/src/components/ui/select';

export default function ImageCropper() {
  const { lang, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [imgSrc, setImgSrc] = useState('');
  const [natW, setNatW] = useState(0);
  const [natH, setNatH] = useState(0);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Crop region in percentages 0-100
  const [xPct, setXPct] = useState(10);
  const [yPct, setYPct] = useState(10);
  const [wPct, setWPct] = useState(80);
  const [hPct, setHPct] = useState(80);

  const handleSelect = (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      setFile(f);
      setImgSrc((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      setNatW(img.naturalWidth);
      setNatH(img.naturalHeight);
      setXPct(10);
      setYPct(10);
      setWPct(80);
      setHPct(80);
    };
    img.src = url;
  };

  const applyAspect = (ratioW: number, ratioH: number) => {
    if (!natW || !natH) return;
    const targetRatio = ratioW / ratioH;
    let cw = natW * 0.8;
    let ch = cw / targetRatio;
    if (ch > natH * 0.8) {
      ch = natH * 0.8;
      cw = ch * targetRatio;
    }
    const wp = Math.round((cw / natW) * 100);
    const hp = Math.round((ch / natH) * 100);
    setWPct(wp);
    setHPct(hp);
    setXPct(Math.round((100 - wp) / 2));
    setYPct(Math.round((100 - hp) / 2));
  };

  const downloadCrop = () => {
    if (!file || !imgSrc) return;
    const drawAndExport = (img: HTMLImageElement) => {
      const sx = Math.round((xPct / 100) * natW);
      const sy = Math.round((yPct / 100) * natH);
      const sw = Math.max(1, Math.round((wPct / 100) * natW));
      const sh = Math.max(1, Math.round((hPct / 100) * natH));
      const canvas = document.createElement('canvas');
      canvas.width = sw;
      canvas.height = sh;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      canvas.toBlob((blob) => {
        if (!blob) {
          showToast(lang === 'ta' ? 'படத்தை வெட்ட முடியவில்லை.' : 'Could not crop image.', 'error');
          return;
        }
        const base = file.name.replace(/\.[^.]+$/, '');
        downloadBlob(blob, `${base}-cropped.png`);
        showToast(lang === 'ta' ? 'வெட்டிய படம் பதிவிறக்கத்திற்குத் தயார்!' : 'Cropped image ready to download!', 'success');
      }, 'image/png');
    };

    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      drawAndExport(imgRef.current);
      return;
    }

    const img = new Image();
    img.onload = () => drawAndExport(img);
    img.src = imgSrc;
  };

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-5">
        <FileDropZone accept="image/*" onFilesSelected={handleSelect} hint="JPG, PNG, WebP" />

        {file && imgSrc && (
          <>
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="secondary" onClick={() => applyAspect(1, 1)}>
                1:1 (Square)
              </Button>
              <Button type="button" size="sm" variant="secondary" onClick={() => applyAspect(4, 3)}>
                4:3
              </Button>
              <Button type="button" size="sm" variant="secondary" onClick={() => applyAspect(16, 9)}>
                16:9
              </Button>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => {
                  setXPct(0);
                  setYPct(0);
                  setWPct(100);
                  setHPct(100);
                }}
              >
                {lang === 'ta' ? 'முழுப் படம்' : 'Full Image'}
              </Button>
            </div>

            <div className="relative mx-auto w-fit max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900 dark:border-slate-800">
              <img src={imgSrc} alt="Crop target" className="max-h-80 block select-none opacity-60" />
              <div
                className="absolute border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.45)] pointer-events-none"
                style={{
                  left: `${xPct}%`,
                  top: `${yPct}%`,
                  width: `${wPct}%`,
                  height: `${hPct}%`,
                }}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <Label>Left X: {xPct}%</Label>
                <input
                  type="range"
                  min="0"
                  max={Math.max(0, 95 - wPct)}
                  value={xPct}
                  onChange={(e) => setXPct(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>
              <div>
                <Label>Top Y: {yPct}%</Label>
                <input
                  type="range"
                  min="0"
                  max={Math.max(0, 95 - hPct)}
                  value={yPct}
                  onChange={(e) => setYPct(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>
              <div>
                <Label>{lang === 'ta' ? 'அகலம்' : 'Width'}: {wPct}%</Label>
                <input
                  type="range"
                  min="5"
                  max={100 - xPct}
                  value={wPct}
                  onChange={(e) => setWPct(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>
              <div>
                <Label>{lang === 'ta' ? 'உயரம்' : 'Height'}: {hPct}%</Label>
                <input
                  type="range"
                  min="5"
                  max={100 - yPct}
                  value={hPct}
                  onChange={(e) => setHPct(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>
            </div>

            <div className="text-xs font-mono text-slate-500 tabular-nums">
              {lang === 'ta' ? 'வெட்டப்படும் அளவு' : 'Output pixels'}:{' '}
              {Math.round((wPct / 100) * natW)} × {Math.round((hPct / 100) * natH)} px
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={downloadCrop}>
                <Download className="h-4 w-4" />
                <span>{lang === 'ta' ? 'வெட்டிப் பதிவிறக்கு' : 'Crop & Download PNG'}</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setFile(null);
                  setImgSrc('');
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
