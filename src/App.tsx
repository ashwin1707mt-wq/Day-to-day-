import { Suspense, useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AppPage, CategoryId } from '@/src/types';
import { AppProvider, useApp } from '@/src/context/AppContext';
import { getToolById } from '@/src/data/toolsCatalog';
import { TOOL_COMPONENTS } from '@/src/tools/toolRegistry';
import { Navbar } from '@/src/components/Navbar';
import { Footer } from '@/src/components/Footer';
import { ToolShell } from '@/src/components/ToolShell';
import { ToastContainer } from '@/src/components/ToastContainer';
import { VoiceAssistantPanel } from '@/src/components/VoiceAssistantPanel';
import { CinematicIntro } from '@/src/components/CinematicIntro';
import { HomePage } from '@/src/pages/HomePage';
import { AllToolsPage } from '@/src/pages/AllToolsPage';
import { CategoriesPage } from '@/src/pages/CategoriesPage';
import { AboutPage, ContactPage, PrivacyPage } from '@/src/pages/InfoPages';

function parseHash(): AppPage {
  const hash = window.location.hash.replace(/^#/, '');
  if (!hash || hash === 'home') return { view: 'home' };
  if (hash === 'tools') return { view: 'all-tools' };
  if (hash.startsWith('tools/')) {
    return { view: 'all-tools', category: hash.slice(6) as CategoryId };
  }
  if (hash === 'categories') return { view: 'categories' };
  if (hash === 'about') return { view: 'about' };
  if (hash === 'privacy') return { view: 'privacy' };
  if (hash === 'contact') return { view: 'contact' };
  if (hash.startsWith('tool/')) {
    return { view: 'tool', toolId: hash.slice(5) };
  }
  return { view: 'home' };
}

function toHash(page: AppPage): string {
  switch (page.view) {
    case 'home':
      return '#home';
    case 'all-tools':
      return page.category ? `#tools/${page.category}` : '#tools';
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
  const [showIntro, setShowIntro] = useState(true);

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
      return <AllToolsPage initialCategory={page.category} onOpenTool={openTool} />;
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
    return <HomePage onNavigate={navigate} onOpenTool={openTool} />;
  };

  return (
    <>
      {showIntro && <CinematicIntro onComplete={() => setShowIntro(false)} />}
      <div
        aria-hidden={showIntro}
        className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100"
      >
        <Navbar currentPage={page} onNavigate={navigate} />
        <main className="flex-1">{renderPage()}</main>
        <Footer onNavigate={navigate} />
        <VoiceAssistantPanel mode="floating" onOpenTool={openTool} />
        <ToastContainer />
      </div>
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
