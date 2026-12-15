import { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { AppPage } from '@/src/types';
import { useApp } from '@/src/context/AppContext';
import { CATEGORIES, getToolById, TOOLS } from '@/src/data/toolsCatalog';
import { t, UI_TEXT } from '@/src/data/translations';
import { searchTools } from '@/src/lib/search';
import { ToolCard } from '@/src/components/ToolCard';
import { DynamicIcon } from '@/src/components/IconResolver';
import {
  TOPIC_CARTOON_GUIDES,
  TopicCartoonMascot,
} from '@/src/components/TopicCartoonMascot';
import { Button } from '@/src/components/ui/button';

interface HomePageProps {
  onNavigate: (page: AppPage) => void;
  onOpenTool: (toolId: string) => void;
}

export function HomePage({ onNavigate, onOpenTool }: HomePageProps) {
  const { lang, recentTools, favorites } = useApp();
  const [query, setQuery] = useState('');

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    return searchTools(query).slice(0, 9);
  }, [query]);

  const popularTools = useMemo(() => TOOLS.filter((tool) => tool.popular).slice(0, 8), []);
  const featuredTools = useMemo(() => TOOLS.filter((tool) => tool.featured).slice(0, 6), []);

  const recentList = useMemo(
    () => recentTools.map((id) => getToolById(id)).filter((x): x is NonNullable<typeof x> => Boolean(x)).slice(0, 4),
    [recentTools]
  );

  const favoriteList = useMemo(
    () => favorites.map((id) => getToolById(id)).filter((x): x is NonNullable<typeof x> => Boolean(x)).slice(0, 4),
    [favorites]
  );

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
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

            {/* Prominent Global Search Bar */}
            <div className="mt-8 relative max-w-2xl mx-auto">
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
                  className="h-13 w-full rounded-xl border border-slate-300 bg-white pl-12 pr-12 text-sm sm:text-base text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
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
                  {searchResults.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {searchResults.map((tool) => (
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
                            <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                              {t(tool.description, lang)}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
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
                onClick={() => onNavigate({ view: 'all-tools' })}
              >
                <span>{t(UI_TEXT.hero.ctaPrimary, lang)}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => onNavigate({ view: 'categories' })}
              >
                <span>{t(UI_TEXT.hero.ctaSecondary, lang)}</span>
              </Button>
            </div>

            {/* Quiet Summary Metrics Strip */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              <span className="tabular-nums">
                {lang === 'ta' ? `${TOOLS.length} இலவச கருவிகள்` : `${TOOLS.length} Free Tools`}
              </span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'ta' ? '10 வகைகள்' : '10 Categories'}</span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'ta' ? 'தமிழ் & English' : 'English & தமிழ்'}</span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'ta' ? 'கணக்குத் தேவையில்லை' : 'No Sign-Up Needed'}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-14 py-12">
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

        {/* Most Popular Tools */}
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

        {/* Browse Categories */}
        <section>
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {t(UI_TEXT.sections.browseCategories, lang)}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'categories' })}
              className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>{t(UI_TEXT.nav.categories, lang)}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {CATEGORIES.map((category) => {
              const count = TOOLS.filter((item) => item.category === category.id).length;
              const guide = TOPIC_CARTOON_GUIDES[category.id];
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => onNavigate({ view: 'all-tools', category: category.id })}
                  className="group flex flex-col items-start rounded-xl border border-slate-200/90 bg-white p-5 text-left transition-all duration-150 hover:border-violet-300 hover:shadow-md cursor-pointer dark:border-slate-800 dark:bg-slate-900 dark:hover:border-violet-700"
                >
                  <TopicCartoonMascot categoryId={category.id} size="sm" className="mb-3" />
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-violet-600 dark:group-hover:text-violet-400">
                    {t(category.name, lang)}
                  </h3>
                  <p className="mt-0.5 text-[11px] font-medium text-blue-600 dark:text-blue-400">
                    {t(guide.characterName, lang)}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {t(guide.tip, lang)}
                  </p>
                  <p className="mt-auto pt-2.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {count} {t(UI_TEXT.sections.toolsCount, lang)}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Featured Tools */}
        <section>
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {t(UI_TEXT.sections.featuredTools, lang)}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} onSelect={onOpenTool} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
