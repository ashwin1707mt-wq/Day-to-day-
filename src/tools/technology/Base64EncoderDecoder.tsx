import { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Label } from '@/src/components/ui/select';
import { Textarea } from '@/src/components/ui/textarea';

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}

function base64ToUtf8(b64: string): string {
  const bin = atob(b64.trim());
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export default function Base64EncoderDecoder() {
  const { lang, copyToClipboard } = useApp();
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const encode = () => {
    try {
      setError('');
      setOutput(utf8ToBase64(input));
    } catch {
      setError(lang === 'ta' ? 'Base64-ஆக மாற்ற முடியவில்லை.' : 'Failed to encode text.');
    }
  };

  const decode = () => {
    try {
      setError('');
      setOutput(base64ToUtf8(input));
    } catch {
      setError(
        lang === 'ta'
          ? 'தவறான Base64 குறியீடு. சரியான Base64 சரத்தை உள்ளிடவும்.'
          : 'Invalid Base64 string. Please check your input.'
      );
    }
  };

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-5">
        <div>
          <Label htmlFor="b64-in">{lang === 'ta' ? 'உள்ளீடு (தமிழ் / ஆங்கிலம் / Base64)' : 'Input Text or Base64'}</Label>
          <Textarea
            id="b64-in"
            rows={5}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter plain text (supports தமிழ் & Unicode) or Base64..."
            className="font-mono text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={encode} disabled={!input}>
            {lang === 'ta' ? 'Base64-ஆக மாற்று (Encode)' : 'Encode to Base64'}
          </Button>
          <Button type="button" variant="secondary" onClick={decode} disabled={!input}>
            {lang === 'ta' ? 'உரையாக மீட்டெடு (Decode)' : 'Decode from Base64'}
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
            <Textarea
              rows={5}
              readOnly
              value={output}
              className="font-mono text-sm bg-slate-50 dark:bg-slate-950"
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
