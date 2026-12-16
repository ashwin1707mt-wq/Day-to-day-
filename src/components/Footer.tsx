import { Layers } from 'lucide-react';
import { AppPage } from '@/src/types';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';

interface FooterProps {
  onNavigate: (page: AppPage) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { lang } = useApp();

  const links: { label: { en: string; ta: string }; page: AppPage }[] = [
    { label: UI_TEXT.nav.home, page: { view: 'home' } },
    { label: UI_TEXT.nav.allTools, page: { view: 'all-tools' } },
    { label: { en: 'About Us', ta: 'எங்களைப் பற்றி' }, page: { view: 'about' } },
    { label: UI_TEXT.nav.privacy, page: { view: 'privacy' } },
    { label: UI_TEXT.nav.contact, page: { view: 'contact' } },
  ];

  return (
    <footer className="mt-16 border-t border-slate-200/75 bg-white/70 dark:border-white/10 dark:bg-slate-950/65">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5 text-base font-bold text-slate-900 dark:text-slate-100">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 text-white">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span>EverydayHub</span>
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {t(UI_TEXT.brand.footerTagline, lang)}
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-x-6 gap-y-2" aria-label="Footer navigation">
            {links.map((item) => (
              <button
                key={item.page.view}
                type="button"
                onClick={() => onNavigate(item.page)}
                className="text-sm font-medium text-slate-600 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors cursor-pointer whitespace-nowrap"
              >
                {t(item.label, lang)}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <p>{t(UI_TEXT.brand.madeForIndia, lang)}</p>
          <p>
            {lang === 'ta'
              ? 'அனைத்து கருவிகளும் 100% இலவசம் · உங்கள் உலாவியிலேயே செயல்படுகிறது.'
              : '100% Free Forever · No Login Required · Processed Locally'}
          </p>
        </div>
      </div>
    </footer>
  );
}
