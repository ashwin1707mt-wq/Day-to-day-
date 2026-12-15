import { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Label } from '@/src/components/ui/select';
import { Textarea } from '@/src/components/ui/textarea';

export default function UrlEncoderDecoder() {
  const { lang, copyToClipboard } = useApp();
  const [input, setInput] = useState('https://everydayhub.in/search?q=தமிழ் கருவிகள்&free=true');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const encode = () => {
    setError('');
    setOutput(encodeURIComponent(input));
  };

  const decode = () => {
    try {
      setError('');
      setOutput(decodeURIComponent(input));
    } catch {
      setError(lang === 'ta' ? 'தவறான குறியாக்கம் செய்யப்பட்ட URL.' : 'Malformed URL-encoded string.');
    }
  };

  let parsedUrl: URL | null = null;
  try {
    parsedUrl = new URL(input);
  } catch {
    parsedUrl = null;
  }

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-5">
        <div>
          <Label htmlFor="url-in">{lang === 'ta' ? 'உள்ளீடு (URL அல்லது உரை)' : 'Input URL or Text'}</Label>
          <Textarea id="url-in" rows={3} value={input} onChange={(e) => setInput(e.target.value)} className="font-mono text-xs sm:text-sm" />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={encode} disabled={!input}>
            Encode (encodeURIComponent)
          </Button>
          <Button type="button" variant="secondary" onClick={decode} disabled={!input}>
            Decode (decodeURIComponent)
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setInput('');
              setOutput('');
              setError('');
            }}
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.reset, lang)}</span>
          </Button>
        </div>

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        {output && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="mb-0">{lang === 'ta' ? 'வெளியீடு' : 'Output'}</Label>
              <Button type="button" size="sm" variant="ghost" onClick={() => copyToClipboard(output)}>
                <Copy className="h-3.5 w-3.5" />
                <span>{t(UI_TEXT.actions.copy, lang)}</span>
              </Button>
            </div>
            <Textarea rows={3} readOnly value={output} className="font-mono text-xs sm:text-sm bg-slate-50 dark:bg-slate-950" />
          </div>
        )}

        {parsedUrl && (
          <div className="rounded-xl border border-slate-200 p-4 text-xs font-mono space-y-1 dark:border-slate-800">
            <div className="font-sans text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
              {lang === 'ta' ? 'URL விவரங்கள்' : 'Parsed URL Breakdown'}
            </div>
            <div>Protocol: {parsedUrl.protocol}</div>
            <div>Host: {parsedUrl.host}</div>
            <div>Path: {parsedUrl.pathname}</div>
            {Array.from(parsedUrl.searchParams.entries()).map(([k, v], i) => (
              <div key={i} className="text-blue-600 dark:text-blue-400">
                Param [{k}]: {v}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
