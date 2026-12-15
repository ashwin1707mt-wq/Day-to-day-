import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';

type TimerMode = 'focus' | 'short' | 'long';

const DURATIONS: Record<TimerMode, number> = {
  focus: 25 * 60,
  short: 5 * 60,
  long: 15 * 60,
};

function playChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // ignore audio restrictions
  }
}

export default function PomodoroTimer() {
  const { lang, showToast } = useApp();
  const [mode, setMode] = useState<TimerMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState(DURATIONS.focus);
  const [running, setRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playChime();
          if (mode === 'focus') {
            setCompletedSessions((s) => s + 1);
          }
          showToast(
            lang === 'ta' ? 'நேரம் முடிந்தது!' : 'Timer complete!',
            'success'
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, mode, lang, showToast]);

  const switchMode = (next: TimerMode) => {
    setRunning(false);
    setMode(next);
    setSecondsLeft(DURATIONS[next]);
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const pct = Math.round(((DURATIONS[mode] - secondsLeft) / DURATIONS[mode]) * 100);

  return (
    <Card>
      <CardContent className="p-6 sm:p-8 text-center space-y-6">
        <div className="flex flex-wrap justify-center gap-2">
          {[
            { id: 'focus', en: 'Focus (25m)', ta: 'கவனம் (25 நிமி.)' },
            { id: 'short', en: 'Short Break (5m)', ta: 'சிறிய ஓய்வு (5 நிமி.)' },
            { id: 'long', en: 'Long Break (15m)', ta: 'நீண்ட ஓய்வு (15 நிமி.)' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => switchMode(item.id as TimerMode)}
              className={`rounded-lg px-4 py-2 text-sm font-medium cursor-pointer ${
                mode === item.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {lang === 'ta' ? item.ta : item.en}
            </button>
          ))}
        </div>

        <div className="mx-auto max-w-sm rounded-2xl border border-slate-200 bg-slate-50 p-8 dark:border-slate-800 dark:bg-slate-950">
          <div className="font-mono text-6xl sm:text-7xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
            {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </div>
          <div className="mt-5 h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="flex justify-center gap-3">
          <Button type="button" size="lg" onClick={() => setRunning((r) => !r)}>
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>
              {running
                ? lang === 'ta'
                  ? 'நிறுத்து'
                  : 'Pause'
                : lang === 'ta'
                ? 'தொடங்கு'
                : 'Start'}
            </span>
          </Button>
          <Button
            type="button"
            size="lg"
            variant="outline"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(DURATIONS[mode]);
            }}
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.reset, lang)}</span>
          </Button>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-400 tabular-nums">
          {lang === 'ta' ? 'முடித்த அமர்வுகள்' : 'Completed Focus Sessions'}:{' '}
          <strong className="text-slate-900 dark:text-white">{completedSessions}</strong>
        </p>
      </CardContent>
    </Card>
  );
}
