import { useState } from 'react';
import { Contrast, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function luminance([r, g, b]: [number, number, number]): number {
  const a = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

function getContrastRatio(hex1: string, hex2: string): number | null {
  const c1 = hexToRgb(hex1);
  const c2 = hexToRgb(hex2);
  if (!c1 || !c2) return null;
  const l1 = luminance(c1);
  const l2 = luminance(c2);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

export default function HighContrastMode() {
  const { lang, highContrast, setHighContrast, showToast } = useApp();
  const [fg, setFg] = useState('#0F172A');
  const [bg, setBg] = useState('#FFFFFF');

  const ratio = getContrastRatio(fg, bg);
  const passAA = ratio !== null && ratio >= 4.5;
  const passAAA = ratio !== null && ratio >= 7.0;

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {lang === 'ta' ? 'உயர் மாறுபாடு காட்சி முறை' : 'Site-Wide High Contrast Mode'}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {lang === 'ta'
                ? 'எல்லைகள் மற்றும் எழுத்துகளை அதிகத் தெளிவுடன் காட்டும்.'
                : 'Increases border visibility, outline focus rings, and text contrast across EverydayHub.'}
            </p>
          </div>
          <Button
            type="button"
            variant={highContrast ? 'default' : 'outline'}
            onClick={() => {
              const next = !highContrast;
              setHighContrast(next);
              showToast(
                next
                  ? lang === 'ta'
                    ? 'உயர் மாறுபாடு இயக்கப்பட்டது'
                    : 'High Contrast Mode enabled'
                  : lang === 'ta'
                  ? 'உயர் மாறுபாடு நிறுத்தப்பட்டது'
                  : 'High Contrast Mode disabled',
                'info'
              );
            }}
          >
            <Contrast className="h-4 w-4" />
            <span>
              {highContrast
                ? lang === 'ta'
                  ? 'இயக்கத்தில் உள்ளது (நிறுத்து)'
                  : 'Enabled (Turn Off)'
                : lang === 'ta'
                ? 'இயக்கு'
                : 'Enable High Contrast'}
            </span>
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5 sm:p-6 space-y-5">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'ta' ? 'WCAG நிற மாறுபாடு சோதனை' : 'WCAG Text Contrast Checker'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="hc-fg">{lang === 'ta' ? 'எழுத்து நிறம்' : 'Text Colour (Foreground)'}</Label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={fg}
                  onChange={(e) => setFg(e.target.value)}
                  className="h-10 w-12 rounded-lg border border-slate-300 cursor-pointer"
                />
                <Input id="hc-fg" value={fg} onChange={(e) => setFg(e.target.value)} className="font-mono" />
              </div>
            </div>
            <div>
              <Label htmlFor="hc-bg">{lang === 'ta' ? 'பின்னணி நிறம்' : 'Background Colour'}</Label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={bg}
                  onChange={(e) => setBg(e.target.value)}
                  className="h-10 w-12 rounded-lg border border-slate-300 cursor-pointer"
                />
                <Input id="hc-bg" value={bg} onChange={(e) => setBg(e.target.value)} className="font-mono" />
              </div>
            </div>
          </div>

          <div
            className="rounded-xl border border-slate-200 p-5"
            style={{ backgroundColor: bg, color: fg }}
          >
            <div className="text-lg font-bold">
              {lang === 'ta' ? 'மாதிரித் தலைப்பு — Sample Heading' : 'Sample Heading — EverydayHub'}
            </div>
            <p className="mt-1 text-sm">
              {lang === 'ta'
                ? 'இந்த நிறக் கலவையில் உரை எவ்வளவு தெளிவாகத் தெரிகிறது என்பதை இங்கே பார்க்கலாம்.'
                : 'Preview how readable normal body text looks with these two colours.'}
            </p>
          </div>

          {ratio !== null && (
            <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
              <div className="font-mono text-xl font-bold tabular-nums">
                {lang === 'ta' ? 'மாறுபாடு விகிதம்' : 'Contrast Ratio'}: {ratio.toFixed(2)}:1
              </div>
              <div className="flex gap-4 font-semibold">
                <span className={passAA ? 'text-emerald-600' : 'text-red-600'}>
                  WCAG AA: {passAA ? 'Pass ✓' : 'Fail ✗'}
                </span>
                <span className={passAAA ? 'text-emerald-600' : 'text-amber-600'}>
                  WCAG AAA: {passAAA ? 'Pass ✓' : 'Fail'}
                </span>
              </div>
            </div>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setFg('#0F172A');
              setBg('#FFFFFF');
              setHighContrast(false);
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t(UI_TEXT.actions.reset, lang)}</span>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
