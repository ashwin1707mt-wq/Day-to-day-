import { useEffect, useMemo, useState } from 'react';
import { Copy, Download, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { downloadText, formatINR } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label, Select } from '@/src/components/ui/select';

interface ExpenseEntry {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
}

const CATEGORIES = [
  { id: 'Food', en: 'Food & Groceries', ta: 'உணவு & மளிகை' },
  { id: 'Transport', en: 'Transport & Fuel', ta: 'பயணம் & எரிபொருள்' },
  { id: 'Bills', en: 'Bills & Recharge', ta: 'பில்கள் & ரீசார்ஜ்' },
  { id: 'Shopping', en: 'Shopping', ta: 'ஷாப்பிங்' },
  { id: 'Health', en: 'Medical & Health', ta: 'மருத்துவம்' },
  { id: 'Other', en: 'Other', ta: 'மற்றவை' },
];

const STORAGE_KEY = 'eh_expenses';

export default function ExpenseTracker() {
  const { lang, copyToClipboard } = useApp();
  const today = new Date().toISOString().split('T')[0];

  const [entries, setEntries] = useState<ExpenseEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [date, setDate] = useState(today);
  const [filterCat, setFilterCat] = useState('ALL');
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries]);

  const addEntry = () => {
    const amt = parseFloat(amount);
    if (!title.trim() || Number.isNaN(amt) || amt <= 0) {
      setError(
        lang === 'ta'
          ? 'விவரம் மற்றும் சரியான தொகையை உள்ளிடவும்.'
          : 'Please enter an expense description and a valid amount greater than 0.'
      );
      return;
    }
    setError('');
    setEntries((prev) => [
      { id: String(Date.now()), title: title.trim(), amount: amt, category, date },
      ...prev,
    ]);
    setTitle('');
    setAmount('');
  };

  const filtered = useMemo(
    () =>
      filterCat === 'ALL'
        ? entries
        : entries.filter((item) => item.category === filterCat),
    [entries, filterCat]
  );

  const total = useMemo(
    () => filtered.reduce((acc, item) => acc + item.amount, 0),
    [filtered]
  );

  const exportCSV = () => {
    const header = 'Date,Title,Category,Amount(INR)\n';
    const rows = filtered
      .map((e) => `${e.date},"${e.title.replace(/"/g, '""')}",${e.category},${e.amount}`)
      .join('\n');
    downloadText(header + rows, `everydayhub-expenses-${today}.csv`, 'text/csv;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div>
              <Label htmlFor="exp-title">{lang === 'ta' ? 'விவரம்' : 'Description'}</Label>
              <Input
                id="exp-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={lang === 'ta' ? 'எ.கா. காய்கறி, பெட்ரோல்' : 'e.g. Vegetables, Petrol'}
              />
            </div>
            <div>
              <Label htmlFor="exp-amt">{lang === 'ta' ? 'தொகை (₹)' : 'Amount (₹)'}</Label>
              <Input
                id="exp-amt"
                type="number"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="250"
              />
            </div>
            <div>
              <Label htmlFor="exp-cat">{lang === 'ta' ? 'வகை' : 'Category'}</Label>
              <Select
                id="exp-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {lang === 'ta' ? c.ta : c.en}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="exp-date">{lang === 'ta' ? 'தேதி' : 'Date'}</Label>
              <Input
                id="exp-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={addEntry}>
              <Plus className="h-4 w-4" />
              <span>{lang === 'ta' ? 'செலவு சேர்' : 'Add Expense'}</span>
            </Button>
            <Button type="button" variant="secondary" onClick={exportCSV} disabled={filtered.length === 0}>
              <Download className="h-4 w-4" />
              <span>CSV</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => copyToClipboard(`Total Expenses: ${formatINR(total)}`)}
            >
              <Copy className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.copy, lang)}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setEntries([])}
              disabled={entries.length === 0}
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.clear, lang)}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ta' ? 'மொத்த செலவு' : 'Total Logged Expenses'}
              </div>
              <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                {formatINR(total)}
              </div>
            </div>
            <div className="w-48">
              <Select
                value={filterCat}
                onChange={(e) => setFilterCat(e.target.value)}
                aria-label="Filter category"
              >
                <option value="ALL">{lang === 'ta' ? 'அனைத்து வகைகள்' : 'All Categories'}</option>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {lang === 'ta' ? c.ta : c.en}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              {lang === 'ta'
                ? 'இதுவரை செலவுகள் எதுவும் சேர்க்கப்படவில்லை.'
                : 'No expenses logged yet. Add your first expense above.'}
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((item) => {
                const catObj = CATEGORIES.find((c) => c.id === item.category);
                return (
                  <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {catObj ? (lang === 'ta' ? catObj.ta : catObj.en) : item.category} ·{' '}
                        <span className="font-mono">{item.date}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                        {formatINR(item.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEntries((prev) => prev.filter((e) => e.id !== item.id))}
                        className="p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
                        aria-label="Remove expense"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
