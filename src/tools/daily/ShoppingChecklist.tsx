import { useEffect, useMemo, useState } from 'react';
import { Copy, Plus, Printer, RotateCcw, Trash2 } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { formatINR } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

interface ShopItem {
  id: string;
  name: string;
  qty: string;
  price: number;
  done: boolean;
}

const STORAGE_KEY = 'eh_shopping_list';

export default function ShoppingChecklist() {
  const { lang, copyToClipboard } = useApp();
  const [items, setItems] = useState<ShopItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [
      { id: '1', name: 'Toor Dal (துவரம் பருப்பு)', qty: '1 kg', price: 160, done: false },
      { id: '2', name: 'Ponni Rice (பொன்னி அரிசி)', qty: '5 kg', price: 320, done: false },
      { id: '3', name: 'Milk (பால்)', qty: '1 L', price: 60, done: true },
    ];
  });

  const [name, setName] = useState('');
  const [qty, setQty] = useState('1 kg');
  const [price, setPrice] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = () => {
    if (!name.trim()) return;
    setItems((prev) => [
      {
        id: String(Date.now()),
        name: name.trim(),
        qty: qty.trim() || '1',
        price: Math.max(0, parseFloat(price) || 0),
        done: false,
      },
      ...prev,
    ]);
    setName('');
    setPrice('');
  };

  const totalCost = useMemo(
    () => items.reduce((acc, item) => acc + item.price, 0),
    [items]
  );

  const remainingCost = useMemo(
    () => items.filter((i) => !i.done).reduce((acc, item) => acc + item.price, 0),
    [items]
  );

  const plainText = items
    .map((i) => `${i.done ? '[x]' : '[ ]'} ${i.name} (${i.qty})${i.price ? ` - ₹${i.price}` : ''}`)
    .join('\n');

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div className="sm:col-span-2">
              <Label htmlFor="sh-name">{lang === 'ta' ? 'பொருளின் பெயர்' : 'Item Name'}</Label>
              <Input
                id="sh-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addItem()}
                placeholder={lang === 'ta' ? 'எ.கா. தக்காளி, சமையல் எண்ணெய்' : 'e.g. Tomatoes, Cooking Oil'}
              />
            </div>
            <div>
              <Label htmlFor="sh-qty">{lang === 'ta' ? 'அளவு' : 'Quantity'}</Label>
              <Input id="sh-qty" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="1 kg" />
            </div>
            <div>
              <Label htmlFor="sh-price">{lang === 'ta' ? 'உத்தேச விலை (₹)' : 'Est. Price (₹)'}</Label>
              <Input
                id="sh-price"
                type="number"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="80"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={addItem}>
              <Plus className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.add, lang)}</span>
            </Button>
            <Button type="button" variant="secondary" onClick={() => copyToClipboard(plainText)} disabled={items.length === 0}>
              <Copy className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.copy, lang)}</span>
            </Button>
            <Button type="button" variant="secondary" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.print, lang)}</span>
            </Button>
            <Button type="button" variant="outline" onClick={() => setItems([])} disabled={items.length === 0}>
              <RotateCcw className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.clear, lang)}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="text-sm text-slate-600 dark:text-slate-400 tabular-nums">
              {lang === 'ta' ? 'மொத்தப் பொருட்கள்' : 'Items'}:{' '}
              <strong className="text-slate-900 dark:text-white">{items.length}</strong> ·{' '}
              {lang === 'ta' ? 'வாங்கியவை' : 'Checked'}:{' '}
              <strong className="text-emerald-600 dark:text-emerald-400">
                {items.filter((i) => i.done).length}
              </strong>
            </div>
            <div className="text-sm font-mono tabular-nums">
              {lang === 'ta' ? 'மொத்தம்' : 'Total'}: <strong>{formatINR(totalCost)}</strong> ·{' '}
              {lang === 'ta' ? 'மீதி' : 'Remaining'}:{' '}
              <strong className="text-blue-600 dark:text-blue-400">{formatINR(remainingCost)}</strong>
            </div>
          </div>

          {items.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              {lang === 'ta' ? 'பட்டியல் காலியாக உள்ளது.' : 'Your shopping list is empty.'}
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 py-3">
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
                      className={`text-sm font-medium truncate ${
                        item.done
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {item.name}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
                      ({item.qty})
                    </span>
                  </label>
                  <div className="flex items-center gap-3 shrink-0">
                    {item.price > 0 && (
                      <span className="text-sm font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {formatINR(item.price)}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                      className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
