import { useMemo, useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { formatINR } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

export default function EmiCalculator() {
  const { lang, copyToClipboard } = useApp();
  const [principal, setPrincipal] = useState('500000');
  const [rate, setRate] = useState('9.5');
  const [tenureVal, setTenureVal] = useState('5');
  const [tenureUnit, setTenureUnit] = useState<'years' | 'months'>('years');

  const p = parseFloat(principal);
  const annualR = parseFloat(rate);
  const tRaw = parseFloat(tenureVal);
  const months = tenureUnit === 'years' ? Math.round(tRaw * 12) : Math.round(tRaw);

  const valid = !Number.isNaN(p) && !Number.isNaN(annualR) && !Number.isNaN(months) && p > 0 && annualR >= 0 && months > 0;

  const calc = useMemo(() => {
    if (!valid) return null;
    const r = annualR / 12 / 100;
    let emi = 0;
    if (r === 0) {
      emi = p / months;
    } else {
      const pow = Math.pow(1 + r, months);
      emi = (p * r * pow) / (pow - 1);
    }
    const totalPayment = emi * months;
    const totalInterest = totalPayment - p;

    // Yearly schedule
    let balance = p;
    const schedule: { year: number; principalPaid: number; interestPaid: number; balance: number }[] = [];
    let yearPrincipal = 0;
    let yearInterest = 0;

    for (let m = 1; m <= months; m++) {
      const interestForMonth = balance * r;
      const principalForMonth = emi - interestForMonth;
      balance = Math.max(0, balance - principalForMonth);
      yearPrincipal += principalForMonth;
      yearInterest += interestForMonth;

      if (m % 12 === 0 || m === months) {
        schedule.push({
          year: Math.ceil(m / 12),
          principalPaid: yearPrincipal,
          interestPaid: yearInterest,
          balance,
        });
        yearPrincipal = 0;
        yearInterest = 0;
      }
    }

    return { emi, totalPayment, totalInterest, schedule };
  }, [valid, p, annualR, months]);

  const reset = () => {
    setPrincipal('500000');
    setRate('9.5');
    setTenureVal('5');
    setTenureUnit('years');
  };

  const principalPct = calc ? Math.round((p / calc.totalPayment) * 100) : 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="emi-p">{lang === 'ta' ? 'கடன் தொகை (₹)' : 'Loan Amount (₹)'}</Label>
              <Input
                id="emi-p"
                type="number"
                min="1"
                value={principal}
                onChange={(e) => setPrincipal(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="emi-r">{lang === 'ta' ? 'ஆண்டு வட்டி விகிதம் (%)' : 'Interest Rate (% p.a.)'}</Label>
              <Input
                id="emi-r"
                type="number"
                min="0"
                step="0.1"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="emi-t">{lang === 'ta' ? 'கால அளவு' : 'Loan Tenure'}</Label>
              <div className="flex gap-2">
                <Input
                  id="emi-t"
                  type="number"
                  min="1"
                  value={tenureVal}
                  onChange={(e) => setTenureVal(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setTenureUnit((u) => (u === 'years' ? 'months' : 'years'))}
                  className="rounded-lg border border-slate-300 bg-slate-50 px-3 text-xs font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {tenureUnit === 'years'
                    ? lang === 'ta'
                      ? 'வருடம்'
                      : 'Years'
                    : lang === 'ta'
                    ? 'மாதம்'
                    : 'Months'}
                </button>
              </div>
            </div>
          </div>

          {!valid && (
            <p className="text-sm text-red-600 dark:text-red-400">
              {t(UI_TEXT.errors.positiveRequired, lang)}
            </p>
          )}

          {calc && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900 dark:bg-blue-950/40">
                  <div className="text-xs font-medium text-blue-700 dark:text-blue-300">
                    {lang === 'ta' ? 'மாதாந்திர EMI' : 'Monthly EMI'}
                  </div>
                  <div className="mt-1 text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                    {formatINR(calc.emi)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'ta' ? 'மொத்த வட்டி' : 'Total Interest'}
                  </div>
                  <div className="mt-1 text-2xl font-bold font-mono text-violet-600 dark:text-violet-400 tabular-nums">
                    {formatINR(calc.totalInterest)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'ta' ? 'மொத்தத் தொகை (அசல் + வட்டி)' : 'Total Payable'}
                  </div>
                  <div className="mt-1 text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                    {formatINR(calc.totalPayment)}
                  </div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400 mb-1.5 tabular-nums">
                  <span>{lang === 'ta' ? `அசல்: ${principalPct}%` : `Principal: ${principalPct}%`}</span>
                  <span>{lang === 'ta' ? `வட்டி: ${100 - principalPct}%` : `Interest: ${100 - principalPct}%`}</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-violet-500 overflow-hidden">
                  <div className="h-full bg-blue-600" style={{ width: `${principalPct}%` }} />
                </div>
              </div>
            </>
          )}

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              disabled={!calc}
              onClick={() =>
                calc &&
                copyToClipboard(
                  `EMI: ${formatINR(calc.emi)}/month | Total Interest: ${formatINR(calc.totalInterest)} | Total: ${formatINR(calc.totalPayment)}`
                )
              }
            >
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

      {calc && (
        <Card>
          <CardContent className="p-5 sm:p-6 overflow-x-auto">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
              {lang === 'ta' ? 'ஆண்டு வாரியான கடன் அட்டவணை' : 'Year-Wise Repayment Schedule'}
            </h2>
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                  <th className="py-2 pr-4">{lang === 'ta' ? 'வருடம்' : 'Year'}</th>
                  <th className="py-2 px-3 text-right">{lang === 'ta' ? 'அசல்' : 'Principal Paid'}</th>
                  <th className="py-2 px-3 text-right">{lang === 'ta' ? 'வட்டி' : 'Interest Paid'}</th>
                  <th className="py-2 pl-3 text-right">{lang === 'ta' ? 'மீதி கடன்' : 'Remaining Balance'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono tabular-nums">
                {calc.schedule.map((row) => (
                  <tr key={row.year}>
                    <td className="py-2.5 pr-4 font-sans font-medium">{row.year}</td>
                    <td className="py-2.5 px-3 text-right">{formatINR(row.principalPaid)}</td>
                    <td className="py-2.5 px-3 text-right">{formatINR(row.interestPaid)}</td>
                    <td className="py-2.5 pl-3 text-right">{formatINR(row.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
