import { useEffect, useState } from 'react';
import { Download, ExternalLink, FileCheck2, X } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import {
  DOWNLOAD_READY_EVENT,
  DownloadReadyDetail,
  formatBytes,
} from '@/src/lib/utils';

export function DownloadTray() {
  const { lang } = useApp();
  const [items, setItems] = useState<DownloadReadyDetail[]>([]);

  useEffect(() => {
    const onReady = (event: Event) => {
      const custom = event as CustomEvent<DownloadReadyDetail>;
      if (!custom.detail) return;
      setItems((prev) => [custom.detail, ...prev].slice(0, 3));
    };

    window.addEventListener(DOWNLOAD_READY_EVENT, onReady);
    return () => window.removeEventListener(DOWNLOAD_READY_EVENT, onReady);
  }, []);

  if (items.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 left-4 z-40 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] sm:w-96 pointer-events-none"
      role="region"
      aria-label={lang === 'ta' ? 'பதிவிறக்கப் பட்டியல்' : 'Ready downloads'}
    >
      {items.map((item) => {
        const href = item.dataUrl || item.blobUrl;
        return (
          <div
            key={item.id}
            className="pointer-events-auto liquid-glass-panel rounded-xl border border-slate-200/90 bg-white/90 p-3.5 shadow-xl dark:border-slate-700/80 dark:bg-slate-900/90"
          >
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-start gap-2.5 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                  <FileCheck2 className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {item.filename}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {formatBytes(item.size)} ·{' '}
                    {lang === 'ta'
                      ? 'சேமிக்க அல்லது திறக்க கீழே கிளிக் செய்யவும்'
                      : 'Click Save or Open to access file'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                aria-label={lang === 'ta' ? 'மூடு' : 'Dismiss'}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <a
                href={href}
                download={item.filename}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{lang === 'ta' ? 'கோப்பை சேமி' : 'Save File'}</span>
              </a>
              <a
                href={item.blobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>{lang === 'ta' ? 'திற / பார்' : 'Open File'}</span>
              </a>
            </div>
          </div>
        );
      })}
    </div>
  );
}
