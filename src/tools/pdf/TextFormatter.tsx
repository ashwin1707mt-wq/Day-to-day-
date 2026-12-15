import { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Textarea } from '@/src/components/ui/textarea';

export default function TextFormatter() {
  const { lang, copyToClipboard } = useApp();
  const [text, setText] = useState('');
  const [findVal, setFindVal] = useState('');
  const [replaceVal, setReplaceVal] = useState('');

  const trimLines = () =>
    setText(
      text
        .split('\n')
        .map((l) => l.trim().replace(/\s+/g, ' '))
        .join('\n')
    );

  const removeEmptyLines = () =>
    setText(
      text
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .join('\n')
    );

  const removeDuplicates = () =>
    setText(Array.from(new Set(text.split('\n'))).join('\n'));

  const sortAZ = () =>
    setText(
      text
        .split('\n')
        .sort((a, b) => a.localeCompare(b))
        .join('\n')
    );

  const addLineNumbers = () =>
    setText(
      text
        .split('\n')
        .map((l, i) => `${i + 1}. ${l}`)
        .join('\n')
    );

  const findAndReplace = () => {
    if (!findVal) return;
    setText(text.split(findVal).join(replaceVal));
  };

  return (
    <Card>
      <CardContent className="p-5 sm:p-6 space-y-4">
        <Textarea
          rows={8}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={lang === 'ta' ? 'வடிவமைக்க வேண்டிய உரையை இங்கே ஒட்டவும்...' : 'Paste text lines to clean, sort, or format...'}
        />

        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="secondary" onClick={trimLines} disabled={!text}>
            {lang === 'ta' ? 'கூடுதல் இடைவெளி நீக்கு' : 'Trim Extra Spaces'}
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={removeEmptyLines} disabled={!text}>
            {lang === 'ta' ? 'காலி வரிகள் நீக்கு' : 'Remove Blank Lines'}
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={removeDuplicates} disabled={!text}>
            {lang === 'ta' ? 'நகல் வரிகள் நீக்கு' : 'Remove Duplicates'}
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={sortAZ} disabled={!text}>
            {lang === 'ta' ? 'வரிசைப்படுத்து (A-Z)' : 'Sort A–Z'}
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={addLineNumbers} disabled={!text}>
            {lang === 'ta' ? 'வரி எண் சேர்' : 'Add Line Numbers'}
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Input
            value={findVal}
            onChange={(e) => setFindVal(e.target.value)}
            placeholder={lang === 'ta' ? 'தேட வேண்டிய சொல்' : 'Find text'}
          />
          <Input
            value={replaceVal}
            onChange={(e) => setReplaceVal(e.target.value)}
            placeholder={lang === 'ta' ? 'மாற்ற வேண்டிய சொல்' : 'Replace with'}
          />
          <Button type="button" variant="secondary" onClick={findAndReplace} disabled={!text || !findVal}>
            {lang === 'ta' ? 'அனைத்தையும் மாற்று' : 'Replace All'}
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => copyToClipboard(text)} disabled={!text}>
            <Copy className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.copy, lang)}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setText('');
              setFindVal('');
              setReplaceVal('');
            }}
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t(UI_TEXT.actions.reset, lang)}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
