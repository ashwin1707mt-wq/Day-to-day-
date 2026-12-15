import { useMemo, useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Textarea } from '@/src/components/ui/textarea';

export default function WordCounter() {
  const { lang, copyToClipboard } = useApp();
  const [text, setText] = useState('');

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, '').length;
    const sentences = trimmed ? trimmed.split(/[.!?।]+/).filter((s) => s.trim().length > 0).length : 0;
    const paragraphs = trimmed ? trimmed.split(/\n+/).filter((p) => p.trim().length > 0).length : 0;
    const readingMins = Math.ceil(words.length / 200);
    const speakingMins = Math.ceil(words.length / 130);

    const freq = new Map<string, number>();
    for (const w of words) {
      const clean = w.toLowerCase().replace(/[.,!?;:"'()[\]{}]/g, '');
      if (clean.length > 1) {
        freq.set(clean, (freq.get(clean) || 0) + 1);
      }
    }
    const topWords = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    return {
      words: words.length,
      chars,
      charsNoSpaces,
      sentences,
      paragraphs,
      readingMins,
      speakingMins,
      topWords,
    };
  }, [text]);

  const summary =
    lang === 'ta'
      ? `சொற்கள்: ${stats.words} | எழுத்துகள்: ${stats.chars} | வாக்கியங்கள்: ${stats.sentences} | பத்திகள்: ${stats.paragraphs}`
      : `Words: ${stats.words} | Characters: ${stats.chars} | Sentences: ${stats.sentences} | Paragraphs: ${stats.paragraphs}`;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: lang === 'ta' ? 'சொற்கள்' : 'Words', value: stats.words },
          { label: lang === 'ta' ? 'எழுத்துகள்' : 'Characters', value: stats.chars },
          { label: lang === 'ta' ? 'இடைவெளியின்றி' : 'No Spaces', value: stats.charsNoSpaces },
          { label: lang === 'ta' ? 'வாக்கியங்கள்' : 'Sentences', value: stats.sentences },
          { label: lang === 'ta' ? 'பத்திகள்' : 'Paragraphs', value: stats.paragraphs },
          {
            label: lang === 'ta' ? 'வாசிப்பு நேரம்' : 'Read Time',
            value: `${stats.readingMins} ${lang === 'ta' ? 'நிமி.' : 'min'}`,
          },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">{item.label}</div>
              <div className="mt-1 text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                {item.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="p-5 sm:p-6 space-y-4">
          <Textarea
            rows={9}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              lang === 'ta'
                ? 'உங்கள் தமிழ் அல்லது ஆங்கில உரையை இங்கே தட்டச்சு செய்யவும் அல்லது ஒட்டவும்...'
                : 'Type or paste your English or Tamil text here...'
            }
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={() => copyToClipboard(text)} disabled={!text}>
                <Copy className="h-4 w-4" />
                <span>{t(UI_TEXT.actions.copy, lang)}</span>
              </Button>
              <Button type="button" variant="secondary" onClick={() => copyToClipboard(summary)}>
                <span>{lang === 'ta' ? 'எண்ணிக்கை நகலெடு' : 'Copy Stats'}</span>
              </Button>
              <Button type="button" variant="outline" onClick={() => setText('')}>
                <RotateCcw className="h-4 w-4" />
                <span>{t(UI_TEXT.actions.reset, lang)}</span>
              </Button>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {lang === 'ta'
                ? `பேச்சு நேரம்: ~${stats.speakingMins} நிமிடம்`
                : `Speaking time: ~${stats.speakingMins} min`}
            </span>
          </div>

          {stats.topWords.length > 0 && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                {lang === 'ta' ? 'அதிகம் பயன்படுத்தப்பட்ட சொற்கள்' : 'Most Frequent Words'}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-700 dark:text-slate-300">
                {stats.topWords.map(([word, count]) => (
                  <span key={word} className="tabular-nums">
                    <strong>{word}</strong> ({count})
                  </span>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
