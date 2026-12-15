import { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Textarea } from '@/src/components/ui/textarea';

export default function TextCaseConverter() {
  const { lang, copyToClipboard } = useApp();
  const [text, setText] = useState('');

  const toTitleCase = (str: string) =>
    str.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

  const toSentenceCase = (str: string) =>
    str
      .toLowerCase()
      .replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase());

  const toCamelCase = (str: string) =>
    str
      .trim()
      .toLowerCase()
      .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase());

  const toSnakeCase = (str: string) =>
    str
      .trim()
      .replace(/([a-z])([A-Z])/g, '$1_$2')
      .replace(/[\s\-]+/g, '_')
      .toLowerCase();

  const toKebabCase = (str: string) =>
    str
      .trim()
      .replace(/([a-z])([A-Z])/g, '$1-$2')
      .replace(/[\s_]+/g, '-')
      .toLowerCase();

  const actions = [
    { label: 'UPPERCASE', fn: () => setText(text.toUpperCase()) },
    { label: 'lowercase', fn: () => setText(text.toLowerCase()) },
    { label: 'Title Case', fn: () => setText(toTitleCase(text)) },
    { label: 'Sentence case', fn: () => setText(toSentenceCase(text)) },
    { label: 'camelCase', fn: () => setText(toCamelCase(text)) },
    { label: 'snake_case', fn: () => setText(toSnakeCase(text)) },
    { label: 'kebab-case', fn: () => setText(toKebabCase(text)) },
  ];

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-4">
        <Textarea
          rows={7}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={lang === 'ta' ? 'உங்கள் ஆங்கில உரையை இங்கே ஒட்டவும்...' : 'Type or paste English text to convert...'}
        />

        <div className="flex flex-wrap gap-2">
          {actions.map((act) => (
            <Button
              key={act.label}
              type="button"
              variant="secondary"
              size="sm"
              onClick={act.fn}
              disabled={!text}
            >
              {act.label}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Button type="button" onClick={() => copyToClipboard(text)} disabled={!text}>
            <Copy className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.copy, lang)}</span>
          </Button>
          <Button type="button" variant="outline" onClick={() => setText('')}>
            <RotateCcw className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.reset, lang)}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
