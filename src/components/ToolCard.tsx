import React, { useRef } from 'react';
import { ArrowUpRight, Star } from 'lucide-react';
import { ToolMeta } from '@/src/types';
import { useApp } from '@/src/context/AppContext';
import { getCategoryById, getToolAudience } from '@/src/data/toolsCatalog';
import { t, UI_TEXT } from '@/src/data/translations';
import { DynamicIcon } from '@/src/components/IconResolver';
import { useLiquidSurface } from '@/src/components/LiquidGlassProvider';
import { cn } from '@/src/lib/utils';

interface ToolCardProps {
  tool: ToolMeta;
  onSelect: (toolId: string) => void;
}

export function ToolCard({ tool, onSelect }: ToolCardProps) {
  const { lang, isFavorite, toggleFavorite, showToast, getToolUsageCount } = useApp();
  const category = getCategoryById(tool.category);
  const audience = getToolAudience(tool);
  const fav = isFavorite(tool.id);
  const usageCount = getToolUsageCount(tool.id);
  const cardRef = useRef<HTMLDivElement>(null);

  useLiquidSurface(cardRef, {
    tier: 'card',
    radius: 14,
    accent: tool.id === 'period-tracker' || tool.category === 'health' ? 'rose' : 'neutral',
  });

  const handleFavClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(tool.id);
    showToast(
      fav
        ? t(UI_TEXT.actions.favoriteRemove, lang)
        : t(UI_TEXT.actions.favoriteAdd, lang),
      'info'
    );
  };

  return (
    <div
      ref={cardRef}
      role="button"
      tabIndex={0}
      onClick={() => onSelect(tool.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(tool.id);
        }
      }}
      className={cn(
        'liquid-glass-card group relative flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 text-left transition-all duration-150 hover:border-blue-300/80 hover:-translate-y-0.5 active:scale-[0.988] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-600/60'
      )}
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50/90 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white dark:bg-blue-950/60 dark:text-blue-400 dark:group-hover:bg-blue-600 dark:group-hover:text-white">
            <DynamicIcon name={tool.iconName} className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={handleFavClick}
            aria-label={fav ? t(UI_TEXT.actions.favoriteRemove, lang) : t(UI_TEXT.actions.favoriteAdd, lang)}
            className={cn(
              'p-2 -mr-1.5 -mt-1.5 rounded-lg transition-colors cursor-pointer',
              fav
                ? 'text-amber-500 hover:bg-amber-50/80 dark:hover:bg-amber-950/40'
                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100/80 dark:text-slate-500 dark:hover:text-slate-300 dark:hover:bg-slate-800/70'
            )}
          >
            <Star className={cn('h-4 w-4', fav && 'fill-current')} />
          </button>
        </div>

        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 truncate">
          {category ? t(category.name, lang) : ''}
          {audience === 'women' && (
            <span className="text-rose-600 dark:text-rose-400">
              {` · ${t(UI_TEXT.sections.audienceWomenBadge, lang)}`}
            </span>
          )}
          {audience === 'men' && (
            <span className="text-blue-600 dark:text-blue-400">
              {` · ${t(UI_TEXT.sections.audienceMenBadge, lang)}`}
            </span>
          )}
          {usageCount > 0 && (
            <span className="text-slate-400 dark:text-slate-500 tabular-nums">
              {lang === 'ta' ? ` · ${usageCount}×` : ` · Used ${usageCount}×`}
            </span>
          )}
        </p>

        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug mb-1.5 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {t(tool.name, lang)}
        </h3>

        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {t(tool.description, lang)}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700/50 flex items-center justify-between text-xs font-medium text-blue-600 dark:text-blue-400">
        <span>{t(UI_TEXT.actions.openTool, lang)}</span>
        <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </div>
    </div>
  );
}
