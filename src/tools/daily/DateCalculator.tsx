import { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

export default function DateCalculator() {
  const { lang, copyToClipboard } = useApp();
  const todayStr = new Date().toISOString().split('T')[0];

  const [baseDate, setBaseDate] = useState(todayStr);
  const [operation, setOperation] = useState<'add' | 'sub'>('add');
  const [years, setYears] = useState('0');
  const [months, setMonths] = useState('0');
  const [weeks, setWeeks] = useState('0');
  const [days, setDays] = useState('30');

  const sign = operation === 'add' ? 1 : -1;
  const dObj = baseDate ? new Date(`${baseDate}T12:00:00`) : null;

  let resultDate: Date | null = null;
  if (dObj && !Number.isNaN(dObj.getTime())) {
    const next = new Date(dObj);
    next.setFullYear(next.getFullYear() + sign * (parseInt(years, 10) || 0));
    next.setMonth(next.getMonth() + sign * (parseInt(months, 10) || 0));
    next.setDate(
      next.getDate() +
        sign * ((parseInt(weeks, 10) || 0) * 7 + (parseInt(days, 10) || 0))
    );
    resultDate = next;
  }

  const formatted = resultDate
    ? resultDate.toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  const isoDate = resultDate ? resultDate.toISOString().split('T')[0] : '';

  const reset = () => {
    setBaseDate(todayStr);
    setOperation('add');
    setYears('0');
    setMonths('0');
    setWeeks('0');
    setDays('0');
  };

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <Label htmlFor="dc-base">{lang === 'ta' ? 'தொடக்க தேதி' : 'Start Date'}</Label>
            <Input
              id="dc-base"
              type="date"
              value={baseDate}
              onChange={(e) => setBaseDate(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setOperation('add')}
              className={`flex-1 h-10 rounded-lg text-sm font-medium cursor-pointer ${
                operation === 'add'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {lang === 'ta' ? '+ கூட்டுக (Add)' : '+ Add'}
            </button>
            <button
              type="button"
              onClick={() => setOperation('sub')}
              className={`flex-1 h-10 rounded-lg text-sm font-medium cursor-pointer ${
                operation === 'sub'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {lang === 'ta' ? '− கழிக்க (Subtract)' : '− Subtract'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <Label htmlFor="dc-y">{lang === 'ta' ? 'வருடங்கள்' : 'Years'}</Label>
            <Input id="dc-y" type="number" min="0" value={years} onChange={(e) => setYears(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="dc-m">{lang === 'ta' ? 'மாதங்கள்' : 'Months'}</Label>
            <Input id="dc-m" type="number" min="0" value={months} onChange={(e) => setMonths(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="dc-w">{lang === 'ta' ? 'வாரங்கள்' : 'Weeks'}</Label>
            <Input id="dc-w" type="number" min="0" value={weeks} onChange={(e) => setWeeks(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="dc-d">{lang === 'ta' ? 'நாட்கள்' : 'Days'}</Label>
            <Input id="dc-d" type="number" min="0" value={days} onChange={(e) => setDays(e.target.value)} />
          </div>
        </div>

        {resultDate && (
          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-900 dark:bg-blue-950/40">
            <div className="text-xs font-medium text-blue-700 dark:text-blue-300">
              {lang === 'ta' ? 'கணக்கிடப்பட்ட தேதி' : 'Resulting Date'}
            </div>
            <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              {formatted}
            </div>
            <div className="mt-1 text-xs font-mono text-slate-500 dark:text-slate-400">{isoDate}</div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => copyToClipboard(`${formatted} (${isoDate})`)} disabled={!resultDate}>
            <Copy className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.copy, lang)}</span>
          </Button>
          <Button type="button" variant="outline" onClick={reset}>
            <RotateCcw className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.reset, lang)}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
