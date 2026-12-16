import { useRef } from 'react';
import { ArrowRight, Volume2 } from 'lucide-react';
import { AppPage, CategoryMeta, Language } from '@/src/types';
import { useApp } from '@/src/context/AppContext';
import { CATEGORIES, TOOLS } from '@/src/data/toolsCatalog';
import { t, UI_TEXT } from '@/src/data/translations';
import {
  TOPIC_CARTOON_GUIDES,
  TopicCartoonMascot,
  speakTopicGuide,
} from '@/src/components/TopicCartoonMascot';
import { useLiquidSurface } from '@/src/components/LiquidGlassProvider';

interface CategoriesPageProps {
  onNavigate: (page: AppPage) => void;
  onOpenTool: (toolId: string) => void;
}

function CategoryOverviewCard({
  category,
  lang,
  onNavigate,
  onOpenTool,
  onVoiceError,
}: {
  category: CategoryMeta;
  lang: Language;
  onNavigate: (page: AppPage) => void;
  onOpenTool: (toolId: string) => void;
  onVoiceError: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const catTools = TOOLS.filter((item) => item.category === category.id);
  const guide = TOPIC_CARTOON_GUIDES[category.id];
  const tipText = t(guide.tip, lang);

  useLiquidSurface(cardRef, {
    tier: 'card',
    radius: 14,
    accent: category.id === 'health' ? 'rose' : 'neutral',
  });

  return (
    <div
      ref={cardRef}
      className="liquid-glass-card rounded-xl border border-slate-200/90 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <TopicCartoonMascot categoryId={category.id} size="md" />
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {t(category.name, lang)}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {t(category.description, lang)}
            </p>
          </div>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
          {catTools.length} {t(UI_TEXT.sections.toolsCount, lang)}
        </span>
      </div>

      {/* Cartoon Guide Instruction */}
      <div className="mt-4 rounded-lg border border-slate-200/60 bg-slate-50/75 px-3.5 py-2.5 dark:border-white/10 dark:bg-slate-950/60">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
            {t(guide.characterName, lang)}
            <span className="text-slate-500 dark:text-slate-400 font-normal">
              {' '}
              · {t(guide.styleLabel, lang)}
            </span>
          </span>
          <button
            type="button"
            onClick={() => {
              const ok = speakTopicGuide(tipText, lang);
              if (!ok) onVoiceError();
            }}
            className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium text-blue-600 hover:bg-blue-100/70 dark:text-blue-400 dark:hover:bg-blue-950/60 cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>{lang === 'ta' ? 'கேள்' : 'Listen'}</span>
          </button>
        </div>
        <p className="mt-1 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
          {tipText}
        </p>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-200/60 dark:border-slate-700/50 flex flex-wrap gap-2">
        {catTools.map((tool) => (
          <button
            key={tool.id}
            type="button"
            onClick={() => onOpenTool(tool.id)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white/70 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-400 hover:bg-blue-50/90 hover:text-blue-700 active:scale-95 transition-all cursor-pointer dark:border-slate-700/70 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:border-blue-500 dark:hover:bg-blue-950/50 dark:hover:text-blue-300"
          >
            <span>{t(tool.name, lang)}</span>
          </button>
        ))}
      </div>

      <div className="mt-4">
        <button
          type="button"
          onClick={() => onNavigate({ view: 'all-tools', category: category.id })}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer"
        >
          <span>{t(UI_TEXT.sections.viewAll, lang)}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function CategoriesPage({ onNavigate, onOpenTool }: CategoriesPageProps) {
  const { lang, showToast } = useApp();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {t(UI_TEXT.sections.browseCategories, lang)}
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          {lang === 'ta'
            ? `${CATEGORIES.length} வகைகளில் உள்ள ${TOOLS.length} இலவச கருவிகளையும் எங்கள் வழிகாட்டிகளுடன் எளிதாகப் பாருங்கள்.`
            : `Explore all ${TOOLS.length} tools across ${CATEGORIES.length} organized categories with friendly guides for every topic.`}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {CATEGORIES.map((category) => (
          <CategoryOverviewCard
            key={category.id}
            category={category}
            lang={lang}
            onNavigate={onNavigate}
            onOpenTool={onOpenTool}
            onVoiceError={() =>
              showToast(
                lang === 'ta'
                  ? 'உங்கள் உலாவியில் குரல் வாசிப்பு ஆதரிக்கப்படவில்லை.'
                  : 'Voice playback is not supported in this browser.',
                'error'
              )
            }
          />
        ))}
      </div>
    </div>
  );
}
