import { useState } from 'react';
import { CheckCircle2, Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Textarea } from '@/src/components/ui/textarea';

export default function JsonFormatter() {
  const { lang, copyToClipboard } = useApp();
  const [code, setCode] = useState('{"platform":"EverydayHub","free":true,"languages":["English","Tamil"]}');
  const [error, setError] = useState('');
  const [validMsg, setValidMsg] = useState('');

  const format = (spaces: number) => {
    try {
      const parsed = JSON.parse(code);
      setCode(JSON.stringify(parsed, null, spaces));
      setError('');
      setValidMsg(lang === 'ta' ? 'சரியான JSON வடிவம்!' : 'Valid JSON formatted.');
    } catch (e) {
      setValidMsg('');
      setError(e instanceof Error ? e.message : 'Invalid JSON');
    }
  };

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-4">
        <Textarea
          rows={11}
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setError('');
            setValidMsg('');
          }}
          placeholder='{"key": "value"}'
          className="font-mono text-xs sm:text-sm"
        />

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs sm:text-sm font-mono text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {validMsg && (
          <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            <span>{validMsg}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => format(2)} disabled={!code.trim()}>
            {lang === 'ta' ? 'வடிவமை (2 Spaces)' : 'Format (2 Spaces)'}
          </Button>
          <Button type="button" variant="secondary" onClick={() => format(4)} disabled={!code.trim()}>
            4 Spaces
          </Button>
          <Button type="button" variant="secondary" onClick={() => format(0)} disabled={!code.trim()}>
            {lang === 'ta' ? 'சுருக்கு (Minify)' : 'Minify'}
          </Button>
          <Button type="button" variant="outline" onClick={() => copyToClipboard(code)} disabled={!code}>
            <Copy className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.copy, lang)}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setCode('');
              setError('');
              setValidMsg('');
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
