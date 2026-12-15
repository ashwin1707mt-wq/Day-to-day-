import { useEffect, useMemo, useState } from 'react';
import { Copy, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label, Select } from '@/src/components/ui/select';

interface TodoItem {
  id: string;
  title: string;
  priority: 'high' | 'medium' | 'low';
  dueDate: string;
  done: boolean;
}

const STORAGE_KEY = 'eh_todos';

export default function TodoList() {
  const { lang, copyToClipboard } = useApp();
  const [todos, setTodos] = useState<TodoItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });

  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [dueDate, setDueDate] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  const addTodo = () => {
    if (!title.trim()) return;
    setTodos((prev) => [
      { id: String(Date.now()), title: title.trim(), priority, dueDate, done: false },
      ...prev,
    ]);
    setTitle('');
    setDueDate('');
  };

  const filtered = useMemo(() => {
    if (filter === 'active') return todos.filter((x) => !x.done);
    if (filter === 'done') return todos.filter((x) => x.done);
    return todos;
  }, [todos, filter]);

  const plainText = todos
    .map((x) => `${x.done ? '[x]' : '[ ]'} ${x.title}${x.dueDate ? ` (${x.dueDate})` : ''}`)
    .join('\n');

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div className="sm:col-span-2">
              <Label htmlFor="td-title">{lang === 'ta' ? 'செய்ய வேண்டிய வேலை' : 'Task'}</Label>
              <Input
                id="td-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addTodo()}
                placeholder={lang === 'ta' ? 'புதிய வேலையை உள்ளிடவும்...' : 'Enter a task...'}
              />
            </div>
            <div>
              <Label htmlFor="td-prio">{lang === 'ta' ? 'முன்னுரிமை' : 'Priority'}</Label>
              <Select
                id="td-prio"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TodoItem['priority'])}
              >
                <option value="high">{lang === 'ta' ? 'உயர் (High)' : 'High'}</option>
                <option value="medium">{lang === 'ta' ? 'நடுத்தர (Medium)' : 'Medium'}</option>
                <option value="low">{lang === 'ta' ? 'குறைந்த (Low)' : 'Low'}</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="td-date">{lang === 'ta' ? 'இறுதி தேதி' : 'Due Date'}</Label>
              <Input id="td-date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={addTodo}>
              <Plus className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.add, lang)}</span>
            </Button>
            <Button type="button" variant="secondary" onClick={() => copyToClipboard(plainText)} disabled={todos.length === 0}>
              <Copy className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.copy, lang)}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setTodos((prev) => prev.filter((x) => !x.done))}
              disabled={!todos.some((x) => x.done)}
            >
              <RotateCcw className="h-4 w-4" />
              <span>{lang === 'ta' ? 'முடிந்தவற்றை நீக்கு' : 'Clear Completed'}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              {[
                { id: 'all', en: `All (${todos.length})`, ta: `அனைத்தும் (${todos.length})` },
                {
                  id: 'active',
                  en: `Active (${todos.filter((x) => !x.done).length})`,
                  ta: `மீதி (${todos.filter((x) => !x.done).length})`,
                },
                {
                  id: 'done',
                  en: `Done (${todos.filter((x) => x.done).length})`,
                  ta: `முடிந்தது (${todos.filter((x) => x.done).length})`,
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id as typeof filter)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    filter === tab.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {lang === 'ta' ? tab.ta : tab.en}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              {lang === 'ta' ? 'வேலைகள் எதுவும் இல்லை.' : 'No tasks in this view.'}
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                  <label className="flex items-center gap-3 min-w-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() =>
                        setTodos((prev) =>
                          prev.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x))
                        )
                      }
                      className="h-4 w-4 rounded border-slate-300 text-blue-600"
                    />
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-medium truncate ${
                          item.done
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        <span
                          className={
                            item.priority === 'high'
                              ? 'text-red-600 dark:text-red-400 font-medium'
                              : item.priority === 'medium'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-slate-500'
                          }
                        >
                          {item.priority.toUpperCase()}
                        </span>
                        {item.dueDate && <span> · {item.dueDate}</span>}
                      </div>
                    </div>
                  </label>
                  <button
                    type="button"
                    onClick={() => setTodos((prev) => prev.filter((x) => x.id !== item.id))}
                    className="p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
                    aria-label="Delete task"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
