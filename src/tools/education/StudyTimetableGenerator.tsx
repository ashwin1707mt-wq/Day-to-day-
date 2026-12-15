import { useMemo, useState } from 'react';
import { Copy, Plus, Printer, RotateCcw, X } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

const DAYS = [
  { id: 'Mon', en: 'Monday', ta: 'திங்கள்' },
  { id: 'Tue', en: 'Tuesday', ta: 'செவ்வாய்' },
  { id: 'Wed', en: 'Wednesday', ta: 'புதன்' },
  { id: 'Thu', en: 'Thursday', ta: 'வியாழன்' },
  { id: 'Fri', en: 'Friday', ta: 'வெள்ளி' },
  { id: 'Sat', en: 'Saturday', ta: 'சனி' },
  { id: 'Sun', en: 'Sunday', ta: 'ஞாயிறு' },
];

function formatTime(mins: number): string {
  const normalized = ((mins % 1440) + 1440) % 1440;
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

export default function StudyTimetableGenerator() {
  const { lang, copyToClipboard } = useApp();
  const [subjects, setSubjects] = useState<string[]>([
    'Mathematics',
    'Physics',
    'Chemistry',
    'English / Tamil',
  ]);
  const [newSubject, setNewSubject] = useState('');
  const [startTime, setStartTime] = useState('17:00');
  const [sessionsPerDay, setSessionsPerDay] = useState(3);
  const [sessionMins, setSessionMins] = useState(45);
  const [breakMins, setBreakMins] = useState(15);
  const [activeDays, setActiveDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);

  const addSubject = () => {
    const trimmed = newSubject.trim();
    if (!trimmed) return;
    setSubjects((prev) => [...prev, trimmed]);
    setNewSubject('');
  };

  const toggleDay = (id: string) => {
    setActiveDays((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  };

  const schedule = useMemo(() => {
    if (subjects.length === 0 || activeDays.length === 0) return [];
    const [hStr, mStr] = startTime.split(':');
    const startTotal = Number(hStr) * 60 + Number(mStr);

    return DAYS.filter((d) => activeDays.includes(d.id)).map((day, dayIdx) => {
      const slots = [];
      let cursor = startTotal;
      for (let s = 0; s < sessionsPerDay; s++) {
        const subject = subjects[(dayIdx * sessionsPerDay + s) % subjects.length];
        slots.push({
          time: `${formatTime(cursor)} – ${formatTime(cursor + sessionMins)}`,
          subject,
        });
        cursor += sessionMins + breakMins;
      }
      return { day, slots };
    });
  }, [subjects, activeDays, startTime, sessionsPerDay, sessionMins, breakMins]);

  const plainText = schedule
    .map(
      (row) =>
        `${lang === 'ta' ? row.day.ta : row.day.en}:\n` +
        row.slots.map((s) => `  • ${s.time} — ${s.subject}`).join('\n')
    )
    .join('\n\n');

  const reset = () => {
    setSubjects(['Mathematics', 'Science', 'Languages']);
    setStartTime('17:00');
    setSessionsPerDay(3);
    setSessionMins(45);
    setBreakMins(15);
    setActiveDays(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-5">
          <div>
            <Label>{lang === 'ta' ? 'பாடங்களைச் சேர்க்கவும்' : 'Subjects'}</Label>
            <div className="flex gap-2">
              <Input
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addSubject()}
                placeholder={lang === 'ta' ? 'எ.கா. உயிரியல், கணினி அறிவியல்' : 'e.g. Biology, History'}
              />
              <Button type="button" onClick={addSubject}>
                <Plus className="h-4 w-4" />
                <span>{t(UI_TEXT.actions.add, lang)}</span>
              </Button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {subjects.map((sub, i) => (
                <span
                  key={`${sub}-${i}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <span>{sub}</span>
                  <button
                    type="button"
                    onClick={() => setSubjects((prev) => prev.filter((_, idx) => idx !== i))}
                    className="text-slate-400 hover:text-red-500 cursor-pointer"
                    aria-label={`Remove ${sub}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="tt-start">{lang === 'ta' ? 'தொடங்கும் நேரம்' : 'Start Time'}</Label>
              <Input
                id="tt-start"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="tt-sessions">{lang === 'ta' ? 'தினசரி அமர்வுகள்' : 'Sessions / Day'}</Label>
              <Input
                id="tt-sessions"
                type="number"
                min="1"
                max="8"
                value={sessionsPerDay}
                onChange={(e) => setSessionsPerDay(Math.max(1, Math.min(8, Number(e.target.value) || 1)))}
              />
            </div>
            <div>
              <Label htmlFor="tt-len">{lang === 'ta' ? 'அமர்வு நேரம் (நிமிடம்)' : 'Session (mins)'}</Label>
              <Input
                id="tt-len"
                type="number"
                min="15"
                max="180"
                value={sessionMins}
                onChange={(e) => setSessionMins(Math.max(15, Number(e.target.value) || 30))}
              />
            </div>
            <div>
              <Label htmlFor="tt-break">{lang === 'ta' ? 'இடைவேளை (நிமிடம்)' : 'Break (mins)'}</Label>
              <Input
                id="tt-break"
                type="number"
                min="0"
                max="60"
                value={breakMins}
                onChange={(e) => setBreakMins(Math.max(0, Number(e.target.value) || 0))}
              />
            </div>
          </div>

          <div>
            <Label>{lang === 'ta' ? 'படிக்கும் நாட்கள்' : 'Study Days'}</Label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => toggleDay(d.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    activeDays.includes(d.id)
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {lang === 'ta' ? d.ta : d.en}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => copyToClipboard(plainText)} disabled={schedule.length === 0}>
              <Copy className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.copy, lang)}</span>
            </Button>
            <Button type="button" variant="secondary" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.print, lang)}</span>
            </Button>
            <Button type="button" variant="outline" onClick={reset}>
              <RotateCcw className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.reset, lang)}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {schedule.length > 0 ? (
        <Card>
          <CardContent className="p-5 sm:p-6 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="py-2.5 pr-4 font-semibold text-slate-900 dark:text-slate-100">
                    {lang === 'ta' ? 'நாள்' : 'Day'}
                  </th>
                  {Array.from({ length: sessionsPerDay }).map((_, idx) => (
                    <th key={idx} className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100">
                      {lang === 'ta' ? `அமர்வு ${idx + 1}` : `Session ${idx + 1}`}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {schedule.map((row) => (
                  <tr key={row.day.id}>
                    <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {lang === 'ta' ? row.day.ta : row.day.en}
                    </td>
                    {row.slots.map((slot, idx) => (
                      <td key={idx} className="py-3 px-3">
                        <div className="font-medium text-blue-700 dark:text-blue-400">{slot.subject}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums whitespace-nowrap">
                          {slot.time}
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      ) : (
        <p className="text-sm text-amber-600 dark:text-amber-400">
          {lang === 'ta'
            ? 'குறைந்தது ஒரு பாடமும் ஒரு நாளும் தேர்ந்தெடுக்கவும்.'
            : 'Please add at least one subject and select at least one day.'}
        </p>
      )}
    </div>
  );
}
