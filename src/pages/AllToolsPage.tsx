import { useEffect, useMemo, useState } from 'react';
import { Search, Star, X } from 'lucide-react';
import { CategoryId } from '@/src/types';
import { useApp } from '@/src/context/AppContext';
import { CATEGORIES, TOOLS } from '@/src/data/toolsCatalog';
import { t, UI_TEXT } from '@/src/data/translations';
import { searchTools } from '@/src/lib/search';
import { ToolCard } from '@/src/components/ToolCard';
import { TopicCartoonGuideCard } from '@/src/components/TopicCartoonMascot';
import { Button } from '@/src/components/ui/button';
import { cn } from '@/src/lib/utils';

interface AllToolsPageProps {
  initialCategory?: CategoryId;
  onOpenTool: (toolId: string) => void;
}

export function AllToolsPage({ initialCategory, onOpenTool }: AllToolsPageProps) {
  const { lang, favorites } = useApp();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all' | 'favorites'>(
    initialCategory || 'all'
  );

  useEffect(() => {
    setSelectedCategory(initialCategory || 'all');
  }, [initialCategory]);

  const filteredTools = useMemo(() => {
    const matched = searchTools(query);
    if (selectedCategory === 'all') return matched;
    if (selectedCategory === 'favorites') {
      return matched.filter((tool) => favorites.includes(tool.id));
    }
    return matched.filter((tool) => tool.category === selectedCategory);
  }, [query, selectedCategory, favorites]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {t(UI_TEXT.nav.allTools, lang)}
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          {lang === 'ta'
            ? `${TOOLS.length} இலவச கருவிகள் · எதையும் தேடி உடனே பயன்படுத்துங்கள்.`
            : `${TOOLS.length} free tools ready to use directly in your browser.`}
        </p>

        {/* Search Input */}
        <div className="mt-5 relative max-w-xl">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(UI_TEXT.hero.searchPlaceholder, lang)}
            className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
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

        {/* Category Filter Tabs */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={cn(
              'rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
              selectedCategory === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
            )}
          >
            {lang === 'ta' ? `அனைத்தும் (${TOOLS.length})` : `All (${TOOLS.length})`}
          </button>

          <button
            type="button"
            onClick={() => setSelectedCategory('favorites')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
              selectedCategory === 'favorites'
                ? 'bg-amber-500 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
            )}
          >
            <Star className="h-3.5 w-3.5" />
            <span>
              {lang === 'ta' ? `விருப்பம் (${favorites.length})` : `Favourites (${favorites.length})`}
            </span>
          </button>

          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={cn(
                'rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                selectedCategory === cat.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
              )}
            >
              {t(cat.name, lang)}
            </button>
          ))}
        </div>
      </div>

      {/* Active Topic Cartoon Guide */}
      {selectedCategory !== 'all' && selectedCategory !== 'favorites' && (
        <div className="mb-6">
          <TopicCartoonGuideCard categoryId={selectedCategory} />
        </div>
      )}

      {/* Results Grid or Empty State */}
      {filteredTools.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} onSelect={onOpenTool} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {selectedCategory === 'favorites' && !query
              ? lang === 'ta'
                ? 'விருப்பப் பட்டியலில் கருவிகள் இல்லை'
                : 'No favourite tools saved yet'
              : t(UI_TEXT.sections.noResultsTitle, lang)}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            {selectedCategory === 'favorites' && !query
              ? lang === 'ta'
                ? 'எந்தவொரு கருவியின் நட்சத்திரக் குறியையும் அழுத்தி இங்கே சேர்க்கலாம்.'
                : 'Tap the star icon on any tool card to bookmark your everyday favourites here.'
              : t(UI_TEXT.sections.noResultsDesc, lang)}
          </p>
          <div className="mt-5">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setQuery('');
                setSelectedCategory('all');
              }}
            >
              {t(UI_TEXT.sections.clearSearch, lang)}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
