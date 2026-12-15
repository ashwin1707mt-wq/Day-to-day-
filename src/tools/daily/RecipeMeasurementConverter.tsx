import { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { formatNumberIN } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label, Select } from '@/src/components/ui/select';

type VolumeUnit = 'cup' | 'tbsp' | 'tsp' | 'ml' | 'l';
type WeightUnit = 'g' | 'kg' | 'oz' | 'lb';

const VOLUME_TO_ML: Record<VolumeUnit, number> = {
  cup: 240,
  tbsp: 15,
  tsp: 5,
  ml: 1,
  l: 1000,
};

const WEIGHT_TO_G: Record<WeightUnit, number> = {
  g: 1,
  kg: 1000,
  oz: 28.3495,
  lb: 453.592,
};

export default function RecipeMeasurementConverter() {
  const { lang, copyToClipboard } = useApp();
  const [mode, setMode] = useState<'volume' | 'weight' | 'oven'>('volume');
  const [amount, setAmount] = useState('1');
  const [volUnit, setVolUnit] = useState<VolumeUnit>('cup');
  const [wtUnit, setWtUnit] = useState<WeightUnit>('g');
  const [ovenC, setOvenC] = useState('180');

  const num = parseFloat(amount);
  const valid = !Number.isNaN(num) && num >= 0;

  const volumeResults = valid
    ? (Object.keys(VOLUME_TO_ML) as VolumeUnit[]).map((u) => ({
        unit: u,
        value: (num * VOLUME_TO_ML[volUnit]) / VOLUME_TO_ML[u],
      }))
    : [];

  const weightResults = valid
    ? (Object.keys(WEIGHT_TO_G) as WeightUnit[]).map((u) => ({
        unit: u,
        value: (num * WEIGHT_TO_G[wtUnit]) / WEIGHT_TO_G[u],
      }))
    : [];

  const cVal = parseFloat(ovenC);
  const fVal = !Number.isNaN(cVal) ? (cVal * 9) / 5 + 32 : NaN;

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-6">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'volume', en: 'Cups, Spoons & ml', ta: 'கப், ஸ்பூன் & மில்லி' },
            { id: 'weight', en: 'Grams, Kg & Ounces', ta: 'கிராம் & கிலோ' },
            { id: 'oven', en: 'Oven Temperature (°C / °F)', ta: 'ஓவன் வெப்பநிலை' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id as typeof mode)}
              className={`rounded-lg px-4 py-2 text-sm font-medium cursor-pointer ${
                mode === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {lang === 'ta' ? tab.ta : tab.en}
            </button>
          ))}
        </div>

        {mode !== 'oven' ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="rm-amt">{lang === 'ta' ? 'அளவு' : 'Quantity'}</Label>
                <Input
                  id="rm-amt"
                  type="number"
                  min="0"
                  step="0.25"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="rm-unit">{lang === 'ta' ? 'அலகு' : 'Unit'}</Label>
                {mode === 'volume' ? (
                  <Select
                    id="rm-unit"
                    value={volUnit}
                    onChange={(e) => setVolUnit(e.target.value as VolumeUnit)}
                  >
                    <option value="cup">{lang === 'ta' ? 'கப் (Cup - 240ml)' : 'Cup (240 ml)'}</option>
                    <option value="tbsp">{lang === 'ta' ? 'டேபிள்ஸ்பூன் (tbsp - 15ml)' : 'Tablespoon (tbsp)'}</option>
                    <option value="tsp">{lang === 'ta' ? 'டீஸ்பூன் (tsp - 5ml)' : 'Teaspoon (tsp)'}</option>
                    <option value="ml">{lang === 'ta' ? 'மில்லிலிட்டர் (ml)' : 'Milliliters (ml)'}</option>
                    <option value="l">{lang === 'ta' ? 'லிட்டர் (L)' : 'Liters (L)'}</option>
                  </Select>
                ) : (
                  <Select
                    id="rm-unit"
                    value={wtUnit}
                    onChange={(e) => setWtUnit(e.target.value as WeightUnit)}
                  >
                    <option value="g">{lang === 'ta' ? 'கிராம் (g)' : 'Grams (g)'}</option>
                    <option value="kg">{lang === 'ta' ? 'கிலோகிராம் (kg)' : 'Kilograms (kg)'}</option>
                    <option value="oz">{lang === 'ta' ? 'அவுன்ஸ் (oz)' : 'Ounces (oz)'}</option>
                    <option value="lb">{lang === 'ta' ? 'பவுண்ட் (lb)' : 'Pounds (lb)'}</option>
                  </Select>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {(mode === 'volume' ? volumeResults : weightResults).map((r) => (
                <div key={r.unit} className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                  <div className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">
                    {r.unit}
                  </div>
                  <div className="mt-1 text-xl font-bold font-mono tabular-nums">
                    {formatNumberIN(r.value, 2)}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                onClick={() => {
                  const list = (mode === 'volume' ? volumeResults : weightResults)
                    .map((r) => `${formatNumberIN(r.value, 2)} ${r.unit}`)
                    .join(' = ');
                  copyToClipboard(list);
                }}
              >
                <Copy className="h-4 w-4" />
                <span>{t(UI_TEXT.actions.copy, lang)}</span>
              </Button>
              <Button type="button" variant="outline" onClick={() => setAmount('1')}>
                <RotateCcw className="h-4 w-4" />
                <span>{t(UI_TEXT.actions.reset, lang)}</span>
              </Button>
            </div>
          </>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <Label htmlFor="oven-c">{lang === 'ta' ? 'செல்சியஸ் (°C)' : 'Celsius (°C)'}</Label>
              <Input
                id="oven-c"
                type="number"
                value={ovenC}
                onChange={(e) => setOvenC(e.target.value)}
              />
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900 dark:bg-blue-950/40">
              <div className="text-xs font-medium text-blue-700 dark:text-blue-300">
                {lang === 'ta' ? 'ஃபாரன்ஹீட் (°F)' : 'Fahrenheit (°F)'}
              </div>
              <div className="mt-1 text-2xl font-bold font-mono tabular-nums">
                {Number.isNaN(fVal) ? '—' : `${formatNumberIN(fVal, 1)} °F`}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
