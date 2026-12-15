import { useEffect, useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { formatINR } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

interface BudgetState {
  income: string;
  rent: string;
  groceries: string;
  utilities: string;
  transport: string;
  emi: string;
  savings: string;
  other: string;
}

const DEFAULT_BUDGET: BudgetState = {
  income: '50000',
  rent: '12000',
  groceries: '7000',
  utilities: '3000',
  transport: '3500',
  emi: '5000',
  savings: '10000',
  other: '4000',
};

const STORAGE_KEY = 'eh_monthly_budget';

export default function MonthlyBudgetPlanner() {
  const { lang, copyToClipboard } = useApp();
  const [budget, setBudget] = useState<BudgetState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return DEFAULT_BUDGET;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(budget));
  }, [budget]);

  const val = (k: keyof BudgetState) => Math.max(0, parseFloat(budget[k]) || 0);

  const income = val('income');
  const expenses =
    val('rent') +
    val('groceries') +
    val('utilities') +
    val('transport') +
    val('emi') +
    val('other');
  const savings = val('savings');
  const allocated = expenses + savings;
  const remaining = income - allocated;
  const savingsRate = income > 0 ? ((savings / income) * 100).toFixed(1) : '0.0';

  const fields: { key: keyof BudgetState; en: string; ta: string }[] = [
    { key: 'rent', en: 'House Rent / Maintenance (₹)', ta: 'வீட்டு வாடகை / பராமரிப்பு (₹)' },
    { key: 'groceries', en: 'Groceries & Vegetables (₹)', ta: 'மளிகை & காய்கறிகள் (₹)' },
    { key: 'utilities', en: 'Electricity, Gas, Wi-Fi & Mobile (₹)', ta: 'மின்சாரம், கேஸ் & இணையம் (₹)' },
    { key: 'transport', en: 'Fuel, Bus, Metro & Travel (₹)', ta: 'எரிபொருள் & போக்குவரத்து (₹)' },
    { key: 'emi', en: 'EMIs & School/College Fees (₹)', ta: 'EMI & கல்வி கட்டணம் (₹)' },
    { key: 'savings', en: 'Monthly Savings / SIP / RD (₹)', ta: 'மாதாந்திர சேமிப்பு / SIP / RD (₹)' },
    { key: 'other', en: 'Medical & Personal Expenses (₹)', ta: 'மருத்துவம் & இதர செலவுகள் (₹)' },
  ];

  const summary =
    lang === 'ta'
      ? `வருமானம்: ${formatINR(income)} | செலவுகள்: ${formatINR(expenses)} | சேமிப்பு: ${formatINR(savings)} | மீதி: ${formatINR(remaining)}`
      : `Income: ${formatINR(income)} | Expenses: ${formatINR(expenses)} | Savings: ${formatINR(savings)} | Balance: ${formatINR(remaining)}`;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'ta' ? 'மாத வருமானம்' : 'Monthly Income'}
            </div>
            <div className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {formatINR(income)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'ta' ? 'மொத்த செலவு' : 'Total Expenses'}
            </div>
            <div className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {formatINR(expenses)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'ta' ? 'சேமிப்பு விகிதம்' : 'Savings Rate'}
            </div>
            <div className="mt-1 text-xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
              {savingsRate}% ({formatINR(savings)})
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'ta' ? 'மீதமுள்ள தொகை' : 'Unallocated Balance'}
            </div>
            <div
              className={`mt-1 text-xl font-bold font-mono tabular-nums ${
                remaining >= 0
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-red-600 dark:text-red-400'
              }`}
            >
              {formatINR(remaining)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-5 sm:p-6 space-y-5">
          <div>
            <Label htmlFor="mb-income" className="text-base font-semibold">
              {lang === 'ta' ? 'மொத்த மாத வருமானம் (₹)' : 'Total Monthly Income (₹)'}
            </Label>
            <Input
              id="mb-income"
              type="number"
              min="0"
              value={budget.income}
              onChange={(e) => setBudget({ ...budget, income: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {fields.map((f) => (
              <div key={f.key}>
                <Label htmlFor={`mb-${f.key}`}>{lang === 'ta' ? f.ta : f.en}</Label>
                <Input
                  id={`mb-${f.key}`}
                  type="number"
                  min="0"
                  value={budget[f.key]}
                  onChange={(e) => setBudget({ ...budget, [f.key]: e.target.value })}
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <Button type="button" onClick={() => copyToClipboard(summary)}>
              <Copy className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.copy, lang)}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setBudget({
                  income: '0',
                  rent: '0',
                  groceries: '0',
                  utilities: '0',
                  transport: '0',
                  emi: '0',
                  savings: '0',
                  other: '0',
                })
              }
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.reset, lang)}</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
