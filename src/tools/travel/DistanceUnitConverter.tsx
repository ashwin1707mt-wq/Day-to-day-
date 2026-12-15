import { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { formatNumberIN } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label, Select } from '@/src/components/ui/select';

type DistUnit = 'km' | 'mi' | 'm' | 'ft' | 'yd' | 'cm' | 'in' | 'nmi';

const TO_METERS: Record<DistUnit, number> = {
  km: 1000,
  mi: 1609.344,
  m: 1,
  ft: 0.3048,
  yd: 0.9144,
  cm: 0.01,
  in: 0.0254,
  nmi: 1852,
};

const LABELS: Record<DistUnit, { en: string; ta: string }> = {
  km: { en: 'Kilometers (km)', ta: 'கிலோமீட்டர் (km)' },
  mi: { en: 'Miles (mi)', ta: 'மைல்கள் (mi)' },
  m: { en: 'Meters (m)', ta: 'மீட்டர் (m)' },
  ft: { en: 'Feet (ft)', ta: 'அடி (ft)' },
  yd: { en: 'Yards (yd)', ta: 'கஜம் (yd)' },
  cm: { en: 'Centimeters (cm)', ta: 'சென்டிமீட்டர் (cm)' },
  in: { en: 'Inches (in)', ta: 'அங்குலம் (in)' },
  nmi: { en: 'Nautical Miles (nmi)', ta: 'கடல் மைல் (nmi)' },
};

export default function DistanceUnitConverter() {
  const { lang, copyToClipboard } = useApp();
  const [value, setValue] = useState('10');
  const [unit, setUnit] = useState<DistUnit>('km');

  const num = parseFloat(value);
  const valid = !Number.isNaN(num) && num >= 0;
  const meters = valid ? num * TO_METERS[unit] : 0;

  const conversions = (Object.keys(TO_METERS) as DistUnit[]).map((u) => ({
    unit: u,
    label: LABELS[u],
    val: meters / TO_METERS[u],
  }));

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="du-val">{lang === 'ta' ? 'தூரம்' : 'Value'}</Label>
            <Input
              id="du-val"
              type="number"
              min="0"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="du-unit">{lang === 'ta' ? 'அலகு' : 'From Unit'}</Label>
            <Select
              id="du-unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value as DistUnit)}
            >
              {(Object.keys(TO_METERS) as DistUnit[]).map((u) => (
                <option key={u} value={u}>
                  {t(LABELS[u], lang)}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {!valid ? (
          <p className="text-sm text-red-600 dark:text-red-400">{t(UI_TEXT.errors.invalidNumber, lang)}</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {conversions.map((c) => (
              <div key={c.unit} className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">{t(c.label, lang)}</div>
                <div className="mt-1 text-lg font-bold font-mono tabular-nums">
                  {formatNumberIN(c.val, 4)}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <Button
            type="button"
            disabled={!valid}
            onClick={() =>
              copyToClipboard(
                conversions.map((c) => `${formatNumberIN(c.val, 4)} ${c.unit}`).join(' = ')
              )
            }
          >
            <Copy className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.copy, lang)}</span>
          </Button>
          <Button type="button" variant="outline" onClick={() => setValue('0')}>
            <RotateCcw className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.reset, lang)}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
