import { useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Search, X } from 'lucide-react';
import { AppPage, CategoryMeta, ToolAudience } from '@/src/types';
import { useApp } from '@/src/context/AppContext';
import { CATEGORIES, getCategoryById, getToolById, getToolsByAudience, TOOLS } from '@/src/data/toolsCatalog';
import { t, UI_TEXT } from '@/src/data/translations';
import { searchTools, sortTools } from '@/src/lib/search';
import { ToolCard } from '@/src/components/ToolCard';
import { DynamicIcon } from '@/src/components/IconResolver';
import { useLiquidSurface } from '@/src/components/LiquidGlassProvider';
import { Button } from '@/src/components/ui/button';
import { QuickPlaceDistanceWidget } from '@/src/components/QuickPlaceDistanceWidget';
import { cn } from '@/src/lib/utils';

interface HomePageProps {
  onNavigate: (page: AppPage) => void;
  onOpenTool: (toolId: string) => void;
}

const ACCENT_ICON_STYLES: Record<CategoryMeta['accentColor'], string> = {
  blue: 'bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400',
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-950/70 dark:text-violet-400',
  indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400',
  sky: 'bg-sky-50 text-sky-600 dark:bg-sky-950/70 dark:text-sky-400',
  rose: 'bg-rose-50 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400',
  teal: 'bg-teal-50 text-teal-600 dark:bg-teal-950/70 dark:text-teal-400',
  cyan: 'bg-cyan-50 text-cyan-600 dark:bg-cyan-950/70 dark:text-cyan-400',
  orange: 'bg-orange-50 text-orange-600 dark:bg-orange-950/70 dark:text-orange-400',
};

function CategoryLiquidCard({
  category,
  count,
  lang,
  onSelect,
}: {
  category: CategoryMeta;
  count: number;
  lang: 'en' | 'ta';
  onSelect: () => void;
}) {
  const cardRef = useRef<HTMLButtonElement>(null);

  useLiquidSurface(cardRef, {
    tier: 'card',
    radius: 14,
    accent: category.id === 'health' ? 'rose' : 'neutral',
  });

  const countLabel =
    count === 1 ? t(UI_TEXT.sections.singleToolCount, lang) : t(UI_TEXT.sections.toolsCount, lang);

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={onSelect}
      className="liquid-glass-card group flex flex-col items-start rounded-xl border border-slate-200/90 bg-white p-5 text-left transition-all duration-150 hover:border-blue-300/80 hover:-translate-y-0.5 active:scale-[0.985] cursor-pointer dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-600/60"
    >
      <div className="flex w-full items-start justify-between gap-3 mb-3.5">
        <div
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105',
            ACCENT_ICON_STYLES[category.accentColor]
          )}
        >
          <DynamicIcon name={category.iconName} className="h-5 w-5" />
        </div>
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums pt-0.5">
          {count} {countLabel}
        </span>
      </div>

      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
        {t(category.name, lang)}
      </h3>

      <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
        {t(category.description, lang)}
      </p>

      <div className="mt-auto pt-3.5 flex w-full items-center justify-between text-xs font-medium text-blue-600 dark:text-blue-400">
        <span>{lang === 'ta' ? 'கருவிகளைப் பார்க்க' : 'Browse category'}</span>
        <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </div>
    </button>
  );
}

function AudienceLiquidCard({
  audience,
  title,
  description,
  iconName,
  count,
  lang,
  onSelect,
}: {
  audience: ToolAudience;
  title: string;
  description: string;
  iconName: string;
  count: number;
  lang: 'en' | 'ta';
  onSelect: () => void;
}) {
  const cardRef = useRef<HTMLButtonElement>(null);

  useLiquidSurface(cardRef, {
    tier: 'card',
    radius: 14,
    accent: audience === 'women' ? 'rose' : 'neutral',
  });

  const countLabel =
    count === 1 ? t(UI_TEXT.sections.singleToolCount, lang) : t(UI_TEXT.sections.toolsCount, lang);

  const iconBgClass =
    audience === 'women'
      ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/70 dark:text-rose-300'
      : audience === 'men'
      ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-300'
      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={onSelect}
      className="liquid-glass-card group flex flex-col items-start rounded-xl border border-slate-200/90 bg-white p-5 text-left transition-all duration-150 hover:border-blue-300/80 hover:-translate-y-0.5 active:scale-[0.985] cursor-pointer dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-600/60"
    >
      <div className="flex w-full items-start justify-between gap-3 mb-3.5">
        <div
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105',
            iconBgClass
          )}
        >
          <DynamicIcon name={iconName} className="h-5 w-5" />
        </div>
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums pt-0.5">
          {count} {countLabel}
        </span>
      </div>

      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
        {title}
      </h3>

      <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
        {description}
      </p>

      <div className="mt-auto pt-3.5 flex w-full items-center justify-between text-xs font-medium text-blue-600 dark:text-blue-400">
        <span>
          {count > 0
            ? lang === 'ta'
              ? 'கருவிகளைப் பார்க்க'
              : 'Open section'
            : lang === 'ta'
            ? 'பிரிவைப் பார்க்க'
            : 'View space (coming soon)'}
        </span>
        <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </div>
    </button>
  );
}

export function HomePage({ onNavigate, onOpenTool }: HomePageProps) {
  const { lang, recentTools, favorites, toolUsageCounts } = useApp();
  const [query, setQuery] = useState('');
  const distancePanelRef = useRef<HTMLElement>(null);

  useLiquidSurface(distancePanelRef, {
    tier: 'panel',
    radius: 16,
    accent: 'neutral',
  });

  const womenCount = useMemo(() => getToolsByAudience('women').length, []);
  const menCount = useMemo(() => getToolsByAudience('men').length, []);
  const generalCount = useMemo(() => getToolsByAudience('general').length, []);

  const allSearchResults = useMemo(() => {
    if (!query.trim()) return [];
    return searchTools(query);
  }, [query]);

  const searchPreview = useMemo(() => allSearchResults.slice(0, 9), [allSearchResults]);

  const recentlyAddedTools = useMemo(
    () =>
      sortTools(TOOLS, 'recently-added', {
        lang,
        usageCounts: toolUsageCounts,
        recentTools,
      }).slice(0, 4),
    [lang, toolUsageCounts, recentTools]
  );

  const popularTools = useMemo(() => TOOLS.filter((tool) => tool.popular).slice(0, 8), []);

  const mostUsedList = useMemo(() => {
    const usedIds = Object.keys(toolUsageCounts).filter((id) => toolUsageCounts[id] > 0);
    if (usedIds.length === 0) return [];
    return sortTools(
      TOOLS.filter((tool) => (toolUsageCounts[tool.id] || 0) > 0),
      'most-used',
      { lang, usageCounts: toolUsageCounts, recentTools }
    ).slice(0, 4);
  }, [lang, toolUsageCounts, recentTools]);

  const recentList = useMemo(
    () =>
      recentTools
        .map((id) => getToolById(id))
        .filter((x): x is NonNullable<typeof x> => Boolean(x))
        .slice(0, 4),
    [recentTools]
  );

  const favoriteList = useMemo(
    () =>
      favorites
        .map((id) => getToolById(id))
        .filter((x): x is NonNullable<typeof x> => Boolean(x))
        .slice(0, 4),
    [favorites]
  );

  return (
    <div className="overflow-x-hidden">
      {/* Hero & Smart Search Section */}
      <section className="border-b border-slate-200/60 bg-white/35 dark:border-white/10 dark:bg-slate-950/25">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs sm:text-sm font-semibold tracking-wide text-blue-600 dark:text-blue-400 mb-3">
              {t(UI_TEXT.brand.tagline, lang)}
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight [text-wrap:balance]">
              {t(UI_TEXT.hero.heading, lang)}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
              {t(UI_TEXT.hero.subtitle, lang)}
            </p>

            {/* Smart Problem-Aware Search Bar */}
            <div className="mt-7 relative max-w-2xl mx-auto">
              <div className="relative flex items-center">
                <Search
                  className="pointer-events-none absolute left-4 h-5 w-5 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t(UI_TEXT.hero.searchPlaceholder, lang)}
                  aria-label={t(UI_TEXT.hero.searchPlaceholder, lang)}
                  className="liquid-glass-panel h-13 w-full rounded-xl border border-slate-300/80 bg-white/80 pl-12 pr-12 text-sm sm:text-base text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700/80 dark:bg-slate-900/75 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label={t(UI_TEXT.sections.clearSearch, lang)}
                    className="absolute right-3 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Instant Search Results */}
              {query.trim() && (
                <div className="mt-3 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-lg dark:border-slate-800 dark:bg-slate-900">
                  {searchPreview.length > 0 ? (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {searchPreview.map((tool) => {
                          const cat = getCategoryById(tool.category);
                          return (
                            <button
                              key={tool.id}
                              type="button"
                              onClick={() => onOpenTool(tool.id)}
                              className="flex items-start gap-3 rounded-lg border border-slate-100 p-3 text-left hover:border-blue-300 hover:bg-blue-50/50 transition-colors cursor-pointer dark:border-slate-800 dark:hover:border-blue-700 dark:hover:bg-blue-950/30"
                            >
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                                <DynamicIcon name={tool.iconName} className="h-4 w-4" />
                              </span>
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                                  {t(tool.name, lang)}
                                </div>
                                {cat && (
                                  <div className="text-[11px] font-medium text-blue-600 dark:text-blue-400 truncate">
                                    {t(cat.name, lang)}
                                  </div>
                                )}
                                <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                                  {t(tool.description, lang)}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                      {allSearchResults.length > 9 && (
                        <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                          <button
                            type="button"
                            onClick={() => onNavigate({ view: 'all-tools' })}
                            className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>
                              {lang === 'ta'
                                ? `அனைத்து ${allSearchResults.length} முடிவுகளையும் பார்க்க`
                                : `View all ${allSearchResults.length} matching tools`}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="py-6 text-center">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {t(UI_TEXT.sections.noResultsTitle, lang)}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {t(UI_TEXT.sections.noResultsDesc, lang)}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Hero CTAs */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Button
                type="button"
                size="lg"
                onClick={() => onNavigate({ view: 'categories' })}
              >
                <span>{t(UI_TEXT.hero.ctaSecondary, lang)}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => onNavigate({ view: 'all-tools' })}
              >
                <span>{t(UI_TEXT.hero.ctaPrimary, lang)}</span>
              </Button>
            </div>

            {/* Live Catalog Summary Strip */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              <span className="tabular-nums">
                {lang === 'ta' ? `${TOOLS.length} இலவச கருவிகள்` : `${TOOLS.length} Free Tools`}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {lang === 'ta'
                  ? `${CATEGORIES.length} வகைகள்`
                  : `${CATEGORIES.length} Organized Categories`}
              </span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'ta' ? 'தமிழ் & English' : 'English & தமிழ்'}</span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'ta' ? 'கணக்குத் தேவையில்லை' : 'No Sign-Up Needed'}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-12 py-10 sm:py-12">
        {/* Primary Category-Based Discovery Grid */}
        <section id="homepage-categories">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {t(UI_TEXT.sections.browseCategories, lang)}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                {lang === 'ta'
                  ? 'தேவையான வகையைத் தேர்ந்தெடுத்து அந்தப் பிரிவில் உள்ள கருவிகளை மட்டும் உடனே பாருங்கள்.'
                  : 'Pick any category below to view only the tools inside it—no endless scrolling.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'categories' })}
              className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>{t(UI_TEXT.nav.categories, lang)}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {CATEGORIES.map((category) => {
              const count = TOOLS.filter((item) => item.category === category.id).length;
              return (
                <CategoryLiquidCard
                  key={category.id}
                  category={category}
                  count={count}
                  lang={lang}
                  onSelect={() => onNavigate({ view: 'all-tools', category: category.id })}
                />
              );
            })}
          </div>
        </section>

        {/* Gender & Audience Separation (Women / Men / General) */}
        <section id="homepage-gender-sections">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {t(UI_TEXT.sections.audienceHeading, lang)}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                {t(UI_TEXT.sections.audienceSubtitle, lang)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <AudienceLiquidCard
              audience="women"
              title={t(UI_TEXT.sections.audienceWomen, lang)}
              description={
                lang === 'ta'
                  ? 'மாதவிடாய் சுழற்சி & பெண்களுக்கான தனிப்பட்ட உடல்நலக் கருவிகள்.'
                  : 'Period & cycle tracking and dedicated wellness tools designed specifically for women.'
              }
              iconName="CalendarHeart"
              count={womenCount}
              lang={lang}
              onSelect={() => onNavigate({ view: 'all-tools', audience: 'women' })}
            />
            <AudienceLiquidCard
              audience="men"
              title={t(UI_TEXT.sections.audienceMen, lang)}
              description={
                lang === 'ta'
                  ? 'ஆண்களுக்கான தனிப்பட்ட கருவிகள் பிரிவு — புதிய கருவிகள் விரைவில் இங்கே சேர்க்கப்படும்.'
                  : 'Separate space reserved for men-specific health, fitness & lifestyle tools (ready to expand later).'
              }
              iconName="User"
              count={menCount}
              lang={lang}
              onSelect={() => onNavigate({ view: 'all-tools', audience: 'men' })}
            />
            <AudienceLiquidCard
              audience="general"
              title={t(UI_TEXT.sections.audienceGeneral, lang)}
              description={
                lang === 'ta'
                  ? 'படிப்பு, நிதி, PDF, படங்கள், பயணம் & அன்றாட வாழ்வில் அனைவரும் பயன்படுத்தும் கருவிகள்.'
                  : 'Universal everyday tools across Finance, PDF, Image, Education, Travel & Productivity for everyone.'
              }
              iconName="Users"
              count={generalCount}
              lang={lang}
              onSelect={() => onNavigate({ view: 'all-tools', audience: 'general' })}
            />
          </div>
        </section>

        {/* Real Usage: Most Used by You (only when real usage data exists) */}
        {mostUsedList.length > 0 && (
          <section>
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {t(UI_TEXT.sections.mostUsedTools, lang)}
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {mostUsedList.map((tool) => (
                <ToolCard key={tool.id} tool={tool} onSelect={onOpenTool} />
              ))}
            </div>
          </section>
        )}

        {/* Recently Used Tools */}
        {recentList.length > 0 && (
          <section>
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {t(UI_TEXT.sections.recentTools, lang)}
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {recentList.map((tool) => (
                <ToolCard key={tool.id} tool={tool} onSelect={onOpenTool} />
              ))}
            </div>
          </section>
        )}

        {/* Favourite Tools */}
        {favoriteList.length > 0 && (
          <section>
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {t(UI_TEXT.sections.favoriteTools, lang)}
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {favoriteList.map((tool) => (
                <ToolCard key={tool.id} tool={tool} onSelect={onOpenTool} />
              ))}
            </div>
          </section>
        )}

        {/* Short & Sweet Google Maps Place Distance Finder */}
        <section
          ref={distancePanelRef}
          className="liquid-glass-card rounded-2xl border border-blue-200/80 bg-white/95 p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/90"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {lang === 'ta'
                  ? 'விரைவு Google Maps தூரம் & பயண நேரம்'
                  : 'Quick Place Distance on Google Maps'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {lang === 'ta'
                  ? 'ஒரு இடத்தை மட்டும் உள்ளிட்டு செல்லும் தூரத்தையும் நேரத்தையும் உடனே அறியுங்கள்.'
                  : 'Enter any place to instantly see how far it is and how long it takes to reach.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenTool('quick-place-distance')}
              className="text-xs sm:text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>{lang === 'ta' ? 'முழுத் திரையில் திற' : 'Open Full Finder'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <QuickPlaceDistanceWidget compact />
        </section>

        {/* Recently Added Tools */}
        <section>
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {t(UI_TEXT.sections.recentlyAddedTools, lang)}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'all-tools' })}
              className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>{t(UI_TEXT.sections.viewAll, lang)}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentlyAddedTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} onSelect={onOpenTool} />
            ))}
          </div>
        </section>

        {/* Popular Everyday Tools */}
        <section>
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {t(UI_TEXT.sections.popularTools, lang)}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'all-tools' })}
              className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>{t(UI_TEXT.sections.viewAll, lang)}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {popularTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} onSelect={onOpenTool} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
