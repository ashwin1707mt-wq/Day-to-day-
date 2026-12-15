import { useState } from 'react';
import { Copy, RotateCcw, Shuffle } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Label } from '@/src/components/ui/select';
import { Textarea } from '@/src/components/ui/textarea';

export default function DecisionPicker() {
  const { lang, copyToClipboard } = useApp();
  const [optionsText, setOptionsText] = useState(
    lang === 'ta'
      ? 'இட்லி & சாம்பார்\nதோசை & சட்னி\nபொங்கல் & வடை\nபூரி மசாலா'
      : 'Idli & Sambar\nMasala Dosa\nVen Pongal\nChapati & Kurma'
  );
  const [picked, setPicked] = useState('');
  const [isSpinning, setIsSpinning] = useState(false);

  const items = optionsText
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  const pickOne = () => {
    if (items.length < 2) return;
    setIsSpinning(true);
    let ticks = 0;
    const interval = setInterval(() => {
      setPicked(items[Math.floor(Math.random() * items.length)]);
      ticks++;
      if (ticks >= 10) {
        clearInterval(interval);
        const winner = items[Math.floor(Math.random() * items.length)];
        setPicked(winner);
        setIsSpinning(false);
      }
    }, 65);
  };

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-5">
        <div>
          <Label htmlFor="dp-input">
            {lang === 'ta' ? 'உங்கள் விருப்பங்கள் (வரிக்கு ஒன்று)' : 'Your Options (one per line)'}
          </Label>
          <Textarea
            id="dp-input"
            rows={6}
            value={optionsText}
            onChange={(e) => setOptionsText(e.target.value)}
            placeholder={lang === 'ta' ? 'விருப்பங்களை வரிக்கு ஒன்றாக உள்ளிடவும்...' : 'Enter choices, one per line...'}
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                setOptionsText('Study Maths\nRevise Science\nPractice Tamil\nTake a 15-min Walk')
              }
              className="text-xs font-medium text-blue-600 hover:underline cursor-pointer dark:text-blue-400"
            >
              {lang === 'ta' ? 'படிப்பு மாதிரி' : 'Load Study Preset'}
            </button>
            <span className="text-slate-300">·</span>
            <button
              type="button"
              onClick={() =>
                setOptionsText('Ooty\nKodaikanal\nPondicherry\nMahabalipuram\nMunnar')
              }
              className="text-xs font-medium text-blue-600 hover:underline cursor-pointer dark:text-blue-400"
            >
              {lang === 'ta' ? 'சுற்றுலா மாதிரி' : 'Load Trip Preset'}
            </button>
          </div>
        </div>

        {items.length < 2 && (
          <p className="text-sm text-amber-600 dark:text-amber-400">
            {lang === 'ta' ? 'குறைந்தது 2 விருப்பங்களை உள்ளிடவும்.' : 'Please enter at least 2 options.'}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={pickOne} disabled={items.length < 2 || isSpinning}>
            <Shuffle className="h-4 w-4" />
            <span>{lang === 'ta' ? 'ஒன்றைத் தேர்ந்தெடு' : 'Pick One'}</span>
          </Button>
          <Button type="button" variant="outline" onClick={() => copyToClipboard(picked)} disabled={!picked}>
            <Copy className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.copy, lang)}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setOptionsText('');
              setPicked('');
            }}
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.reset, lang)}</span>
          </Button>
        </div>

        {picked && (
          <div className="rounded-xl border border-violet-200 bg-violet-50/70 p-6 text-center dark:border-violet-900 dark:bg-violet-950/40">
            <div className="text-xs font-medium text-violet-700 dark:text-violet-300">
              {lang === 'ta' ? 'தேர்ந்தெடுக்கப்பட்ட முடிவு' : 'Selected Choice'}
            </div>
            <div className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {picked}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
