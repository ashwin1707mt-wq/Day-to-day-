import { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Textarea } from '@/src/components/ui/textarea';

function formatHtml(html: string): string {
  const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
  const tokens = html.replace(/>\s+</g, '><').trim().split(/(<[^>]+>)/g).filter(Boolean);
  let indent = 0;
  const lines: string[] = [];

  for (const token of tokens) {
    if (token.startsWith('</')) {
      indent = Math.max(0, indent - 1);
      lines.push(`${'  '.repeat(indent)}${token}`);
    } else if (token.startsWith('<')) {
      const tagMatch = token.match(/^<([a-zA-Z0-9-]+)/);
      const tagName = tagMatch ? tagMatch[1].toLowerCase() : '';
      const selfClosing = token.endsWith('/>') || voidTags.has(tagName) || token.startsWith('<!');
      lines.push(`${'  '.repeat(indent)}${token}`);
      if (!selfClosing) indent++;
    } else {
      const trimmed = token.trim();
      if (trimmed) {
        lines.push(`${'  '.repeat(indent)}${trimmed}`);
      }
    }
  }
  return lines.join('\n');
}

export default function HtmlFormatter() {
  const { lang, copyToClipboard } = useApp();
  const [code, setCode] = useState('<div class="card"><h2>EverydayHub</h2><p>Free tools for India.</p></div>');

  const beautify = () => setCode(formatHtml(code));
  const minify = () =>
    setCode(
      code
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/>\s+</g, '><')
        .replace(/\s{2,}/g, ' ')
        .trim()
    );

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-4">
        <Textarea
          rows={11}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Paste your HTML code here..."
          className="font-mono text-xs sm:text-sm"
        />

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={beautify} disabled={!code.trim()}>
            {lang === 'ta' ? 'வடிவமை (Beautify)' : 'Format / Beautify'}
          </Button>
          <Button type="button" variant="secondary" onClick={minify} disabled={!code.trim()}>
            {lang === 'ta' ? 'சுருக்கு (Minify)' : 'Minify HTML'}
          </Button>
          <Button type="button" variant="outline" onClick={() => copyToClipboard(code)} disabled={!code}>
            <Copy className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.copy, lang)}</span>
          </Button>
          <Button type="button" variant="outline" onClick={() => setCode('')}>
            <RotateCcw className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.reset, lang)}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
