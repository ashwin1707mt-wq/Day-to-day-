import { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { formatINR } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

export default function DiscountCalculator() {
  const { lang, copyToClipboard } = useApp();
  const [price, setPrice] = useState('2499');
  const [discount, setDiscount] = useState('25');
  const [extraDiscount, setExtraDiscount] = useState('10');

  const p = parseFloat(price);
  const d1 = parseFloat(discount) || 0;
  const d2 = parseFloat(extraDiscount) || 0;

  const valid = !Number.isNaN(p) && p >= 0 && d1 >= 0 && d1 <= 100 && d2 >= 0 && d2 <= 100;

  const afterFirst = valid ? p * (1 - d1 / 100) : 0;
  const finalPrice = valid ? afterFirst * (1 - d2 / 100) : 0;
  const saved = valid ? p - finalPrice : 0;
  const effectivePct = valid && p > 0 ? ((saved / p) * 100).toFixed(1) : '0';

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="dc-price">{lang === 'ta' ? 'அசல் விலை / MRP (₹)' : 'Original Price / MRP (₹)'}</Label>
            <Input
              id="dc-price"
              type="number"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="dc-d1">{lang === 'ta' ? 'தள்ளுபடி (%)' : 'Discount (%)'}</Label>
            <Input
              id="dc-d1"
              type="number"
              min="0"
              max="100"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="dc-d2">{lang === 'ta' ? 'கூடுதல் சலுகை / கூப்பன் (%)' : 'Extra Coupon Discount (%)'}</Label>
            <Input
              id="dc-d2"
              type="number"
              min="0"
              max="100"
              value={extraDiscount}
              onChange={(e) => setExtraDiscount(e.target.value)}
            />
          </div>
        </div>

        {!valid && (
          <p className="text-sm text-red-600 dark:text-red-400">
            {lang === 'ta'
              ? 'சரியான விலை மற்றும் 0–100% தள்ளுபடியை உள்ளிடவும்.'
              : 'Enter a valid price and discounts between 0% and 100%.'}
          </p>
        )}

        {valid && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900 dark:bg-blue-950/40">
              <div className="text-xs font-medium text-blue-700 dark:text-blue-300">
                {lang === 'ta' ? 'இறுதி விலை' : 'Final Price'}
              </div>
              <div className="mt-1 text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                {formatINR(finalPrice)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ta' ? 'நீங்கள் சேமிக்கும் தொகை' : 'You Save'}
              </div>
              <div className="mt-1 text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                {formatINR(saved)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ta' ? 'மொத்த தள்ளுபடி' : 'Effective Discount'}
              </div>
              <div className="mt-1 text-2xl font-bold font-mono tabular-nums">
                {effectivePct}%
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            disabled={!valid}
            onClick={() => copyToClipboard(`Final Price: ${formatINR(finalPrice)} (Saved ${formatINR(saved)})`)}
          >
            <Copy className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.copy, lang)}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setPrice('');
              setDiscount('0');
              setExtraDiscount('0');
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
