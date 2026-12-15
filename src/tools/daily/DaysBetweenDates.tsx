import { useMemo, useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { formatNumberIN } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

export default function DaysBetweenDates() {
  const { lang, copyToClipboard } = useApp();
  const today = new Date().toISOString().split('T')[0];
  const nextMonth = new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0];

  const [start, setStart] = useState(today);
  const [end, setEnd] = useState(nextMonth);

  const calc = useMemo(() => {
    if (!start || !end) return null;
    const d1 = new Date(`${start}T12:00:00`);
    const d2 = new Date(`${end}T12:00:00`);
    if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return null;

    const from = d1 <= d2 ? d1 : d2;
    const to = d1 <= d2 ? d2 : d1;

    const totalDays = Math.round((to.getTime() - from.getTime()) / 86400000);
    const weeks = Math.floor(totalDays / 7);
    const remDays = totalDays % 7;

    let weekdays = 0;
    const cursor = new Date(from);
    while (cursor < to) {
      const day = cursor.getDay();
      if (day !== 0 && day !== 6) weekdays++;
      cursor.setDate(cursor.getDate() + 1);
    }

    return { totalDays, weeks, remDays, weekdays, weekendDays: totalDays - weekdays };
  }, [start, end]);

  const summary = calc
    ? `${calc.totalDays} days (${calc.weeks} weeks ${calc.remDays} days), ${calc.weekdays} weekdays`
    : '';

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="db-start">{lang === 'ta' ? 'தொடக்க தேதி' : 'Start Date'}</Label>
            <Input id="db-start" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="db-end">{lang === 'ta' ? 'முடிவு தேதி' : 'End Date'}</Label>
            <Input id="db-end" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
          </div>
        </div>

        {calc && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900 dark:bg-blue-950/40">
              <div className="text-xs font-medium text-blue-700 dark:text-blue-300">
                {lang === 'ta' ? 'மொத்த நாட்கள்' : 'Total Days'}
              </div>
              <div className="mt-1 text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                {formatNumberIN(calc.totalDays, 0)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ta' ? 'வாரங்கள் + நாட்கள்' : 'Weeks & Days'}
              </div>
              <div className="mt-1 text-xl font-bold font-mono tabular-nums">
                {calc.weeks}w {calc.remDays}d
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ta' ? 'வேலை நாட்கள் (திங்கள்-வெள்ளி)' : 'Weekdays (Mon–Fri)'}
              </div>
              <div className="mt-1 text-xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                {formatNumberIN(calc.weekdays, 0)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ta' ? 'வார இறுதி நாட்கள்' : 'Weekend Days'}
              </div>
              <div className="mt-1 text-xl font-bold font-mono tabular-nums">
                {formatNumberIN(calc.weekendDays, 0)}
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => copyToClipboard(summary)} disabled={!calc}>
            <Copy className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.copy, lang)}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setStart(today);
              setEnd(today);
            }}
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.reset, lang)}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
