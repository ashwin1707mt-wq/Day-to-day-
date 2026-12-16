import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Language, ToastMessage } from '@/src/types';

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  highContrast: boolean;
  setHighContrast: (v: boolean) => void;
  fontScale: number;
  setFontScale: (v: number) => void;
  favorites: string[];
  toggleFavorite: (toolId: string) => void;
  isFavorite: (toolId: string) => boolean;
  recentTools: string[];
  toolUsageCounts: Record<string, number>;
  getToolUsageCount: (toolId: string) => number;
  recordToolUse: (toolId: string) => void;
  toasts: ToastMessage[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
  copyToClipboard: (text: string, customSuccessMsg?: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

function safeReadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem('eh_lang');
    return saved === 'ta' ? 'ta' : 'en';
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('eh_theme');
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return false;
  });

  const [highContrast, setHighContrastState] = useState<boolean>(() => {
    return localStorage.getItem('eh_high_contrast') === 'true';
  });

  const [fontScale, setFontScaleState] = useState<number>(() => {
    const saved = Number(localStorage.getItem('eh_font_scale'));
    return Number.isFinite(saved) && saved >= 85 && saved <= 135 ? saved : 100;
  });

  const [favorites, setFavorites] = useState<string[]>(() =>
    safeReadJSON<string[]>('eh_favorites', [])
  );

  const [recentTools, setRecentTools] = useState<string[]>(() =>
    safeReadJSON<string[]>('eh_recent_tools', [])
  );

  const [toolUsageCounts, setToolUsageCounts] = useState<Record<string, number>>(() =>
    safeReadJSON<Record<string, number>>('eh_tool_usage_counts', {})
  );

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    localStorage.setItem('eh_lang', lang);
    document.documentElement.lang = lang === 'ta' ? 'ta' : 'en';
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('eh_theme', darkMode ? 'dark' : 'light');
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('eh_high_contrast', String(highContrast));
    if (highContrast) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }
  }, [highContrast]);

  useEffect(() => {
    localStorage.setItem('eh_font_scale', String(fontScale));
    document.documentElement.style.setProperty('--app-font-scale', `${fontScale}%`);
  }, [fontScale]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'en' ? 'ta' : 'en'));
  }, []);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  const setHighContrast = useCallback((v: boolean) => {
    setHighContrastState(v);
  }, []);

  const setFontScale = useCallback((v: number) => {
    const clamped = Math.max(85, Math.min(135, v));
    setFontScaleState(clamped);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' | 'info' = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3000);
    },
    []
  );

  const toggleFavorite = useCallback(
    (toolId: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(toolId);
        const next = exists ? prev.filter((id) => id !== toolId) : [toolId, ...prev];
        localStorage.setItem('eh_favorites', JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const isFavorite = useCallback(
    (toolId: string) => favorites.includes(toolId),
    [favorites]
  );

  const getToolUsageCount = useCallback(
    (toolId: string) => toolUsageCounts[toolId] || 0,
    [toolUsageCounts]
  );

  const recordToolUse = useCallback((toolId: string) => {
    setRecentTools((prev) => {
      const next = [toolId, ...prev.filter((id) => id !== toolId)].slice(0, 8);
      localStorage.setItem('eh_recent_tools', JSON.stringify(next));
      return next;
    });
    setToolUsageCounts((prev) => {
      const next = { ...prev, [toolId]: (prev[toolId] || 0) + 1 };
      localStorage.setItem('eh_tool_usage_counts', JSON.stringify(next));
      return next;
    });
  }, []);

  const copyToClipboard = useCallback(
    async (text: string, customSuccessMsg?: string) => {
      if (!text) {
        showToast(
          lang === 'ta' ? 'நகலெடுக்க எதுவும் இல்லை.' : 'Nothing to copy yet.',
          'info'
        );
        return;
      }
      try {
        await navigator.clipboard.writeText(text);
        showToast(
          customSuccessMsg ||
            (lang === 'ta' ? 'கிளிப்போர்டுக்கு நகலெடுக்கப்பட்டது!' : 'Copied to clipboard!'),
          'success'
        );
      } catch {
        // Fallback copy method
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          showToast(
            customSuccessMsg ||
              (lang === 'ta' ? 'கிளிப்போர்டுக்கு நகலெடுக்கப்பட்டது!' : 'Copied to clipboard!'),
            'success'
          );
        } catch {
          showToast(
            lang === 'ta' ? 'நகலெடுக்க முடியவில்லை.' : 'Failed to copy to clipboard.',
            'error'
          );
        } finally {
          document.body.removeChild(ta);
        }
      }
    },
    [lang, showToast]
  );

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        darkMode,
        toggleDarkMode,
        highContrast,
        setHighContrast,
        fontScale,
        setFontScale,
        favorites,
        toggleFavorite,
        isFavorite,
        recentTools,
        toolUsageCounts,
        getToolUsageCount,
        recordToolUse,
        toasts,
        showToast,
        dismissToast,
        copyToClipboard,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
