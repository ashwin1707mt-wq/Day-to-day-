import { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { formatNumberIN } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

type Mode = 'percentOf' | 'whatPercent' | 'percentChange';

export default function PercentageCalculator() {
  const { lang, copyToClipboard } = useApp();
  const [mode, setMode] = useState<Mode>('percentOf');
  const [a, setA] = useState('18');
  const [b, setB] = useState('1500');

  const numA = parseFloat(a);
  const numB = parseFloat(b);
  const valid = !Number.isNaN(numA) && !Number.isNaN(numB);

  let answerText = '';
  let detailText = '';
  let error = '';

  if (valid) {
    if (mode === 'percentOf') {
      const res = (numA / 100) * numB;
      answerText = formatNumberIN(res, 4);
      detailText =
        lang === 'ta'
          ? `${b}-இல் ${a}% என்பது ${answerText}`
          : `${a}% of ${b} = ${answerText}`;
    } else if (mode === 'whatPercent') {
      if (numB === 0) {
        error = lang === 'ta' ? 'மொத்த மதிப்பு பூஜ்ஜியமாக இருக்க முடியாது.' : 'Total value cannot be zero.';
      } else {
        const res = (numA / numB) * 100;
        answerText = `${formatNumberIN(res, 2)}%`;
        detailText =
          lang === 'ta'
            ? `${b}-இல் ${a} என்பது ${answerText}`
            : `${a} out of ${b} = ${answerText}`;
      }
    } else {
      if (numA === 0) {
        error = lang === 'ta' ? 'ஆரம்ப மதிப்பு பூஜ்ஜியமாக இருக்க முடியாது.' : 'Initial value cannot be zero.';
      } else {
        const diff = numB - numA;
        const pct = (diff / numA) * 100;
        const sign = pct >= 0 ? '+' : '';
        answerText = `${sign}${formatNumberIN(pct, 2)}%`;
        detailText =
          lang === 'ta'
            ? `${numA} இலிருந்து ${numB} ஆக மாற்றம்: ${answerText} (வேறுபாடு: ${formatNumberIN(diff, 2)})`
            : `Change from ${numA} to ${numB}: ${answerText} (Difference: ${formatNumberIN(diff, 2)})`;
      }
    }
  } else if (a !== '' || b !== '') {
    error = t(UI_TEXT.errors.invalidNumber, lang);
  }

  const reset = () => {
    setA('');
    setB('');
  };

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-6">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'percentOf', en: 'What is X% of Y?', ta: 'Y-இல் X% எவ்வளவு?' },
            { id: 'whatPercent', en: 'X is what % of Y?', ta: 'Y-இல் X எத்தனை %?' },
            { id: 'percentChange', en: '% Increase / Decrease', ta: 'சதவீத அதிகரிப்பு / குறைவு' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id as Mode)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                mode === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {lang === 'ta' ? tab.ta : tab.en}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="pct-a">
              {mode === 'percentOf'
                ? lang === 'ta'
                  ? 'சதவீதம் (%)'
                  : 'Percentage (%)'
                : mode === 'whatPercent'
                ? lang === 'ta'
                  ? 'பெற்ற மதிப்பெண் / பகுதி (X)'
                  : 'Part / Marks Obtained (X)'
                : lang === 'ta'
                ? 'ஆரம்ப மதிப்பு (From)'
                : 'Initial Value (From)'}
            </Label>
            <Input
              id="pct-a"
              type="number"
              value={a}
              onChange={(e) => setA(e.target.value)}
              placeholder="e.g. 18"
            />
          </div>
          <div>
            <Label htmlFor="pct-b">
              {mode === 'percentOf'
                ? lang === 'ta'
                  ? 'மொத்த மதிப்பு (Y)'
                  : 'Total Value (Y)'
                : mode === 'whatPercent'
                ? lang === 'ta'
                  ? 'மொத்த மதிப்பெண் / மதிப்பு (Y)'
                  : 'Total Marks / Value (Y)'
                : lang === 'ta'
                ? 'புதிய மதிப்பு (To)'
                : 'New Value (To)'}
            </Label>
            <Input
              id="pct-b"
              type="number"
              value={b}
              onChange={(e) => setB(e.target.value)}
              placeholder="e.g. 1500"
            />
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        )}

        {!error && answerText && (
          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-900 dark:bg-blue-950/40">
            <div className="text-xs font-medium text-blue-700 dark:text-blue-300">
              {lang === 'ta' ? 'முடிவு' : 'Result'}
            </div>
            <div className="mt-1 text-3xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
              {answerText}
            </div>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{detailText}</p>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={() => copyToClipboard(answerText)}
            disabled={!answerText || Boolean(error)}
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
  );
}
