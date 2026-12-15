import { useMemo, useState } from 'react';
import { Copy, RotateCcw, Search } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { FileDropZone } from '@/src/components/FileDropZone';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';

export default function TextFileViewer() {
  const { lang, copyToClipboard } = useApp();
  const [content, setContent] = useState('');
  const [fileName, setFileName] = useState('');
  const [search, setSearch] = useState('');
  const [wrap, setWrap] = useState(true);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const text = await f.text();
    setFileName(f.name);
    setContent(text);
  };

  const lines = useMemo(() => (content ? content.split(/\r?\n/) : []), [content]);

  const matchCount = useMemo(() => {
    if (!search.trim() || !content) return 0;
    const q = search.toLowerCase();
    return lines.filter((l) => l.toLowerCase().includes(q)).length;
  }, [lines, search, content]);

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-4">
          <FileDropZone
            accept=".txt,.md,.csv,.json,.log,.xml,.html,.css,.js,.ts"
            onFilesSelected={handleFiles}
            hint=".txt, .md, .csv, .json, .log, .xml"
          />

          {fileName && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {fileName} <span className="font-mono text-xs text-slate-500">({lines.length} lines)</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={lang === 'ta' ? 'கோப்பில் தேடு...' : 'Find in file...'}
                    className="h-9 pl-8 w-48"
                  />
                </div>
                {search && (
                  <span className="text-xs text-blue-600 dark:text-blue-400 font-mono">
                    {matchCount} {lang === 'ta' ? 'வரிகள்' : 'lines'}
                  </span>
                )}
                <Button type="button" size="sm" variant="secondary" onClick={() => setWrap((w) => !w)}>
                  {wrap ? 'Wrap: ON' : 'Wrap: OFF'}
                </Button>
                <Button type="button" size="sm" onClick={() => copyToClipboard(content)}>
                  <Copy className="h-3.5 w-3.5" />
                  <span>{t(UI_TEXT.actions.copy, lang)}</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setContent('');
                    setFileName('');
                    setSearch('');
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t(UI_TEXT.actions.reset, lang)}</span>
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {content && (
        <Card>
          <CardContent className="p-4 sm:p-5 overflow-x-auto max-h-[520px] overflow-y-auto">
            <div className="font-mono text-xs sm:text-sm space-y-0.5">
              {lines.map((line, idx) => {
                const isMatch = search.trim() && line.toLowerCase().includes(search.toLowerCase());
                return (
                  <div
                    key={idx}
                    className={`flex gap-4 px-2 py-0.5 rounded ${
                      isMatch ? 'bg-amber-100/80 dark:bg-amber-900/40' : ''
                    }`}
                  >
                    <span className="w-10 shrink-0 select-none text-right text-slate-400 tabular-nums">
                      {idx + 1}
                    </span>
                    <span className={wrap ? 'whitespace-pre-wrap break-all' : 'whitespace-pre'}>
                      {line || ' '}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
