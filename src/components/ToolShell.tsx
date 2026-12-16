import React, { useRef } from 'react';
import { ArrowLeft, ChevronRight, Lock, Star, Volume2 } from 'lucide-react';
import { ToolMeta } from '@/src/types';
import { useApp } from '@/src/context/AppContext';
import { getCategoryById } from '@/src/data/toolsCatalog';
import { t, UI_TEXT } from '@/src/data/translations';
import { DynamicIcon } from '@/src/components/IconResolver';
import {
  TOPIC_CARTOON_GUIDES,
  TopicCartoonMascot,
  speakTopicGuide,
} from '@/src/components/TopicCartoonMascot';
import { useLiquidSurface } from '@/src/components/LiquidGlassProvider';
import { Button } from '@/src/components/ui/button';
import { cn } from '@/src/lib/utils';

interface ToolShellProps {
  tool: ToolMeta;
  onBack: () => void;
  onSelectCategory: (categoryId: ToolMeta['category']) => void;
  children: React.ReactNode;
}

export function ToolShell({ tool, onBack, onSelectCategory, children }: ToolShellProps) {
  const { lang, isFavorite, toggleFavorite, showToast } = useApp();
  const category = getCategoryById(tool.category);
  const fav = isFavorite(tool.id);
  const guide = TOPIC_CARTOON_GUIDES[tool.category];
  const instructionText = t(tool.instructions, lang);
  const headerRef = useRef<HTMLDivElement>(null);

  useLiquidSurface(headerRef, {
    tier: 'card',
    radius: 14,
    accent: tool.id === 'period-tracker' ? 'rose' : 'neutral',
  });

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 sm:py-8">
      {/* Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t(UI_TEXT.nav.allTools, lang)}</span>
          </button>
          <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
          {category && (
            <>
              <button
                type="button"
                onClick={() => onSelectCategory(category.id)}
                className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer truncate"
              >
                {t(category.name, lang)}
              </button>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
            </>
          )}
          <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
            {t(tool.name, lang)}
          </span>
        </nav>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            toggleFavorite(tool.id);
            showToast(
              fav
                ? t(UI_TEXT.actions.favoriteRemove, lang)
                : t(UI_TEXT.actions.favoriteAdd, lang),
              'info'
            );
          }}
        >
          <Star className={cn('h-4 w-4', fav && 'fill-amber-500 text-amber-500')} />
          <span>{fav ? t(UI_TEXT.actions.favoriteRemove, lang) : t(UI_TEXT.actions.favoriteAdd, lang)}</span>
        </Button>
      </div>

      {/* Tool Header */}
      <div
        ref={headerRef}
        className="liquid-glass-card mb-6 rounded-xl border border-slate-200/90 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-sm">
              <DynamicIcon name={tool.iconName} className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {t(tool.name, lang)}
              </h1>
              <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
                {t(tool.description, lang)}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 shrink-0">
            <Lock className="h-3.5 w-3.5 shrink-0" />
            <span>{lang === 'ta' ? 'உலாவியில் பாதுகாப்பாக இயங்குகிறது' : 'Processed locally in browser'}</span>
          </span>
        </div>

        {/* Topic Cartoon Instructor Guide */}
        <div className="mt-5 flex items-start gap-3.5 rounded-lg border border-slate-200/60 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-slate-950/55">
          <TopicCartoonMascot categoryId={tool.category} size="sm" />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                {t(guide.characterName, lang)}
                <span className="text-slate-500 dark:text-slate-400 font-normal">
                  {' '}
                  · {t(guide.styleLabel, lang)} · {t(UI_TEXT.sections.howToUse, lang)}
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  const ok = speakTopicGuide(instructionText, lang);
                  if (!ok) {
                    showToast(
                      lang === 'ta'
                        ? 'உங்கள் உலாவியில் குரல் வாசிப்பு ஆதரிக்கப்படவில்லை.'
                        : 'Voice playback is not supported in this browser.',
                      'error'
                    );
                  }
                }}
                className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium text-blue-600 hover:bg-blue-100/70 dark:text-blue-400 dark:hover:bg-blue-950/60 cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>{lang === 'ta' ? 'கேள்' : 'Listen'}</span>
              </button>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {instructionText}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Tool Content */}
      <div>{children}</div>
    </div>
  );
}
