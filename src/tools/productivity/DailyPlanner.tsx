import { useEffect, useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';

const HOURS = Array.from({ length: 17 }, (_, i) => i + 6); // 6 AM to 10 PM

function formatHour(h: number): string {
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:00 ${ampm}`;
}

interface DayPlan {
  priorities: [string, string, string];
  slots: Record<number, string>;
}

const STORAGE_KEY = 'eh_daily_planner';

export default function DailyPlanner() {
  const { lang, copyToClipboard } = useApp();
  const todayStr = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(todayStr);

  const [plans, setPlans] = useState<Record<string, DayPlan>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {};
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
  }, [plans]);

  const current: DayPlan = plans[date] || {
    priorities: ['', '', ''],
    slots: {},
  };

  const updatePriority = (idx: 0 | 1 | 2, value: string) => {
    const nextPriorities: [string, string, string] = [...current.priorities] as [string, string, string];
    nextPriorities[idx] = value;
    setPlans((prev) => ({
      ...prev,
      [date]: { ...current, priorities: nextPriorities },
    }));
  };

  const updateSlot = (hour: number, value: string) => {
    setPlans((prev) => ({
      ...prev,
      [date]: { ...current, slots: { ...current.slots, [hour]: value } },
    }));
  };

  const plainText = [
    `Date: ${date}`,
    `Top Priorities:`,
    ...current.priorities.filter(Boolean).map((p, i) => `  ${i + 1}. ${p}`),
    `Schedule:`,
    ...HOURS.filter((h) => current.slots[h]).map((h) => `  ${formatHour(h)} - ${current.slots[h]}`),
  ].join('\n');

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="w-full sm:w-56">
              <Label htmlFor="dp-date">{lang === 'ta' ? 'தேதி' : 'Plan Date'}</Label>
              <Input id="dp-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="flex gap-2">
              <Button type="button" onClick={() => copyToClipboard(plainText)}>
                <Copy className="h-4 w-4" />
                <span>{t(UI_TEXT.actions.copy, lang)}</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  setPlans((prev) => {
                    const copy = { ...prev };
                    delete copy[date];
                    return copy;
                  })
                }
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t(UI_TEXT.actions.reset, lang)}</span>
              </Button>
            </div>
          </div>

          <div>
            <Label>{lang === 'ta' ? 'இன்றைய முக்கிய 3 இலக்குகள்' : 'Top 3 Priorities for Today'}</Label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[0, 1, 2].map((idx) => (
                <Input
                  key={idx}
                  value={current.priorities[idx]}
                  onChange={(e) => updatePriority(idx as 0 | 1 | 2, e.target.value)}
                  placeholder={`${lang === 'ta' ? 'இலக்கு' : 'Priority'} #${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5 sm:p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
            {lang === 'ta' ? 'மணி நேர அட்டவணை' : 'Hourly Schedule'}
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {HOURS.map((hour) => (
              <div key={hour} className="flex items-center gap-3 py-2">
                <span className="w-24 shrink-0 text-xs sm:text-sm font-mono font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                  {formatHour(hour)}
                </span>
                <Input
                  value={current.slots[hour] || ''}
                  onChange={(e) => updateSlot(hour, e.target.value)}
                  placeholder={lang === 'ta' ? 'வேலை அல்லது குறிப்பு...' : 'Add task or activity...'}
                  className="h-9"
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
