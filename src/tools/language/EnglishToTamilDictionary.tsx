import { useMemo, useState } from 'react';
import { Copy, RotateCcw, Search } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { DICTIONARY_ENTRIES } from '@/src/data/dictionaryData';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';

const TOPICS = ['All', 'Everyday', 'Education', 'Business', 'Tech', 'Travel', 'Food', 'Health'] as const;

export default function EnglishToTamilDictionary() {
  const { lang, copyToClipboard } = useApp();
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>('All');

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DICTIONARY_ENTRIES.filter((entry) => {
      if (topic !== 'All' && entry.topic !== topic) return false;
      if (!q) return true;
      return (
        entry.en.toLowerCase().includes(q) ||
        entry.exampleEn.toLowerCase().includes(q) ||
        entry.ta.includes(q)
      );
    });
  }, [query, topic]);

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === 'ta' ? 'ஆங்கிலச் சொல்லைத் தேடுங்கள் (எ.கா. Book, Savings)...' : 'Search English word (e.g. Water, Savings, Book)...'}
                className="pl-10"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setQuery('');
                setTopic('All');
              }}
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.reset, lang)}</span>
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {TOPICS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTopic(item)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  topic === item
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {matches.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-slate-500">
            {lang === 'ta'
              ? 'உங்கள் தேடலுக்குப் பொருத்தமான சொல் கிடைக்கவில்லை.'
              : 'No matching words found. Try a simpler word or switch topic to All.'}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {matches.map((entry) => (
            <Card key={entry.en}>
              <CardContent className="p-5 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {entry.pos} · {entry.topic}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{entry.en}</h3>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => copyToClipboard(`${entry.en} — ${entry.ta}`)}
                    aria-label="Copy translation"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>

                <div className="text-xl font-bold text-blue-600 dark:text-blue-400">{entry.ta}</div>
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {lang === 'ta' ? 'உச்சரிப்பு' : 'Pronunciation'}: {entry.phonetic}
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs space-y-1 text-slate-600 dark:text-slate-300">
                  <p>{entry.exampleEn}</p>
                  <p className="text-slate-800 dark:text-slate-200">{entry.exampleTa}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
