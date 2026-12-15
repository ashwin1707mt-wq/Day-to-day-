import { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { DICTIONARY_ENTRIES } from '@/src/data/dictionaryData';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';

const STORAGE_KEY = 'eh_vocab_mastered';

export default function VocabularyBuilder() {
  const { lang } = useApp();
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [mastered, setMastered] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mastered));
  }, [mastered]);

  const card = DICTIONARY_ENTRIES[index];
  const isMastered = mastered.includes(card.en);

  const toggleMastered = () => {
    setMastered((prev) =>
      prev.includes(card.en) ? prev.filter((x) => x !== card.en) : [...prev, card.en]
    );
  };

  const go = (delta: number) => {
    setFlipped(false);
    setIndex((prev) => (prev + delta + DICTIONARY_ENTRIES.length) % DICTIONARY_ENTRIES.length);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600 dark:text-slate-400 tabular-nums">
        <span>
          {lang === 'ta' ? 'சொல் அட்டை' : 'Flashcard'} {index + 1} / {DICTIONARY_ENTRIES.length}
        </span>
        <span>
          {lang === 'ta' ? 'கற்றுக்கொண்டவை' : 'Mastered'}:{' '}
          <strong className="text-emerald-600 dark:text-emerald-400">{mastered.length}</strong>
        </span>
      </div>

      <Card>
        <CardContent className="p-6 sm:p-10 text-center space-y-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {card.topic} · {card.pos}
          </div>

          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="w-full min-h-[180px] rounded-2xl border border-slate-200 bg-slate-50 p-6 flex flex-col items-center justify-center gap-3 hover:border-blue-400 transition-colors cursor-pointer dark:border-slate-800 dark:bg-slate-950"
          >
            {!flipped ? (
              <>
                <div className="text-3xl font-bold text-slate-900 dark:text-white">{card.en}</div>
                <div className="text-xs text-slate-500">
                  {lang === 'ta' ? 'தமிழ் அர்த்தம் பார்க்க அழுத்தவும்' : 'Click card to reveal Tamil meaning & example'}
                </div>
              </>
            ) : (
              <>
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{card.ta}</div>
                <div className="text-sm font-mono text-slate-500">({card.phonetic})</div>
                <div className="mt-2 text-sm text-slate-700 dark:text-slate-300 max-w-md">
                  <p>{card.exampleEn}</p>
                  <p className="mt-1 font-medium">{card.exampleTa}</p>
                </div>
              </>
            )}
          </button>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button type="button" variant="outline" onClick={() => go(-1)}>
              <ChevronLeft className="h-4 w-4" />
              <span>{lang === 'ta' ? 'முந்தைய' : 'Previous'}</span>
            </Button>
            <Button
              type="button"
              variant={isMastered ? 'secondary' : 'default'}
              onClick={toggleMastered}
            >
              <Check className="h-4 w-4" />
              <span>
                {isMastered
                  ? lang === 'ta'
                    ? 'கற்றது ✓'
                    : 'Learned ✓'
                  : lang === 'ta'
                  ? 'கற்றதாகக் குறி'
                  : 'Mark as Learned'}
              </span>
            </Button>
            <Button type="button" variant="outline" onClick={() => go(1)}>
              <span>{lang === 'ta' ? 'அடுத்தது' : 'Next'}</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {mastered.length > 0 && (
        <div className="flex justify-end">
          <Button type="button" variant="ghost" size="sm" onClick={() => setMastered([])}>
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{lang === 'ta' ? 'முன்னேற்றத்தை மீட்டமை' : 'Reset Progress'}</span>
          </Button>
        </div>
      )}
    </div>
  );
}
