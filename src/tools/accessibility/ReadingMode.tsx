import { useState } from 'react';
import { BookOpenText, Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Label } from '@/src/components/ui/select';
import { Textarea } from '@/src/components/ui/textarea';

export default function ReadingMode() {
  const { lang, copyToClipboard } = useApp();
  const [text, setText] = useState(
    lang === 'ta'
      ? 'அமைதியான வாசிப்பு முறை கவனச்சிதறல் இல்லாமல் நீண்ட கட்டுரைகள், பாடப் புத்தகங்கள் மற்றும் கதைகளைப் படிக்க உதவுகிறது. உங்கள் கண்களுக்கு ஏற்ற நிறம் மற்றும் எழுத்து அளவைத் தேர்ந்தெடுக்கலாம்.'
      : 'Clean Reading Mode removes visual clutter so you can focus comfortably on long study notes, articles, or stories. Adjust the paper tone, font size, and line spacing below.'
  );
  const [paper, setPaper] = useState<'light' | 'sepia' | 'dark'>('sepia');
  const [fontSize, setFontSize] = useState(18);
  const [lineHeight, setLineHeight] = useState(1.75);
  const [readerOpen, setReaderOpen] = useState(false);

  const paperClasses = {
    light: 'bg-white text-slate-900 border-slate-200',
    sepia: 'bg-[#F8F3E8] text-[#2F261D] border-[#E6DCC8]',
    dark: 'bg-slate-950 text-slate-100 border-slate-800',
  }[paper];

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-4">
          {!readerOpen && (
            <Textarea
              rows={6}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={lang === 'ta' ? 'படிக்க வேண்டிய உரையை இங்கே ஒட்டவும்...' : 'Paste article or study notes here...'}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <div className="flex gap-2">
              {(['light', 'sepia', 'dark'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPaper(p)}
                  className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold capitalize cursor-pointer border ${
                    paper === p ? 'border-blue-600 ring-2 ring-blue-600/20' : 'border-slate-200 dark:border-slate-700'
                  } ${
                    p === 'light'
                      ? 'bg-white text-slate-900'
                      : p === 'sepia'
                      ? 'bg-[#F8F3E8] text-[#2F261D]'
                      : 'bg-slate-900 text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <div>
              <Label>
                {lang === 'ta' ? 'எழுத்து அளவு' : 'Font Size'}: {fontSize}px
              </Label>
              <input
                type="range"
                min="14"
                max="28"
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>
            <div>
              <Label>
                {lang === 'ta' ? 'வரி இடைவெளி' : 'Line Height'}: {lineHeight.toFixed(2)}
              </Label>
              <input
                type="range"
                min="1.3"
                max="2.2"
                step="0.05"
                value={lineHeight}
                onChange={(e) => setLineHeight(parseFloat(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => setReaderOpen((v) => !v)} disabled={!text.trim()}>
              <BookOpenText className="h-4 w-4" />
              <span>
                {readerOpen
                  ? lang === 'ta'
                    ? 'உரையைத் திருத்து'
                    : 'Edit Text'
                  : lang === 'ta'
                  ? 'வாசிப்புத் திரையைத் திற'
                  : 'Open Clean Reader'}
              </span>
            </Button>
            <Button type="button" variant="outline" onClick={() => copyToClipboard(text)} disabled={!text}>
              <Copy className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.copy, lang)}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setText('');
                setReaderOpen(false);
              }}
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.reset, lang)}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {text.trim() && (
        <div
          className={`mx-auto max-w-3xl rounded-2xl border p-6 sm:p-10 transition-colors ${paperClasses}`}
          style={{ fontSize: `${fontSize}px`, lineHeight }}
        >
          {text.split(/\n+/).map((para, idx) => (
            <p key={idx} className="mb-4 last:mb-0">
              {para}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
