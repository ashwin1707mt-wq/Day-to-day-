import { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return [37, 99, 235];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

export default function ColourPicker() {
  const { lang, copyToClipboard } = useApp();
  const [hex, setHex] = useState('#2563EB');

  const validHex = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex.toUpperCase() : '#2563EB';
  const [r, g, b] = hexToRgb(validHex);
  const [h, s, l] = rgbToHsl(r, g, b);

  const rgbStr = `rgb(${r}, ${g}, ${b})`;
  const hslStr = `hsl(${h}, ${s}%, ${l}%)`;

  const shades = [20, 35, 50, 65, 80].map((light) => `hsl(${h}, ${s}%, ${light}%)`);

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row gap-5 items-stretch sm:items-center">
          <input
            type="color"
            value={validHex}
            onChange={(e) => setHex(e.target.value.toUpperCase())}
            aria-label="Pick colour"
            className="h-28 w-full sm:w-36 rounded-xl border border-slate-200 cursor-pointer dark:border-slate-700"
          />
          <div className="flex-1 space-y-3">
            <div>
              <Label htmlFor="cp-hex">HEX</Label>
              <div className="flex gap-2">
                <Input
                  id="cp-hex"
                  value={hex}
                  onChange={(e) => setHex(e.target.value.toUpperCase())}
                  className="font-mono"
                />
                <Button type="button" variant="secondary" onClick={() => copyToClipboard(validHex)}>
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono dark:border-slate-800">
                <span>{rgbStr}</span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(rgbStr)}
                  className="text-blue-600 hover:underline cursor-pointer"
                >
                  {t(UI_TEXT.actions.copy, lang)}
                </button>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono dark:border-slate-800">
                <span>{hslStr}</span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(hslStr)}
                  className="text-blue-600 hover:underline cursor-pointer"
                >
                  {t(UI_TEXT.actions.copy, lang)}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
            {lang === 'ta' ? 'பொருந்தும் நிற வரிசை (Shades)' : 'Matching Shades (Click to Copy)'}
          </div>
          <div className="grid grid-cols-5 gap-2">
            {shades.map((sh, i) => (
              <button
                key={i}
                type="button"
                onClick={() => copyToClipboard(sh)}
                style={{ backgroundColor: sh }}
                className="h-14 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer transition-transform hover:scale-[1.03]"
                title={sh}
              />
            ))}
          </div>
        </div>

        <Button type="button" variant="outline" onClick={() => setHex('#2563EB')}>
          <RotateCcw className="h-4 w-4" />
          <span>{t(UI_TEXT.actions.reset, lang)}</span>
        </Button>
      </CardContent>
    </Card>
  );
}
