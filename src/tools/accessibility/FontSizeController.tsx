import { RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Label } from '@/src/components/ui/select';

export default function FontSizeController() {
  const { lang, fontScale, setFontScale, showToast } = useApp();

  const applyPreset = (val: number) => {
    setFontScale(val);
    showToast(
      lang === 'ta' ? `எழுத்து அளவு ${val}% ஆக மாற்றப்பட்டது` : `Site font size set to ${val}%`,
      'info'
    );
  };

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <Label className="mb-0">
              {lang === 'ta' ? 'தளத்தின் எழுத்து அளவு' : 'Global EverydayHub Font Scale'}
            </Label>
            <span className="font-mono text-lg font-bold text-blue-600 dark:text-blue-400 tabular-nums">
              {fontScale}%
            </span>
          </div>
          <input
            type="range"
            min="85"
            max="130"
            step="5"
            value={fontScale}
            onChange={(e) => setFontScale(Number(e.target.value))}
            aria-label="Global font scale percentage"
            className="w-full accent-blue-600"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              { val: 90, en: 'Compact (90%)', ta: 'சிறியது (90%)' },
              { val: 100, en: 'Default (100%)', ta: 'இயல்பு (100%)' },
              { val: 115, en: 'Large (115%)', ta: 'பெரியது (115%)' },
              { val: 125, en: 'Extra Large (125%)', ta: 'மிகப் பெரியது (125%)' },
            ].map((p) => (
              <Button
                key={p.val}
                type="button"
                variant={fontScale === p.val ? 'default' : 'secondary'}
                size="sm"
                onClick={() => applyPreset(p.val)}
              >
                {lang === 'ta' ? p.ta : p.en}
              </Button>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => applyPreset(100)}>
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t(UI_TEXT.actions.reset, lang)}</span>
            </Button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-2 dark:border-slate-800 dark:bg-slate-950">
          <div className="text-xs font-medium text-slate-500">
            {lang === 'ta' ? 'நேரடி மாதிரிப் பார்வை' : 'Live Readability Preview'}
          </div>
          <p className="text-base text-slate-900 dark:text-slate-100 leading-relaxed">
            EverydayHub makes daily calculations, PDF tasks, and reading easy on both phones and desktops.
          </p>
          <p className="text-base text-slate-800 dark:text-slate-200 leading-relaxed">
            கணினி மற்றும் மொபைலில் எளிதாகப் படிக்க எழுத்து அளவை உங்கள் வசதிக்கேற்ப மாற்றிக் கொள்ளலாம்.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
