import { useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, RotateCcw, Search, Star, X } from 'lucide-react';
import { CategoryId, ToolAudience, ToolSortOption } from '@/src/types';
import { useApp } from '@/src/context/AppContext';
import {
  CATEGORIES,
  getCategoryById,
  getToolAudience,
  getToolsByAudience,
  resolveCategoryId,
  TOOLS,
} from '@/src/data/toolsCatalog';
import { t, UI_TEXT } from '@/src/data/translations';
import { searchTools, sortTools } from '@/src/lib/search';
import { ToolCard } from '@/src/components/ToolCard';
import { DynamicIcon } from '@/src/components/IconResolver';
import { TopicCartoonGuideCard } from '@/src/components/TopicCartoonMascot';
import { Button } from '@/src/components/ui/button';
import { cn } from '@/src/lib/utils';

interface AllToolsPageProps {
  initialCategory?: CategoryId;
  initialAudience?: ToolAudience;
  onOpenTool: (toolId: string) => void;
}

export function AllToolsPage({
  initialCategory,
  initialAudience,
  onOpenTool,
}: AllToolsPageProps) {
  const { lang, favorites, recentTools, toolUsageCounts } = useApp();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all' | 'favorites'>(
    resolveCategoryId(initialCategory) || 'all'
  );
  const [selectedAudience, setSelectedAudience] = useState<ToolAudience | 'all'>(
    initialAudience || 'all'
  );
  const [sortBy, setSortBy] = useState<ToolSortOption>('featured');

  useEffect(() => {
    setSelectedCategory(resolveCategoryId(initialCategory) || 'all');
  }, [initialCategory]);

  useEffect(() => {
    setSelectedAudience(initialAudience || 'all');
  }, [initialAudience]);

  const audienceCounts = useMemo(
    () => ({
      women: getToolsByAudience('women').length,
      men: getToolsByAudience('men').length,
      general: getToolsByAudience('general').length,
    }),
    []
  );

  const categoryCounts = useMemo(() => {
    const counts = new Map<CategoryId, number>();
    for (const cat of CATEGORIES) {
      counts.set(cat.id, 0);
    }
    for (const tool of TOOLS) {
      if (selectedAudience === 'all' || getToolAudience(tool) === selectedAudience) {
        counts.set(tool.category, (counts.get(tool.category) || 0) + 1);
      }
    }
    return counts;
  }, [selectedAudience]);

  const totalRealUses = useMemo(
    () => Object.values(toolUsageCounts).reduce((sum, count) => sum + count, 0),
    [toolUsageCounts]
  );

  const activeCategoryMeta = useMemo(() => {
    if (selectedCategory === 'all' || selectedCategory === 'favorites') return undefined;
    return getCategoryById(selectedCategory);
  }, [selectedCategory]);

  const filteredTools = useMemo(() => {
    const matched = searchTools(query);
    let scoped = matched;

    if (selectedAudience !== 'all') {
      scoped = scoped.filter((tool) => getToolAudience(tool) === selectedAudience);
    }

    if (selectedCategory === 'favorites') {
      scoped = scoped.filter((tool) => favorites.includes(tool.id));
    } else if (selectedCategory !== 'all') {
      scoped = scoped.filter((tool) => tool.category === selectedCategory);
    }

    return sortTools(scoped, sortBy, {
      lang,
      usageCounts: toolUsageCounts,
      recentTools,
    });
  }, [query, selectedCategory, selectedAudience, favorites, sortBy, lang, toolUsageCounts, recentTools]);

  const hasActiveFilter =
    query.trim().length > 0 ||
    selectedCategory !== 'all' ||
    selectedAudience !== 'all' ||
    sortBy !== 'featured';

  const resetAllFilters = () => {
    setQuery('');
    setSelectedCategory('all');
    setSelectedAudience('all');
    setSortBy('featured');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10 overflow-x-hidden">
      <div className="mb-6">
        {activeCategoryMeta ? (
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400">
                <DynamicIcon name={activeCategoryMeta.iconName} className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {t(activeCategoryMeta.name, lang)}
                </h1>
                <p className="mt-1 text-sm sm:text-base text-slate-600 dark:text-slate-400">
                  {t(activeCategoryMeta.description, lang)}
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSelectedCategory('all')}
            >
              <span>
                {lang === 'ta'
                  ? `அனைத்து ${TOOLS.length} கருவிகள்`
                  : `View All ${TOOLS.length} Tools`}
              </span>
            </Button>
          </div>
        ) : selectedAudience === 'women' ? (
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/70 dark:text-rose-300">
                <DynamicIcon name="CalendarHeart" className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {t(UI_TEXT.sections.audienceWomen, lang)}
                </h1>
                <p className="mt-1 text-sm sm:text-base text-slate-600 dark:text-slate-400">
                  {lang === 'ta'
                    ? 'பெண்களுக்காகப் பிரத்யேகமாக வடிவமைக்கப்பட்ட தனிப்பட்ட உடல்நல & தினசரி கருவிகள்.'
                    : 'Dedicated women-specific wellness and cycle tools stored privately on your device.'}
                </p>
              </div>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => setSelectedAudience('all')}>
              <span>{t(UI_TEXT.sections.audienceAll, lang)}</span>
            </Button>
          </div>
        ) : selectedAudience === 'men' ? (
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-300">
                <DynamicIcon name="User" className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {t(UI_TEXT.sections.audienceMen, lang)}
                </h1>
                <p className="mt-1 text-sm sm:text-base text-slate-600 dark:text-slate-400">
                  {t(UI_TEXT.sections.audienceMenEmptyDesc, lang)}
                </p>
              </div>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => setSelectedAudience('all')}>
              <span>{t(UI_TEXT.sections.audienceAll, lang)}</span>
            </Button>
          </div>
        ) : (
          <>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {selectedCategory === 'favorites'
                ? t(UI_TEXT.sections.favoriteTools, lang)
                : selectedAudience === 'general'
                ? t(UI_TEXT.sections.audienceGeneral, lang)
                : t(UI_TEXT.nav.allTools, lang)}
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              {lang === 'ta'
                ? `${CATEGORIES.length} வகைகளில் உள்ள ${TOOLS.length} இலவச கருவிகள் · பெயர், தேவை, பாலினம் அல்லது வகை மூலம் கண்டறியுங்கள்.`
                : `${TOOLS.length} free tools organized across ${CATEGORIES.length} categories — filter by category, gender audience, or search by goal.`}
            </p>
          </>
        )}

        {/* Smart Search + Sort Toolbar */}
        <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 min-w-0">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(UI_TEXT.hero.searchPlaceholder, lang)}
              aria-label={t(UI_TEXT.hero.searchPlaceholder, lang)}
              className="liquid-glass-panel h-11 w-full rounded-xl border border-slate-300/80 bg-white/80 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-slate-100"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t(UI_TEXT.sections.clearSearch, lang)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="relative shrink-0 sm:w-60">
            <ArrowUpDown
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ToolSortOption)}
              aria-label={t(UI_TEXT.sections.sortLabel, lang)}
              className="liquid-glass-panel h-11 w-full appearance-none rounded-xl border border-slate-300/80 bg-white/80 pl-10 pr-8 text-sm font-medium text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 cursor-pointer dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-slate-100"
            >
              <option value="featured">{t(UI_TEXT.sections.sortFeatured, lang)}</option>
              <option value="most-used">{t(UI_TEXT.sections.sortMostUsed, lang)}</option>
              <option value="recently-added">{t(UI_TEXT.sections.sortRecentlyAdded, lang)}</option>
              <option value="alpha-asc">{t(UI_TEXT.sections.sortAlphaAsc, lang)}</option>
              <option value="alpha-desc">{t(UI_TEXT.sections.sortAlphaDesc, lang)}</option>
            </select>
          </div>
        </div>

        {/* Gender / Audience Separation Filter Strip */}
        <div
          className="mt-4 flex flex-wrap items-center gap-2"
          role="group"
          aria-label={t(UI_TEXT.sections.audienceHeading, lang)}
        >
          <button
            type="button"
            onClick={() => setSelectedAudience('all')}
            aria-pressed={selectedAudience === 'all'}
            className={cn(
              'rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-all active:scale-95 whitespace-nowrap cursor-pointer',
              selectedAudience === 'all'
                ? 'bg-slate-900 text-white shadow-sm dark:bg-slate-100 dark:text-slate-900'
                : 'liquid-glass-panel border border-slate-200/80 bg-white/75 text-slate-700 hover:bg-white dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-slate-300 dark:hover:bg-slate-800/80'
            )}
          >
            {t(UI_TEXT.sections.audienceAll, lang)} ({TOOLS.length})
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedAudience('women');
              setSelectedCategory('all');
            }}
            aria-pressed={selectedAudience === 'women'}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-all active:scale-95 whitespace-nowrap cursor-pointer',
              selectedAudience === 'women'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'liquid-glass-panel border border-rose-200/80 bg-rose-50/60 text-rose-700 hover:bg-rose-50 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70'
            )}
          >
            <DynamicIcon name="CalendarHeart" className="h-3.5 w-3.5 shrink-0" />
            <span>
              {t(UI_TEXT.sections.audienceWomen, lang)} ({audienceCounts.women})
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedAudience('men');
              setSelectedCategory('all');
            }}
            aria-pressed={selectedAudience === 'men'}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-all active:scale-95 whitespace-nowrap cursor-pointer',
              selectedAudience === 'men'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'liquid-glass-panel border border-blue-200/80 bg-blue-50/55 text-blue-700 hover:bg-blue-50 dark:border-blue-900/70 dark:bg-blue-950/40 dark:text-blue-300 dark:hover:bg-blue-950/70'
            )}
          >
            <DynamicIcon name="User" className="h-3.5 w-3.5 shrink-0" />
            <span>
              {t(UI_TEXT.sections.audienceMen, lang)} ({audienceCounts.men})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedAudience('general')}
            aria-pressed={selectedAudience === 'general'}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-all active:scale-95 whitespace-nowrap cursor-pointer',
              selectedAudience === 'general'
                ? 'bg-slate-800 text-white shadow-sm dark:bg-slate-200 dark:text-slate-900'
                : 'liquid-glass-panel border border-slate-200/80 bg-white/75 text-slate-700 hover:bg-white dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-slate-300 dark:hover:bg-slate-800/80'
            )}
          >
            <DynamicIcon name="Users" className="h-3.5 w-3.5 shrink-0" />
            <span>
              {t(UI_TEXT.sections.audienceGeneral, lang)} ({audienceCounts.general})
            </span>
          </button>
        </div>

        {/* Category & Favourites Filter Strip (scrollable single-handed strip on mobile, wrapped on tablet+) */}
        <div
          className="mt-3 flex items-center gap-2 overflow-x-auto pb-1.5 sm:overflow-visible sm:flex-wrap"
          role="tablist"
          aria-label={t(UI_TEXT.sections.browseCategories, lang)}
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={cn(
              'rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]',
              selectedCategory === 'all'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'liquid-glass-panel border border-slate-200/80 bg-white/75 text-slate-700 hover:bg-white dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-slate-300 dark:hover:bg-slate-800/80'
            )}
          >
            {lang === 'ta' ? `அனைத்தும்` : `All Categories`}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'favorites'}
            onClick={() => setSelectedCategory('favorites')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]',
              selectedCategory === 'favorites'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'liquid-glass-panel border border-slate-200/80 bg-white/75 text-slate-700 hover:bg-white dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-slate-300 dark:hover:bg-slate-800/80'
            )}
          >
            <Star className="h-3.5 w-3.5" />
            <span>
              {lang === 'ta' ? `விருப்பம் (${favorites.length})` : `Favourites (${favorites.length})`}
            </span>
          </button>

          {CATEGORIES.map((cat) => {
            const count = categoryCounts.get(cat.id) || 0;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]',
                  selectedCategory === cat.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'liquid-glass-panel border border-slate-200/80 bg-white/75 text-slate-700 hover:bg-white dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-slate-300 dark:hover:bg-slate-800/80'
                )}
              >
                <DynamicIcon name={cat.iconName} className="h-3.5 w-3.5 shrink-0" />
                <span>{t(cat.name, lang)}</span>
                <span
                  className={cn(
                    'tabular-nums text-[11px]',
                    selectedCategory === cat.id
                      ? 'text-blue-100'
                      : 'text-slate-400 dark:text-slate-500'
                  )}
                >
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Live Count & Context Row */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-medium text-slate-700 dark:text-slate-300 tabular-nums">
              {lang === 'ta'
                ? `${filteredTools.length} கருவிகள் காட்டப்படுகின்றன`
                : `Showing ${filteredTools.length} ${filteredTools.length === 1 ? 'tool' : 'tools'}`}
            </span>
            {sortBy === 'most-used' && totalRealUses === 0 && (
              <span>
                {lang === 'ta'
                  ? '· நீங்கள் கருவிகளைப் பயன்படுத்தும்போது உண்மையான பயன்பாட்டு வரிசை இங்கே உருவாகும்.'
                  : '· Open tools to build your personal usage ranking here.'}
              </span>
            )}
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-1 font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t(UI_TEXT.sections.clearFilters, lang)}</span>
            </button>
          )}
        </div>
      </div>

      {/* Active Topic Cartoon Guide */}
      {selectedCategory !== 'all' && selectedCategory !== 'favorites' && (
        <div className="mb-6">
          <TopicCartoonGuideCard categoryId={selectedCategory} />
        </div>
      )}

      {/* Results Grid or Dedicated Men/Empty State */}
      {filteredTools.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} onSelect={onOpenTool} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400">
            <DynamicIcon
              name={selectedAudience === 'men' ? 'User' : 'Wrench'}
              className="h-6 w-6"
            />
          </div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {selectedAudience === 'men' && !query
              ? t(UI_TEXT.sections.audienceMenEmptyTitle, lang)
              : selectedCategory === 'favorites' && !query
              ? lang === 'ta'
                ? 'விருப்பப் பட்டியலில் கருவிகள் இல்லை'
                : 'No favourite tools saved yet'
              : t(UI_TEXT.sections.noResultsTitle, lang)}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            {selectedAudience === 'men' && !query
              ? t(UI_TEXT.sections.audienceMenEmptyDesc, lang)
              : selectedCategory === 'favorites' && !query
              ? lang === 'ta'
                ? 'எந்தவொரு கருவியின் நட்சத்திரக் குறியையும் அழுத்தி இங்கே சேர்க்கலாம்.'
                : 'Tap the star icon on any tool card to bookmark your everyday favourites here.'
              : t(UI_TEXT.sections.noResultsDesc, lang)}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {selectedAudience === 'men' && !query && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSelectedAudience('women');
                  setSelectedCategory('all');
                }}
              >
                {t(UI_TEXT.sections.audienceWomen, lang)} ({audienceCounts.women})
              </Button>
            )}
            <Button type="button" variant="outline" onClick={resetAllFilters}>
              {t(UI_TEXT.sections.clearFilters, lang)}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
