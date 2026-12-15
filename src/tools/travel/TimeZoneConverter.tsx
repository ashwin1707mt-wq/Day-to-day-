import { useMemo, useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label, Select } from '@/src/components/ui/select';

const ZONES = [
  { id: 'Asia/Kolkata', label: 'India (IST - Chennai / Mumbai / Delhi)' },
  { id: 'Asia/Dubai', label: 'Dubai / UAE (GST)' },
  { id: 'Asia/Singapore', label: 'Singapore (SGT)' },
  { id: 'Europe/London', label: 'London (GMT / BST)' },
  { id: 'Europe/Berlin', label: 'Germany / France (CET)' },
  { id: 'America/New_York', label: 'New York (EST / EDT)' },
  { id: 'America/Los_Angeles', label: 'California (PST / PDT)' },
  { id: 'Asia/Tokyo', label: 'Tokyo (JST)' },
  { id: 'Australia/Sydney', label: 'Sydney (AEST)' },
  { id: 'UTC', label: 'UTC (Coordinated Universal Time)' },
];

export default function TimeZoneConverter() {
  const { lang, copyToClipboard } = useApp();
  const now = new Date();
  const defaultLocal = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);

  const [dateTime, setDateTime] = useState(defaultLocal);
  const [sourceZone, setSourceZone] = useState('Asia/Kolkata');

  const parsedDate = useMemo(() => {
    if (!dateTime) return null;
    // Interpret the picked wall-clock time as sourceZone by computing offset difference
    const [datePart, timePart] = dateTime.split('T');
    if (!datePart || !timePart) return null;
    const approxUtc = new Date(`${datePart}T${timePart}:00Z`);
    if (Number.isNaN(approxUtc.getTime())) return null;

    const tzDate = new Date(approxUtc.toLocaleString('en-US', { timeZone: sourceZone }));
    const utcDate = new Date(approxUtc.toLocaleString('en-US', { timeZone: 'UTC' }));
    const offsetMs = tzDate.getTime() - utcDate.getTime();
    return new Date(approxUtc.getTime() - offsetMs);
  }, [dateTime, sourceZone]);

  const rows = useMemo(() => {
    if (!parsedDate) return [];
    return ZONES.map((z) => {
      const formatted = new Intl.DateTimeFormat('en-IN', {
        timeZone: z.id,
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(parsedDate);
      return { ...z, formatted };
    });
  }, [parsedDate]);

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="tz-src">{lang === 'ta' ? 'மூல நேர மண்டலம்' : 'Source Time Zone'}</Label>
              <Select id="tz-src" value={sourceZone} onChange={(e) => setSourceZone(e.target.value)}>
                {ZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="tz-dt">{lang === 'ta' ? 'தேதி மற்றும் நேரம்' : 'Date & Time'}</Label>
              <Input
                id="tz-dt"
                type="datetime-local"
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={() => copyToClipboard(rows.map((r) => `${r.label}: ${r.formatted}`).join('\n'))}
              disabled={rows.length === 0}
            >
              <Copy className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.copy, lang)}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSourceZone('Asia/Kolkata');
                setDateTime(defaultLocal);
              }}
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.reset, lang)}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {rows.map((r) => (
          <Card key={r.id}>
            <CardContent className="p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {r.label}
                </div>
                <div className="text-xs font-mono text-slate-500">{r.id}</div>
              </div>
              <div className="text-sm font-mono font-bold text-blue-600 dark:text-blue-400 text-right tabular-nums">
                {r.formatted}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
