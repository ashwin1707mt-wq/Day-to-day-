import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';

interface Habit {
  id: string;
  name: string;
  checks: Record<string, boolean>; // YYYY-MM-DD -> boolean
}

const STORAGE_KEY = 'eh_habits';

function getLast7Days(): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

export default function HabitTracker() {
  const { lang } = useApp();
  const [habits, setHabits] = useState<Habit[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [
      { id: '1', name: 'Drink 2L Water', checks: {} },
      { id: '2', name: 'Read 20 Minutes', checks: {} },
      { id: '3', name: '30 Min Walk / Exercise', checks: {} },
    ];
  });
  const [newHabit, setNewHabit] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  }, [habits]);

  const days = getLast7Days();

  const addHabit = () => {
    if (!newHabit.trim()) return;
    setHabits((prev) => [...prev, { id: String(Date.now()), name: newHabit.trim(), checks: {} }]);
    setNewHabit('');
  };

  const toggleCheck = (habitId: string, day: string) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === habitId
          ? { ...h, checks: { ...h.checks, [day]: !h.checks[day] } }
          : h
      )
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="flex gap-2">
            <Input
              value={newHabit}
              onChange={(e) => setNewHabit(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addHabit()}
              placeholder={lang === 'ta' ? 'புதிய பழக்கத்தைச் சேர்...' : 'Add a daily habit (e.g. Meditation)...'}
            />
            <Button type="button" onClick={addHabit}>
              <Plus className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.add, lang)}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5 sm:p-6 overflow-x-auto">
          {habits.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              {lang === 'ta' ? 'பழக்கங்கள் எதுவும் இல்லை.' : 'No habits added yet.'}
            </p>
          ) : (
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                  <th className="py-2.5 pr-4 text-left">{lang === 'ta' ? 'பழக்கம்' : 'Habit'}</th>
                  {days.map((d) => (
                    <th key={d} className="py-2.5 px-2 text-center font-mono">
                      {d.slice(5)}
                    </th>
                  ))}
                  <th className="py-2.5 px-3 text-right">{lang === 'ta' ? '7-நாள்' : '7-Day'}</th>
                  <th className="py-2.5 pl-2"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {habits.map((h) => {
                  const doneCount = days.filter((d) => h.checks[d]).length;
                  return (
                    <tr key={h.id}>
                      <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {h.name}
                      </td>
                      {days.map((d) => {
                        const checked = Boolean(h.checks[d]);
                        return (
                          <td key={d} className="py-3 px-2 text-center">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleCheck(h.id, d)}
                              aria-label={`${h.name} on ${d}`}
                              className="h-5 w-5 rounded border-slate-300 text-blue-600 cursor-pointer"
                            />
                          </td>
                        );
                      })}
                      <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                        {doneCount}/7
                      </td>
                      <td className="py-3 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => setHabits((prev) => prev.filter((x) => x.id !== h.id))}
                          className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                          aria-label="Delete habit"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
