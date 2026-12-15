import { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { formatINR } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

export default function GstCalculator() {
  const { lang, copyToClipboard } = useApp();
  const [amount, setAmount] = useState('1000');
  const [gstRate, setGstRate] = useState(18);
  const [mode, setMode] = useState<'exclusive' | 'inclusive'>('exclusive');

  const val = parseFloat(amount);
  const valid = !Number.isNaN(val) && val >= 0;

  let baseAmount = 0;
  let gstAmount = 0;
  let totalAmount = 0;

  if (valid) {
    if (mode === 'exclusive') {
      baseAmount = val;
      gstAmount = (val * gstRate) / 100;
      totalAmount = baseAmount + gstAmount;
    } else {
      totalAmount = val;
      baseAmount = val / (1 + gstRate / 100);
      gstAmount = totalAmount - baseAmount;
    }
  }

  const cgst = gstAmount / 2;
  const sgst = gstAmount / 2;

  const summary = `Base: ${formatINR(baseAmount)} | GST (${gstRate}%): ${formatINR(gstAmount)} (CGST ${formatINR(cgst)} + SGST ${formatINR(sgst)}) | Total: ${formatINR(totalAmount)}`;

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-6">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('exclusive')}
            className={`rounded-lg px-4 py-2 text-sm font-medium cursor-pointer ${
              mode === 'exclusive'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {lang === 'ta' ? 'GST சேர்க்க (Add GST)' : 'Add GST (Exclusive)'}
          </button>
          <button
            type="button"
            onClick={() => setMode('inclusive')}
            className={`rounded-lg px-4 py-2 text-sm font-medium cursor-pointer ${
              mode === 'inclusive'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {lang === 'ta' ? 'GST பிரிக்க (Remove GST)' : 'Remove GST (Inclusive)'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="gst-amt">
              {mode === 'exclusive'
                ? lang === 'ta'
                  ? 'அசல் தொகை (₹)'
                  : 'Original Amount (₹)'
                : lang === 'ta'
                ? 'GST உட்பட மொத்த தொகை (₹)'
                : 'Total Amount incl. GST (₹)'}
            </Label>
            <Input
              id="gst-amt"
              type="number"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          <div>
            <Label>{lang === 'ta' ? 'GST வரி விகிதம் (%)' : 'GST Slab (%)'}</Label>
            <div className="flex flex-wrap gap-2">
              {[3, 5, 12, 18, 28].map((slab) => (
                <button
                  key={slab}
                  type="button"
                  onClick={() => setGstRate(slab)}
                  className={`rounded-lg px-3.5 py-2 text-sm font-mono font-semibold cursor-pointer ${
                    gstRate === slab
                      ? 'bg-violet-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {slab}%
                </button>
              ))}
            </div>
          </div>
        </div>

        {!valid && (
          <p className="text-sm text-red-600 dark:text-red-400">{t(UI_TEXT.errors.invalidNumber, lang)}</p>
        )}

        {valid && (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ta' ? 'வரிக்கு முந்தைய தொகை' : 'Net / Base Amount'}
              </div>
              <div className="mt-1 text-xl font-bold font-mono tabular-nums">
                {formatINR(baseAmount)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                CGST ({gstRate / 2}%)
              </div>
              <div className="mt-1 text-xl font-bold font-mono tabular-nums text-violet-600 dark:text-violet-400">
                {formatINR(cgst)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                SGST ({gstRate / 2}%)
              </div>
              <div className="mt-1 text-xl font-bold font-mono tabular-nums text-violet-600 dark:text-violet-400">
                {formatINR(sgst)}
              </div>
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900 dark:bg-blue-950/40">
              <div className="text-xs font-medium text-blue-700 dark:text-blue-300">
                {lang === 'ta' ? 'மொத்த பில் தொகை' : 'Total Invoice Amount'}
              </div>
              <div className="mt-1 text-xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                {formatINR(totalAmount)}
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => copyToClipboard(summary)} disabled={!valid}>
            <Copy className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.copy, lang)}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setAmount('');
              setGstRate(18);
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
