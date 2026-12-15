import { useMemo, useState } from 'react';
import { Copy, RotateCcw, Search } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { DICTIONARY_ENTRIES } from '@/src/data/dictionaryData';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';

export default function TamilToEnglishDictionary() {
  const { lang, copyToClipboard } = useApp();
  const [query, setQuery] = useState('');

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DICTIONARY_ENTRIES.slice(0, 24);
    return DICTIONARY_ENTRIES.filter(
      (entry) =>
        entry.ta.toLowerCase().includes(q) ||
        entry.phonetic.toLowerCase().includes(q) ||
        entry.exampleTa.toLowerCase().includes(q) ||
        entry.en.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === 'ta'
                    ? 'தமிழ் சொல் அல்லது உச்சரிப்பு (எ.கா. நன்றி, nanri, puththagam)...'
                    : 'Search in தமிழ் or Tanglish (e.g. நன்றி, nanri, vanakkam, puththagam)...'
                }
                className="pl-10"
              />
            </div>
            <Button type="button" variant="outline" onClick={() => setQuery('')}>
              <RotateCcw className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.reset, lang)}</span>
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="text-slate-500">{lang === 'ta' ? 'உதாரணம்:' : 'Try:'}</span>
            {['வணக்கம்', 'nanri', 'புத்தகம்', 'payanam', 'பணம்'].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setQuery(sample)}
                className="text-blue-600 hover:underline cursor-pointer dark:text-blue-400"
              >
                {sample}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {matches.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-slate-500">
            {lang === 'ta'
              ? 'பொருத்தமான சொல் கிடைக்கவில்லை. வேறு தமிழ் அல்லது Tanglish சொல்லால் தேடவும்.'
              : 'No matching entry found. Try another Tamil word or Tanglish spelling.'}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {matches.map((entry) => (
            <Card key={entry.ta + entry.en}>
              <CardContent className="p-5 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {entry.pos} · {entry.phonetic}
                    </div>
                    <h3 className="text-xl font-bold text-blue-600 dark:text-blue-400">
                      {entry.ta}
                    </h3>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => copyToClipboard(`${entry.ta} — ${entry.en}`)}
                    aria-label="Copy translation"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>

                <div className="text-lg font-bold text-slate-900 dark:text-white">{entry.en}</div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs space-y-1 text-slate-600 dark:text-slate-300">
                  <p className="text-slate-800 dark:text-slate-200">{entry.exampleTa}</p>
                  <p>{entry.exampleEn}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
