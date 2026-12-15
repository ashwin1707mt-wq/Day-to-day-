import { useEffect, useState } from 'react';
import { Copy, Plus, Printer, RotateCcw, Trash2 } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';

interface CheckItem {
  id: string;
  text: string;
  done: boolean;
}

const TEMPLATES: Record<string, { en: string; ta: string; items: string[] }> = {
  exam: {
    en: 'Exam Hall Checklist',
    ta: 'தேர்வு அறை சரிபார்ப்பு',
    items: [
      'Admit Card / Hall Ticket (2 copies)',
      'School / College / Govt ID Card',
      '2 Blue & 2 Black Ballpoint Pens',
      'Pencil, Eraser & Ruler',
      'Transparent Water Bottle',
      'Analog Wrist Watch',
    ],
  },
  travel: {
    en: 'Train / Flight Travel Packing',
    ta: 'பயணப் பெட்டி சரிபார்ப்பு',
    items: [
      'Tickets & Original ID Proof (Aadhaar/PAN)',
      'Phone Charger & Power Bank',
      'Earphones',
      'Medicines & First Aid',
      'Extra Clothes & Towel',
      'Cash & UPI Ready',
    ],
  },
  home: {
    en: 'Monthly Utility & Bill Check',
    ta: 'மாதாந்திர பில் சரிபார்ப்பு',
    items: [
      'Electricity (EB) Bill Paid',
      'Mobile & Wi-Fi Recharge',
      'LPG Gas Cylinder Check',
      'Water / Maintenance Fee',
      'Milk & Newspaper Bill',
    ],
  },
};

const STORAGE_KEY = 'eh_checklist_gen';

export default function ChecklistGenerator() {
  const { lang, copyToClipboard } = useApp();
  const [items, setItems] = useState<CheckItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return TEMPLATES.exam.items.map((text, idx) => ({ id: String(idx), text, done: false }));
  });
  const [newItem, setNewItem] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const loadTemplate = (key: string) => {
    const tpl = TEMPLATES[key];
    if (!tpl) return;
    setItems(tpl.items.map((text, idx) => ({ id: `${Date.now()}-${idx}`, text, done: false })));
  };

  const addItem = () => {
    if (!newItem.trim()) return;
    setItems((prev) => [...prev, { id: String(Date.now()), text: newItem.trim(), done: false }]);
    setNewItem('');
  };

  const plainText = items.map((i) => `${i.done ? '[x]' : '[ ]'} ${i.text}`).join('\n');

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            {Object.entries(TEMPLATES).map(([key, tpl]) => (
              <Button key={key} type="button" variant="secondary" size="sm" onClick={() => loadTemplate(key)}>
                {lang === 'ta' ? tpl.ta : tpl.en}
              </Button>
            ))}
          </div>

          <div className="flex gap-2">
            <Input
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addItem()}
              placeholder={lang === 'ta' ? 'புதிய வரியைச் சேர்...' : 'Add checklist item...'}
            />
            <Button type="button" onClick={addItem}>
              <Plus className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.add, lang)}</span>
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => copyToClipboard(plainText)} disabled={items.length === 0}>
              <Copy className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.copy, lang)}</span>
            </Button>
            <Button type="button" variant="secondary" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.print, lang)}</span>
            </Button>
            <Button type="button" variant="outline" onClick={() => setItems([])}>
              <RotateCcw className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.clear, lang)}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5 sm:p-6">
          {items.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              {lang === 'ta' ? 'பட்டியல் காலியாக உள்ளது.' : 'Checklist is empty. Load a template or add items above.'}
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                  <label className="flex items-center gap-3 min-w-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() =>
                        setItems((prev) =>
                          prev.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x))
                        )
                      }
                      className="h-4 w-4 rounded border-slate-300 text-blue-600"
                    />
                    <span
                      className={`text-sm ${
                        item.done ? 'line-through text-slate-400' : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {item.text}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                    className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
