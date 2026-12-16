import { Suspense, useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AppPage, ToolAudience } from '@/src/types';
import { AppProvider, useApp } from '@/src/context/AppContext';
import { getToolById, resolveCategoryId } from '@/src/data/toolsCatalog';
import { TOOL_COMPONENTS } from '@/src/tools/toolRegistry';
import { Navbar } from '@/src/components/Navbar';
import { Footer } from '@/src/components/Footer';
import { ToolShell } from '@/src/components/ToolShell';
import { ToastContainer } from '@/src/components/ToastContainer';
import { DownloadTray } from '@/src/components/DownloadTray';
import { VoiceAssistantPanel } from '@/src/components/VoiceAssistantPanel';
import { CinematicIntro } from '@/src/components/CinematicIntro';
import { AestheticStarfieldBackdrop } from '@/src/components/AestheticStarfieldBackdrop';
import { LiquidGlassProvider } from '@/src/components/LiquidGlassProvider';
import { PublicSurveyPage } from '@/src/components/PublicSurveyPage';
import { HomePage } from '@/src/pages/HomePage';
import { AllToolsPage } from '@/src/pages/AllToolsPage';
import { CategoriesPage } from '@/src/pages/CategoriesPage';
import { AboutPage, ContactPage, PrivacyPage } from '@/src/pages/InfoPages';

function parseAudienceParam(raw?: string | null): ToolAudience | undefined {
  if (raw === 'women' || raw === 'men' || raw === 'general') return raw;
  return undefined;
}

function parseHash(): AppPage {
  const hash = window.location.hash.replace(/^#/, '');
  if (!hash || hash === 'home') return { view: 'home' };
  const [pathPart, queryPart] = hash.split('?');
  const params = new URLSearchParams(queryPart || '');
  const audience = parseAudienceParam(params.get('audience'));

  if (pathPart === 'tools') return { view: 'all-tools', audience };
  if (pathPart.startsWith('tools/')) {
    const resolved = resolveCategoryId(pathPart.slice(6));
    return resolved
      ? { view: 'all-tools', category: resolved, audience }
      : { view: 'all-tools', audience };
  }
  if (pathPart === 'categories') return { view: 'categories' };
  if (pathPart === 'about') return { view: 'about' };
  if (pathPart === 'privacy') return { view: 'privacy' };
  if (pathPart === 'contact') return { view: 'contact' };
  if (pathPart.startsWith('tool/')) {
    const cleanToolId = pathPart.slice(5);
    return { view: 'tool', toolId: cleanToolId };
  }
  if (pathPart.startsWith('survey/')) {
    const cleanSurveyId = pathPart.slice(7).replace(/[^a-zA-Z0-9_-]/g, '');
    if (cleanSurveyId) return { view: 'survey', surveyId: cleanSurveyId };
  }
  return { view: 'home' };
}

function toHash(page: AppPage): string {
  switch (page.view) {
    case 'home':
      return '#home';
    case 'all-tools': {
      const base = page.category ? `#tools/${page.category}` : '#tools';
      return page.audience ? `${base}?audience=${page.audience}` : base;
    }
    case 'categories':
      return '#categories';
    case 'about':
      return '#about';
    case 'privacy':
      return '#privacy';
    case 'contact':
      return '#contact';
    case 'tool':
      return `#tool/${page.toolId}`;
    case 'survey':
      return `#survey/${page.surveyId}`;
  }
}

function ToolLoadingFallback() {
  const { lang } = useApp();
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-900">
      <Loader2 className="h-7 w-7 animate-spin text-blue-600 dark:text-blue-400" />
      <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
        {lang === 'ta' ? 'கருவி ஏற்றப்படுகிறது...' : 'Loading tool...'}
      </p>
    </div>
  );
}

function AppShell() {
  const { recordToolUse } = useApp();
  const [page, setPage] = useState<AppPage>(() => parseHash());
  const [showIntro, setShowIntro] = useState(() => !window.location.hash.startsWith('#survey/'));
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setPage(parseHash());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((next: AppPage) => {
    const targetHash = toHash(next);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      setPage(next);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openTool = useCallback(
    (toolId: string) => {
      recordToolUse(toolId);
      navigate({ view: 'tool', toolId });
    },
    [navigate, recordToolUse]
  );

  const renderPage = () => {
    if (page.view === 'home') {
      return <HomePage onNavigate={navigate} onOpenTool={openTool} />;
    }
    if (page.view === 'all-tools') {
      return (
        <AllToolsPage
          initialCategory={page.category}
          initialAudience={page.audience}
          onOpenTool={openTool}
        />
      );
    }
    if (page.view === 'categories') {
      return <CategoriesPage onNavigate={navigate} onOpenTool={openTool} />;
    }
    if (page.view === 'about') {
      return <AboutPage onNavigate={navigate} />;
    }
    if (page.view === 'privacy') {
      return <PrivacyPage />;
    }
    if (page.view === 'contact') {
      return <ContactPage />;
    }
    if (page.view === 'tool') {
      const toolMeta = getToolById(page.toolId);
      const ToolComponent = TOOL_COMPONENTS[page.toolId];
      if (!toolMeta || !ToolComponent) {
        return <AllToolsPage onOpenTool={openTool} />;
      }
      return (
        <ToolShell
          tool={toolMeta}
          onBack={() => navigate({ view: 'all-tools' })}
          onSelectCategory={(cat) => navigate({ view: 'all-tools', category: cat })}
        >
          <Suspense fallback={<ToolLoadingFallback />}>
            <ToolComponent />
          </Suspense>
        </ToolShell>
      );
    }
    if (page.view === 'survey') {
      return <PublicSurveyPage surveyId={page.surveyId} onNavigate={navigate} />;
    }
    return <HomePage onNavigate={navigate} onOpenTool={openTool} />;
  };

  return (
    <LiquidGlassProvider>
      {showIntro && <CinematicIntro onComplete={() => setShowIntro(false)} />}
      <div
        aria-hidden={showIntro}
        className="relative min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-blue-50/35 to-slate-100/80 text-slate-900 dark:from-slate-950 dark:via-slate-950 dark:to-indigo-950/30 dark:text-slate-100"
      >
        <AestheticStarfieldBackdrop />
        {gmpQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}
        <div className="relative z-10 flex min-h-screen flex-col">
          <Navbar currentPage={page} onNavigate={navigate} />
          <main className="flex-1">{renderPage()}</main>
          <Footer onNavigate={navigate} />
        </div>
        <VoiceAssistantPanel mode="floating" onOpenTool={openTool} />
        <DownloadTray />
        <ToastContainer />
      </div>
    </LiquidGlassProvider>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
