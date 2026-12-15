import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';

interface GrammarQuestion {
  id: number;
  topic: string;
  question: string;
  options: string[];
  answerIdx: number;
  explanationEn: string;
  explanationTa: string;
}

const QUESTIONS: GrammarQuestion[] = [
  {
    id: 1,
    topic: 'Articles',
    question: 'She wants to become ___ engineer after completing college.',
    options: ['a', 'an', 'the', 'no article'],
    answerIdx: 1,
    explanationEn: '"Engineer" starts with a vowel sound (/e/), so we use "an".',
    explanationTa: '"Engineer" உயிர் ஒலியில் (vowel sound) தொடங்குவதால் "an" பயன்படுத்த வேண்டும்.',
  },
  {
    id: 2,
    topic: 'Subject-Verb Agreement',
    question: 'Each of the students ___ submitted the assignment on time.',
    options: ['have', 'has', 'are', 'were'],
    answerIdx: 1,
    explanationEn: '"Each" is singular, so it takes the singular verb "has".',
    explanationTa: '"Each" என்பது ஒருமையைக் குறிப்பதால் "has" என்ற ஒருமை வினைச்சொல் வரும்.',
  },
  {
    id: 3,
    topic: 'Prepositions',
    question: 'The train from Chennai arrives ___ 6:30 AM.',
    options: ['in', 'on', 'at', 'by'],
    answerIdx: 2,
    explanationEn: 'We use "at" before exact clock times like 6:30 AM.',
    explanationTa: 'சரியான நேரத்தைக் குறிப்பிட "at" (எ.கா. at 6:30 AM) பயன்படுத்த வேண்டும்.',
  },
  {
    id: 4,
    topic: 'Tenses',
    question: 'By the time we reached the station, the bus ___ already left.',
    options: ['has', 'had', 'was', 'have'],
    answerIdx: 1,
    explanationEn: 'For an action completed before another past action, use Past Perfect ("had left").',
    explanationTa: 'இறந்த காலத்தில் ஒரு செயலுக்கு முன்பே நடந்த செயலுக்கு "had" (Past Perfect) பயன்படுத்த வேண்டும்.',
  },
  {
    id: 5,
    topic: 'Prepositions',
    question: 'He has been preparing for the exam ___ three months.',
    options: ['since', 'for', 'from', 'during'],
    answerIdx: 1,
    explanationEn: 'Use "for" with a duration of time ("three months"), and "since" with a starting point.',
    explanationTa: 'கால அளவைக் குறிப்பிட (3 மாதங்கள்) "for" பயன்படுத்த வேண்டும்; தொடக்க நேரத்திற்கு "since" வரும்.',
  },
  {
    id: 6,
    topic: 'Conditionals',
    question: 'If it rains tomorrow, we ___ stay at home.',
    options: ['would', 'will', 'had', 'did'],
    answerIdx: 1,
    explanationEn: 'First conditional (real future possibility) uses "If + present tense, ... will + verb".',
    explanationTa: 'எதிர்காலத்தில் நடக்க வாய்ப்புள்ள செயலுக்கு "will" பயன்படுத்த வேண்டும்.',
  },
];

export default function GrammarPractice() {
  const { lang } = useApp();
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = QUESTIONS[idx];

  const choose = (optIdx: number) => {
    if (selected !== null) return;
    setSelected(optIdx);
    if (optIdx === q.answerIdx) {
      setScore((s) => s + 1);
    }
  };

  const next = () => {
    if (idx + 1 >= QUESTIONS.length) {
      setFinished(true);
    } else {
      setIdx((i) => i + 1);
      setSelected(null);
    }
  };

  const restart = () => {
    setIdx(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-5">
        {finished ? (
          <div className="py-6 text-center space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {lang === 'ta' ? 'பயிற்சி முடிந்தது!' : 'Practice Complete!'}
            </h2>
            <p className="text-lg font-mono font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
              {lang === 'ta' ? 'உங்கள் மதிப்பெண்' : 'Your Score'}: {score} / {QUESTIONS.length}
            </p>
            <Button type="button" onClick={restart}>
              <RotateCcw className="h-4 w-4" />
              <span>{lang === 'ta' ? 'மீண்டும் முயற்சி செய்' : 'Practice Again'}</span>
            </Button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              <span>{q.topic}</span>
              <span>
                {lang === 'ta' ? 'கேள்வி' : 'Question'} {idx + 1} / {QUESTIONS.length} ·{' '}
                {lang === 'ta' ? 'மதிப்பெண்' : 'Score'}: {score}
              </span>
            </div>

            <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white">
              {q.question}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {q.options.map((opt, oIdx) => {
                const isPicked = selected === oIdx;
                const isCorrect = oIdx === q.answerIdx;
                let style =
                  'border-slate-200 bg-white hover:border-blue-400 dark:border-slate-800 dark:bg-slate-950';
                if (selected !== null) {
                  if (isCorrect) {
                    style =
                      'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200';
                  } else if (isPicked) {
                    style =
                      'border-red-500 bg-red-50 text-red-900 dark:bg-red-950/40 dark:text-red-200';
                  }
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => choose(oIdx)}
                    className={`flex items-center justify-between rounded-xl border p-4 text-left text-sm font-medium transition-colors cursor-pointer ${style}`}
                  >
                    <span>{opt}</span>
                    {selected !== null && isCorrect && (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    )}
                    {selected !== null && isPicked && !isCorrect && (
                      <XCircle className="h-4 w-4 text-red-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 text-sm space-y-1 dark:border-blue-900 dark:bg-blue-950/30">
                <p className="text-slate-900 dark:text-slate-100">{q.explanationEn}</p>
                <p className="text-slate-700 dark:text-slate-300">{q.explanationTa}</p>
              </div>
            )}

            <div className="flex justify-between pt-2">
              <Button type="button" variant="outline" onClick={restart}>
                <RotateCcw className="h-4 w-4" />
                <span>{lang === 'ta' ? 'மீண்டும் தொடங்கு' : 'Restart'}</span>
              </Button>
              <Button type="button" onClick={next} disabled={selected === null}>
                {idx + 1 >= QUESTIONS.length
                  ? lang === 'ta'
                    ? 'முடிவைப் பார்'
                    : 'Finish'
                  : lang === 'ta'
                  ? 'அடுத்த கேள்வி'
                  : 'Next Question'}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
