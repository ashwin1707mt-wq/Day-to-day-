import { useCallback, useEffect, useState } from 'react';
import { Copy, RefreshCw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Label } from '@/src/components/ui/select';

export default function PasswordGenerator() {
  const { lang, copyToClipboard } = useApp();
  const [length, setLength] = useState(16);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [password, setPassword] = useState('');

  const generate = useCallback(() => {
    let pool = '';
    if (upper) pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (lower) pool += 'abcdefghijklmnopqrstuvwxyz';
    if (numbers) pool += '0123456789';
    if (symbols) pool += '!@#$%^&*()-_=+[]{};:,.?';

    if (!pool) {
      setPassword('');
      return;
    }

    const arr = new Uint32Array(length);
    crypto.getRandomValues(arr);
    let out = '';
    for (let i = 0; i < length; i++) {
      out += pool[arr[i] % pool.length];
    }
    setPassword(out);
  }, [length, upper, lower, numbers, symbols]);

  useEffect(() => {
    generate();
  }, [generate]);

  const strength =
    length >= 14 && [upper, lower, numbers, symbols].filter(Boolean).length >= 3
      ? { label: lang === 'ta' ? 'மிக வலுவானது' : 'Very Strong', color: 'text-emerald-600 dark:text-emerald-400' }
      : length >= 10
      ? { label: lang === 'ta' ? 'வலுவானது' : 'Strong', color: 'text-blue-600 dark:text-blue-400' }
      : { label: lang === 'ta' ? 'நடுத்தரம்' : 'Moderate', color: 'text-amber-600 dark:text-amber-400' };

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-6">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="font-mono text-lg sm:text-xl font-bold text-slate-900 dark:text-white break-all">
            {password || (lang === 'ta' ? 'குறைந்தது ஒரு வகையைத் தேர்ந்தெடுக்கவும்' : 'Select at least one character option')}
          </span>
          <span className={`text-xs font-semibold whitespace-nowrap ${strength.color}`}>
            {password ? strength.label : ''}
          </span>
        </div>

        <div>
          <Label htmlFor="pw-len">
            {lang === 'ta' ? 'கடவுச்சொல் நீளம்' : 'Password Length'}: <strong className="font-mono">{length}</strong>
          </Label>
          <input
            id="pw-len"
            type="range"
            min="6"
            max="48"
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'A–Z (Uppercase)', val: upper, set: setUpper },
            { label: 'a–z (Lowercase)', val: lower, set: setLower },
            { label: '0–9 (Numbers)', val: numbers, set: setNumbers },
            { label: '!@# (Symbols)', val: symbols, set: setSymbols },
          ].map((opt) => (
            <label
              key={opt.label}
              className="flex items-center gap-2 rounded-lg border border-slate-200 p-3 text-sm cursor-pointer dark:border-slate-800"
            >
              <input
                type="checkbox"
                checked={opt.val}
                onChange={(e) => opt.set(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={generate}>
            <RefreshCw className="h-4 w-4" />
            <span>{lang === 'ta' ? 'புதியது உருவாக்கு' : 'Generate New'}</span>
          </Button>
          <Button type="button" variant="secondary" onClick={() => copyToClipboard(password)} disabled={!password}>
            <Copy className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.copy, lang)}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
