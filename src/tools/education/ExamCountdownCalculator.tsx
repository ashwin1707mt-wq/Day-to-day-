import { useEffect, useState } from 'react';
import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

interface ExamItem {
  id: string;
  name: string;
  date: string;
  totalTopics: number;
  doneTopics: number;
}

const STORAGE_KEY = 'eh_exam_countdowns';

export default function ExamCountdownCalculator() {
  const { lang } = useApp();
  const [exams, setExams] = useState<ExamItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    const nextMonth = new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0];
    return [
      { id: '1', name: 'Semester Final Exam', date: nextMonth, totalTopics: 12, doneTopics: 5 },
    ];
  });

  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [totalTopics, setTotalTopics] = useState('10');
  const [now, setNow] = useState(Date.now());
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(exams));
  }, [exams]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);

  const addExam = () => {
    if (!name.trim() || !date) {
      setError(lang === 'ta' ? 'தேர்வின் பெயரும் தேதியும் அவசியம்.' : 'Please enter exam name and date.');
      return;
    }
    setError('');
    setExams((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        name: name.trim(),
        date,
        totalTopics: Math.max(1, Number(totalTopics) || 10),
        doneTopics: 0,
      },
    ]);
    setName('');
    setDate('');
  };

  const updateDone = (id: string, delta: number) => {
    setExams((prev) =>
      prev.map((ex) => {
        if (ex.id !== id) return ex;
        const next = Math.max(0, Math.min(ex.totalTopics, ex.doneTopics + delta));
        return { ...ex, doneTopics: next };
      })
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div className="sm:col-span-2">
              <Label htmlFor="ex-name">{lang === 'ta' ? 'தேர்வின் பெயர்' : 'Exam Name'}</Label>
              <Input
                id="ex-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={lang === 'ta' ? 'எ.கா. NEET / TNPSC / 12th Maths' : 'e.g. NEET / TNPSC / Board Maths'}
              />
            </div>
            <div>
              <Label htmlFor="ex-date">{lang === 'ta' ? 'தேர்வு தேதி' : 'Exam Date'}</Label>
              <Input id="ex-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="ex-topics">{lang === 'ta' ? 'மொத்த பாடங்கள்' : 'Total Chapters'}</Label>
              <Input
                id="ex-topics"
                type="number"
                min="1"
                value={totalTopics}
                onChange={(e) => setTotalTopics(e.target.value)}
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={addExam}>
              <Plus className="h-4 w-4" />
              <span>{lang === 'ta' ? 'தேர்வு சேர்' : 'Add Exam'}</span>
            </Button>
            <Button type="button" variant="outline" onClick={() => setExams([])}>
              <RotateCcw className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.clear, lang)}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {exams.map((ex) => {
          const targetMs = new Date(`${ex.date}T09:00:00`).getTime();
          const diffMs = targetMs - now;
          const isPast = diffMs <= 0;
          const days = Math.max(0, Math.floor(diffMs / 86400000));
          const hours = Math.max(0, Math.floor((diffMs % 86400000) / 3600000));
          const pct = Math.round((ex.doneTopics / ex.totalTopics) * 100);

          return (
            <Card key={ex.id}>
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                      {ex.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">{ex.date}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExams((prev) => prev.filter((item) => item.id !== ex.id))}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 cursor-pointer"
                    aria-label="Delete exam"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="rounded-lg bg-slate-50 p-3.5 dark:bg-slate-950">
                  {isPast ? (
                    <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                      {lang === 'ta' ? 'தேர்வு நாள் வந்தது / முடிந்தது' : 'Exam day arrived / completed'}
                    </span>
                  ) : (
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-bold font-mono text-blue-600 dark:text-blue-400 tabular-nums">
                        {days}
                      </span>
                      <span className="text-sm text-slate-600 dark:text-slate-300">
                        {lang === 'ta' ? 'நாட்கள்' : 'days'}
                      </span>
                      <span className="text-xl font-bold font-mono text-slate-700 dark:text-slate-200 tabular-nums ml-2">
                        {hours}
                      </span>
                      <span className="text-sm text-slate-600 dark:text-slate-300">
                        {lang === 'ta' ? 'மணி' : 'hrs'}
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-600 dark:text-slate-400">
                      {lang === 'ta' ? 'பாடத்திட்ட முன்னேற்றம்' : 'Syllabus Progress'}
                    </span>
                    <span className="font-mono font-semibold tabular-nums">
                      {ex.doneTopics}/{ex.totalTopics} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-blue-600 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-2.5 flex gap-2">
                    <Button type="button" size="sm" variant="outline" onClick={() => updateDone(ex.id, -1)}>
                      -1
                    </Button>
                    <Button type="button" size="sm" variant="secondary" onClick={() => updateDone(ex.id, 1)}>
                      +1 {lang === 'ta' ? 'பாடம் முடிந்தது' : 'Completed'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
