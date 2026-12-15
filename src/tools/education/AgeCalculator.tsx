import { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { formatNumberIN } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

function calculateAgeParts(dob: Date, target: Date) {
  let years = target.getFullYear() - dob.getFullYear();
  let months = target.getMonth() - dob.getMonth();
  let days = target.getDate() - dob.getDate();

  if (days < 0) {
    const prevMonth = new Date(target.getFullYear(), target.getMonth(), 0);
    days += prevMonth.getDate();
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const diffMs = target.getTime() - dob.getTime();
  const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const totalWeeks = Math.floor(totalDays / 7);
  const totalMonths = years * 12 + months;

  let nextBday = new Date(target.getFullYear(), dob.getMonth(), dob.getDate());
  if (nextBday <= target) {
    nextBday = new Date(target.getFullYear() + 1, dob.getMonth(), dob.getDate());
  }
  const daysUntilBday = Math.ceil((nextBday.getTime() - target.getTime()) / (1000 * 60 * 60 * 24));

  return { years, months, days, totalDays, totalWeeks, totalMonths, daysUntilBday };
}

export default function AgeCalculator() {
  const { lang, copyToClipboard } = useApp();
  const todayStr = new Date().toISOString().split('T')[0];
  const [dob, setDob] = useState('2000-05-15');
  const [targetDate, setTargetDate] = useState(todayStr);

  const dobDate = dob ? new Date(`${dob}T00:00:00`) : null;
  const tgtDate = targetDate ? new Date(`${targetDate}T00:00:00`) : null;

  const isInvalid = !dobDate || !tgtDate || dobDate > tgtDate;
  const age = !isInvalid && dobDate && tgtDate ? calculateAgeParts(dobDate, tgtDate) : null;

  const summary = age
    ? lang === 'ta'
      ? `${age.years} வருடங்கள், ${age.months} மாதங்கள், ${age.days} நாட்கள்`
      : `${age.years} years, ${age.months} months, ${age.days} days`
    : '';

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="age-dob">{lang === 'ta' ? 'பிறந்த தேதி' : 'Date of Birth'}</Label>
            <Input id="age-dob" type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="age-target">{lang === 'ta' ? 'கணக்கிட வேண்டிய தேதி' : 'Age at Date'}</Label>
            <Input
              id="age-target"
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
            />
          </div>
        </div>

        {isInvalid && (
          <p className="text-sm text-red-600 dark:text-red-400">
            {lang === 'ta'
              ? 'பிறந்த தேதி கணக்கிடும் தேதியை விட முன்னதாக இருக்க வேண்டும்.'
              : 'Date of birth must be on or before the target date.'}
          </p>
        )}

        {age && (
          <>
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-900 dark:bg-blue-950/40">
              <div className="text-xs font-medium text-blue-700 dark:text-blue-300">
                {lang === 'ta' ? 'துல்லியமான வயது' : 'Exact Age'}
              </div>
              <div className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                {summary}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-lg border border-slate-200 p-3.5 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'ta' ? 'மொத்த மாதங்கள்' : 'Total Months'}
                </div>
                <div className="mt-1 text-xl font-bold font-mono tabular-nums">
                  {formatNumberIN(age.totalMonths, 0)}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3.5 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'ta' ? 'மொத்த வாரங்கள்' : 'Total Weeks'}
                </div>
                <div className="mt-1 text-xl font-bold font-mono tabular-nums">
                  {formatNumberIN(age.totalWeeks, 0)}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3.5 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'ta' ? 'மொத்த நாட்கள்' : 'Total Days'}
                </div>
                <div className="mt-1 text-xl font-bold font-mono tabular-nums">
                  {formatNumberIN(age.totalDays, 0)}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3.5 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'ta' ? 'அடுத்த பிறந்தநாள்' : 'Next Birthday'}
                </div>
                <div className="mt-1 text-xl font-bold font-mono text-violet-600 dark:text-violet-400 tabular-nums">
                  {age.daysUntilBday} {lang === 'ta' ? 'நாட்கள்' : 'days'}
                </div>
              </div>
            </div>
          </>
        )}

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => copyToClipboard(summary)} disabled={!age}>
            <Copy className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.copy, lang)}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setDob('');
              setTargetDate(todayStr);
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
