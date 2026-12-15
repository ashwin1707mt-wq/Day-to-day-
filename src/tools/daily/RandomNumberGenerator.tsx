import { useState } from 'react';
import { Copy, Dices, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

export default function RandomNumberGenerator() {
  const { lang, copyToClipboard } = useApp();
  const [min, setMin] = useState('1');
  const [max, setMax] = useState('100');
  const [count, setCount] = useState('5');
  const [unique, setUnique] = useState(true);
  const [results, setResults] = useState<number[]>([]);
  const [quickLabel, setQuickLabel] = useState('');
  const [error, setError] = useState('');

  const generate = () => {
    const lo = parseInt(min, 10);
    const hi = parseInt(max, 10);
    const cnt = parseInt(count, 10);

    if (Number.isNaN(lo) || Number.isNaN(hi) || Number.isNaN(cnt) || cnt < 1 || cnt > 200) {
      setError(
        lang === 'ta'
          ? 'சரியான எண்களை உள்ளிடவும் (எண்ணிக்கை 1–200).'
          : 'Please enter valid integers (count between 1 and 200).'
      );
      return;
    }
    if (lo > hi) {
      setError(
        lang === 'ta'
          ? 'குறைந்தபட்ச எண் அதிகபட்ச எண்ணை விடச் சிறியதாக இருக்க வேண்டும்.'
          : 'Minimum must be less than or equal to maximum.'
      );
      return;
    }
    const range = hi - lo + 1;
    if (unique && cnt > range) {
      setError(
        lang === 'ta'
          ? `தனித்துவமான எண்களுக்கு எண்ணிக்கை ${range}-ஐ விட அதிகமாக இருக்கக் கூடாது.`
          : `Cannot pick ${cnt} unique numbers from a range of ${range}.`
      );
      return;
    }

    setError('');
    setQuickLabel('');
    const out: number[] = [];
    if (unique) {
      const pool = new Set<number>();
      while (pool.size < cnt) {
        pool.add(Math.floor(Math.random() * range) + lo);
      }
      out.push(...pool);
    } else {
      for (let i = 0; i < cnt; i++) {
        out.push(Math.floor(Math.random() * range) + lo);
      }
    }
    setResults(out);
  };

  const rollDice = () => {
    setError('');
    const d = Math.floor(Math.random() * 6) + 1;
    setResults([d]);
    setQuickLabel(lang === 'ta' ? 'பகடை எண்' : 'Dice Roll');
  };

  const flipCoin = () => {
    setError('');
    setResults([]);
    const heads = Math.random() < 0.5;
    setQuickLabel(
      heads
        ? lang === 'ta'
          ? 'நாணயம்: தலை (Heads)'
          : 'Coin Toss: Heads'
        : lang === 'ta'
        ? 'நாணயம்: பூ (Tails)'
        : 'Coin Toss: Tails'
    );
  };

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="rn-min">{lang === 'ta' ? 'குறைந்தபட்சம் (Min)' : 'Minimum'}</Label>
            <Input id="rn-min" type="number" value={min} onChange={(e) => setMin(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="rn-max">{lang === 'ta' ? 'அதிகபட்சம் (Max)' : 'Maximum'}</Label>
            <Input id="rn-max" type="number" value={max} onChange={(e) => setMax(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="rn-cnt">{lang === 'ta' ? 'எத்தனை எண்கள்' : 'How Many Numbers'}</Label>
            <Input id="rn-cnt" type="number" min="1" max="200" value={count} onChange={(e) => setCount(e.target.value)} />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={unique}
            onChange={(e) => setUnique(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600"
          />
          <span>
            {lang === 'ta' ? 'ஒரே எண் திரும்ப வரக்கூடாது (Unique)' : 'Avoid duplicate numbers (Unique picks)'}
          </span>
        </label>

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={generate}>
            <Dices className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.generate, lang)}</span>
          </Button>
          <Button type="button" variant="secondary" onClick={rollDice}>
            {lang === 'ta' ? 'பகடை உருட்டு (1-6)' : 'Roll Dice (1–6)'}
          </Button>
          <Button type="button" variant="secondary" onClick={flipCoin}>
            {lang === 'ta' ? 'நாணயம் சுண்டு' : 'Flip Coin'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setResults([]);
              setQuickLabel('');
              setError('');
            }}
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.reset, lang)}</span>
          </Button>
        </div>

        {(results.length > 0 || quickLabel) && (
          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-900 dark:bg-blue-950/40 space-y-3">
            {quickLabel && (
              <div className="text-sm font-semibold text-blue-700 dark:text-blue-300">
                {quickLabel}
              </div>
            )}
            {results.length > 0 && (
              <div className="flex flex-wrap gap-2.5">
                {results.map((num, idx) => (
                  <span
                    key={idx}
                    className="inline-flex min-w-12 h-12 items-center justify-center rounded-xl bg-white border border-blue-200 px-3 text-xl font-bold font-mono text-slate-900 shadow-xs dark:bg-slate-900 dark:border-blue-800 dark:text-white tabular-nums"
                  >
                    {num}
                  </span>
                ))}
              </div>
            )}
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => copyToClipboard(results.length > 0 ? results.join(', ') : quickLabel)}
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{t(UI_TEXT.actions.copy, lang)}</span>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
