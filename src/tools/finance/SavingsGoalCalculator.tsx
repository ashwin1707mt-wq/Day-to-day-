import { useMemo, useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { formatINR } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

export default function SavingsGoalCalculator() {
  const { lang, copyToClipboard } = useApp();
  const [goal, setGoal] = useState('500000');
  const [current, setCurrent] = useState('50000');
  const [monthly, setMonthly] = useState('10000');
  const [annualReturn, setAnnualReturn] = useState('8');

  const targetVal = parseFloat(goal);
  const currentVal = parseFloat(current) || 0;
  const monthlyVal = parseFloat(monthly) || 0;
  const rateVal = parseFloat(annualReturn) || 0;

  const valid = !Number.isNaN(targetVal) && targetVal > 0 && currentVal >= 0 && monthlyVal >= 0 && rateVal >= 0;

  const result = useMemo(() => {
    if (!valid) return null;
    if (currentVal >= targetVal) {
      return { months: 0, totalInvested: currentVal, interestEarned: 0 };
    }
    if (monthlyVal === 0 && rateVal === 0) {
      return null;
    }

    const r = rateVal / 12 / 100;
    let balance = currentVal;
    let months = 0;
    while (balance < targetVal && months < 1200) {
      balance = balance * (1 + r) + monthlyVal;
      months++;
    }
    const totalInvested = currentVal + monthlyVal * months;
    const interestEarned = Math.max(0, balance - totalInvested);

    return { months, totalInvested, interestEarned };
  }, [valid, targetVal, currentVal, monthlyVal, rateVal]);

  const years = result ? Math.floor(result.months / 12) : 0;
  const remMonths = result ? result.months % 12 : 0;

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <Label htmlFor="sg-goal">{lang === 'ta' ? 'சேமிப்பு இலக்கு (₹)' : 'Target Goal (₹)'}</Label>
            <Input id="sg-goal" type="number" min="1" value={goal} onChange={(e) => setGoal(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="sg-cur">{lang === 'ta' ? 'தற்போதைய சேமிப்பு (₹)' : 'Current Savings (₹)'}</Label>
            <Input id="sg-cur" type="number" min="0" value={current} onChange={(e) => setCurrent(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="sg-mon">{lang === 'ta' ? 'மாதாந்திர சேமிப்பு (₹)' : 'Monthly Saving (₹)'}</Label>
            <Input id="sg-mon" type="number" min="0" value={monthly} onChange={(e) => setMonthly(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="sg-rate">{lang === 'ta' ? 'எதிர்பார்க்கும் வட்டி (% p.a.)' : 'Annual Return (% p.a.)'}</Label>
            <Input id="sg-rate" type="number" min="0" step="0.5" value={annualReturn} onChange={(e) => setAnnualReturn(e.target.value)} />
          </div>
        </div>

        {!result ? (
          <p className="text-sm text-amber-600 dark:text-amber-400">
            {lang === 'ta'
              ? 'இலக்கை அடைய மாதாந்திர சேமிப்பு அல்லது வட்டி விகிதத்தை உள்ளிடவும்.'
              : 'Please enter a valid target goal and monthly saving amount or return rate.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900 dark:bg-blue-950/40">
              <div className="text-xs font-medium text-blue-700 dark:text-blue-300">
                {lang === 'ta' ? 'இலக்கை அடையும் காலம்' : 'Time to Reach Goal'}
              </div>
              <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {result.months === 0
                  ? lang === 'ta'
                    ? 'இலக்கு எட்டப்பட்டது!'
                    : 'Goal Reached!'
                  : lang === 'ta'
                  ? `${years} வருடம் ${remMonths} மாதம்`
                  : `${years}y ${remMonths}m (${result.months} mo)`}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ta' ? 'நீங்கள் செலுத்தும் தொகை' : 'Total Principal Deposited'}
              </div>
              <div className="mt-1 text-2xl font-bold font-mono tabular-nums">
                {formatINR(result.totalInvested)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ta' ? 'கிடைக்கும் வட்டி / லாபம்' : 'Estimated Returns Earned'}
              </div>
              <div className="mt-1 text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                {formatINR(result.interestEarned)}
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            disabled={!result}
            onClick={() =>
              result &&
              copyToClipboard(
                `Goal ${formatINR(targetVal)}: ${years}y ${remMonths}m | Deposited: ${formatINR(result.totalInvested)} | Returns: ${formatINR(result.interestEarned)}`
              )
            }
          >
            <Copy className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.copy, lang)}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setGoal('500000');
              setCurrent('0');
              setMonthly('10000');
              setAnnualReturn('8');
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
