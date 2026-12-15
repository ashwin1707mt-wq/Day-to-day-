import { useEffect, useState } from 'react';
import { Copy, Delete, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';

function factorial(n: number): number {
  if (n < 0 || !Number.isInteger(n) || n > 170) return NaN;
  if (n === 0 || n === 1) return 1;
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function evaluateExpression(expr: string, angleMode: 'DEG' | 'RAD'): number {
  const toRad = (v: number) => (angleMode === 'DEG' ? (v * Math.PI) / 180 : v);
  const fromRad = (v: number) => (angleMode === 'DEG' ? (v * 180) / Math.PI : v);

  let cleaned = expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, `(${Math.PI})`)
    .replace(/\be\b/g, `(${Math.E})`);

  // Handle factorial like 5!
  cleaned = cleaned.replace(/(\d+)!/g, (_, num) => `fact(${num})`);

  const scope: Record<string, unknown> = {
    sin: (x: number) => Math.sin(toRad(x)),
    cos: (x: number) => Math.cos(toRad(x)),
    tan: (x: number) => Math.tan(toRad(x)),
    asin: (x: number) => fromRad(Math.asin(x)),
    acos: (x: number) => fromRad(Math.acos(x)),
    atan: (x: number) => fromRad(Math.atan(x)),
    log: (x: number) => Math.log10(x),
    ln: (x: number) => Math.log(x),
    sqrt: (x: number) => Math.sqrt(x),
    abs: (x: number) => Math.abs(x),
    pow: (a: number, b: number) => Math.pow(a, b),
    fact: (n: number) => factorial(n),
  };

  // Validate allowed tokens only
  const sanitized = cleaned.replace(/\^/g, '**');
  const allowedPattern = /^[0-9+\-*/().,%\s*a-zA-Z]+$/;
  if (!allowedPattern.test(sanitized)) {
    throw new Error('Invalid characters');
  }

  // Reject unsafe identifiers not in scope
  const identifiers = sanitized.match(/[a-zA-Z_]+/g) || [];
  for (const id of identifiers) {
    if (!(id in scope)) {
      throw new Error(`Unknown function: ${id}`);
    }
  }

  const fn = new Function(...Object.keys(scope), `"use strict"; return (${sanitized});`);
  const result = fn(...Object.values(scope));
  if (typeof result !== 'number' || !Number.isFinite(result)) {
    throw new Error('Math error');
  }
  return Math.round(result * 1e12) / 1e12;
}

export default function ScientificCalculator() {
  const { lang, copyToClipboard } = useApp();
  const [expr, setExpr] = useState('');
  const [result, setResult] = useState<string>('0');
  const [error, setError] = useState('');
  const [angleMode, setAngleMode] = useState<'DEG' | 'RAD'>('DEG');
  const [history, setHistory] = useState<{ expr: string; res: string }[]>([]);

  const append = (val: string) => {
    setError('');
    setExpr((prev) => prev + val);
  };

  const calculate = () => {
    if (!expr.trim()) return;
    try {
      const val = evaluateExpression(expr, angleMode);
      const formatted = String(val);
      setResult(formatted);
      setError('');
      setHistory((prev) => [{ expr, res: formatted }, ...prev].slice(0, 10));
    } catch {
      setError(lang === 'ta' ? 'தவறான கணக்கீடு. சமன்பாட்டைச் சரிபார்க்கவும்.' : 'Invalid expression. Please check brackets or numbers.');
    }
  };

  const reset = () => {
    setExpr('');
    setResult('0');
    setError('');
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (/^[0-9+\-*/().%^]$/.test(e.key)) {
        e.preventDefault();
        append(e.key);
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        calculate();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        setExpr((p) => p.slice(0, -1));
      } else if (e.key === 'Escape') {
        reset();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const buttons = [
    ['sin(', 'cos(', 'tan(', 'DEG/RAD', 'AC'],
    ['asin(', 'acos(', 'atan(', '(', ')'],
    ['log(', 'ln(', 'sqrt(', '^', '÷'],
    ['7', '8', '9', '!', '×'],
    ['4', '5', '6', 'π', '−'],
    ['1', '2', '3', 'e', '+'],
    ['0', '.', '%', 'DEL', '='],
  ];

  const handleBtn = (label: string) => {
    if (label === 'AC') return reset();
    if (label === 'DEL') {
      setError('');
      return setExpr((p) => p.slice(0, -1));
    }
    if (label === '=') return calculate();
    if (label === 'DEG/RAD') {
      return setAngleMode((m) => (m === 'DEG' ? 'RAD' : 'DEG'));
    }
    if (label === '%') {
      return append('/100');
    }
    append(label);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-2">
        <CardContent className="p-5 sm:p-6 space-y-4">
          {/* Display */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
              <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                {angleMode}
              </span>
              <button
                type="button"
                onClick={() => copyToClipboard(result)}
                className="inline-flex items-center gap-1 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>{t(UI_TEXT.actions.copy, lang)}</span>
              </button>
            </div>
            <input
              type="text"
              value={expr}
              onChange={(e) => {
                setError('');
                setExpr(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  calculate();
                }
              }}
              placeholder="0"
              aria-label="Calculator expression"
              className="w-full bg-transparent text-right font-mono text-base sm:text-lg text-slate-600 dark:text-slate-300 focus:outline-none"
            />
            <div className="mt-1 text-right font-mono text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tabular-nums break-all">
              {result}
            </div>
            {error && <p className="mt-2 text-xs text-red-600 dark:text-red-400 text-right">{error}</p>}
          </div>

          {/* Keypad */}
          <div className="grid grid-cols-5 gap-2">
            {buttons.flat().map((btn) => {
              const isEquals = btn === '=';
              const isClear = btn === 'AC' || btn === 'DEL';
              const isMode = btn === 'DEG/RAD';
              return (
                <button
                  key={btn}
                  type="button"
                  onClick={() => handleBtn(btn)}
                  className={`h-12 rounded-lg font-medium text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isEquals
                      ? 'bg-blue-600 text-white hover:bg-blue-700 font-bold'
                      : isClear
                      ? 'bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-950/50 dark:text-red-300 dark:hover:bg-red-950'
                      : isMode
                      ? 'bg-violet-50 text-violet-700 hover:bg-violet-100 dark:bg-violet-950/50 dark:text-violet-300'
                      : /^[0-9.]$/.test(btn)
                      ? 'bg-white border border-slate-200 text-slate-900 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800 font-semibold'
                      : 'bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {btn === 'DEL' ? (
                    <span className="inline-flex items-center justify-center">
                      <Delete className="h-4 w-4" />
                    </span>
                  ) : btn === 'DEG/RAD' ? (
                    angleMode
                  ) : (
                    btn
                  )}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* History */}
      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {lang === 'ta' ? 'கணக்கீடு வரலாறு' : 'History'}
            </h2>
            {history.length > 0 && (
              <Button type="button" variant="ghost" size="sm" onClick={() => setHistory([])}>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t(UI_TEXT.actions.clear, lang)}</span>
              </Button>
            )}
          </div>
          {history.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {lang === 'ta'
                ? 'உங்கள் சமீபத்திய கணக்கீடுகள் இங்கே தோன்றும்.'
                : 'Your recent calculations will appear here.'}
            </p>
          ) : (
            <div className="space-y-2.5">
              {history.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setExpr(item.expr)}
                  className="w-full rounded-lg border border-slate-200 p-3 text-right hover:border-blue-400 transition-colors cursor-pointer dark:border-slate-800 dark:hover:border-blue-600"
                >
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                    {item.expr}
                  </div>
                  <div className="text-base font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                    = {item.res}
                  </div>
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
