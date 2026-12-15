import { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

export default function TemperatureConverter() {
  const { lang, copyToClipboard } = useApp();
  const [c, setC] = useState('37');
  const [f, setF] = useState('98.6');
  const [k, setK] = useState('310.15');

  const updateFromC = (val: string) => {
    setC(val);
    const n = parseFloat(val);
    if (Number.isNaN(n)) {
      setF('');
      setK('');
      return;
    }
    setF(((n * 9) / 5 + 32).toFixed(2));
    setK((n + 273.15).toFixed(2));
  };

  const updateFromF = (val: string) => {
    setF(val);
    const n = parseFloat(val);
    if (Number.isNaN(n)) {
      setC('');
      setK('');
      return;
    }
    const cel = ((n - 32) * 5) / 9;
    setC(cel.toFixed(2));
    setK((cel + 273.15).toFixed(2));
  };

  const updateFromK = (val: string) => {
    setK(val);
    const n = parseFloat(val);
    if (Number.isNaN(n)) {
      setC('');
      setF('');
      return;
    }
    const cel = n - 273.15;
    setC(cel.toFixed(2));
    setF(((cel * 9) / 5 + 32).toFixed(2));
  };

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="tc-c">{lang === 'ta' ? 'செல்சியஸ் (°C)' : 'Celsius (°C)'}</Label>
            <Input id="tc-c" type="number" step="0.1" value={c} onChange={(e) => updateFromC(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="tc-f">{lang === 'ta' ? 'ஃபாரன்ஹீட் (°F)' : 'Fahrenheit (°F)'}</Label>
            <Input id="tc-f" type="number" step="0.1" value={f} onChange={(e) => updateFromF(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="tc-k">{lang === 'ta' ? 'கெல்வின் (K)' : 'Kelvin (K)'}</Label>
            <Input id="tc-k" type="number" step="0.1" value={k} onChange={(e) => updateFromK(e.target.value)} />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <span className="text-slate-500 self-center">
            {lang === 'ta' ? 'விரைவு அளவுகள்:' : 'Quick benchmarks:'}
          </span>
          {[
            { label: lang === 'ta' ? 'பனி உறைநிலை (0°C)' : 'Water Freezes (0°C)', val: '0' },
            { label: lang === 'ta' ? 'உடல் வெப்பம் (37°C)' : 'Body Temp (37°C)', val: '37' },
            { label: lang === 'ta' ? 'நீர் கொதிநிலை (100°C)' : 'Boiling (100°C)', val: '100' },
          ].map((b) => (
            <Button key={b.val} type="button" size="sm" variant="secondary" onClick={() => updateFromC(b.val)}>
              {b.label}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => copyToClipboard(`${c}°C = ${f}°F = ${k}K`)} disabled={!c}>
            <Copy className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.copy, lang)}</span>
          </Button>
          <Button type="button" variant="outline" onClick={() => updateFromC('0')}>
            <RotateCcw className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.reset, lang)}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
