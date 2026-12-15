import { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Copy,
  Download,
  Languages,
  Loader2,
  RotateCcw,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import {
  findOfflinePhraseMatch,
  PHRASEBOOK,
  TRANSLATOR_LANGUAGES,
  TranslatorLangCode,
} from '@/src/data/translatorData';
import { t, UI_TEXT } from '@/src/data/translations';
import { downloadText } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Label, Select } from '@/src/components/ui/select';
import { Textarea } from '@/src/components/ui/textarea';

interface HistoryItem {
  id: string;
  from: TranslatorLangCode;
  to: TranslatorLangCode;
  source: string;
  translated: string;
}

const HISTORY_KEY = 'eh_translator_history';

interface BrowserTranslatorInstance {
  translate: (text: string) => Promise<string>;
}

interface BrowserTranslatorAPI {
  availability?: (opts: { sourceLanguage: string; targetLanguage: string }) => Promise<string>;
  create: (opts: { sourceLanguage: string; targetLanguage: string }) => Promise<BrowserTranslatorInstance>;
}

async function translateViaFreeService(
  text: string,
  from: TranslatorLangCode,
  to: TranslatorLangCode
): Promise<{ result: string; engine: 'offline' | 'browser' | 'online' }> {
  // 1. Instant offline phrasebook check
  const offline = findOfflinePhraseMatch(text, from, to);
  if (offline) {
    return { result: offline, engine: 'offline' };
  }

  // 2. Same language short-circuit
  if (from === to) {
    return { result: text, engine: 'offline' };
  }

  // 3. Chrome built-in on-device Translator API if available
  const win = window as unknown as { Translator?: BrowserTranslatorAPI };
  if (win.Translator && typeof win.Translator.create === 'function') {
    try {
      const avail = win.Translator.availability
        ? await win.Translator.availability({ sourceLanguage: from, targetLanguage: to })
        : 'available';
      if (avail !== 'unavailable') {
        const translator = await win.Translator.create({
          sourceLanguage: from,
          targetLanguage: to,
        });
        const out = await translator.translate(text);
        if (out) return { result: out, engine: 'browser' };
      }
    } catch {
      // Fall through to free public translation endpoint
    }
  }

  // 4. Free public MyMemory translation endpoint (no API key required)
  const chunks: string[] = [];
  const trimmed = text.trim();
  const maxLen = 450;
  for (let i = 0; i < trimmed.length; i += maxLen) {
    chunks.push(trimmed.slice(i, i + maxLen));
  }

  const translatedChunks: string[] = [];
  for (const chunk of chunks) {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      chunk
    )}&langpair=${from}|${to}`;
    const resp = await fetch(url);
    if (!resp.ok) {
      throw new Error('Network error');
    }
    const data = (await resp.json()) as {
      responseStatus?: number;
      responseData?: { translatedText?: string };
    };
    if (!data?.responseData?.translatedText || data.responseStatus === 403) {
      throw new Error('Translation service unavailable');
    }
    translatedChunks.push(data.responseData.translatedText);
  }

  return { result: translatedChunks.join(' '), engine: 'online' };
}

export default function MultiLanguageTranslator() {
  const { lang, copyToClipboard, showToast } = useApp();
  const [fromLang, setFromLang] = useState<TranslatorLangCode>('en');
  const [toLang, setToLang] = useState<TranslatorLangCode>(lang === 'ta' ? 'en' : 'ta');
  const [sourceText, setSourceText] = useState('Hello, how are you?');
  const [outputText, setOutputText] = useState('');
  const [engineUsed, setEngineUsed] = useState<'offline' | 'browser' | 'online' | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [phraseCategory, setPhraseCategory] = useState<string>('Greetings');

  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  const runTranslate = async (
    textToTranslate = sourceText,
    src = fromLang,
    tgt = toLang
  ) => {
    if (!textToTranslate.trim()) {
      setError(t(UI_TEXT.errors.emptyInput, lang));
      return;
    }
    setError('');
    setLoading(true);
    try {
      const { result, engine } = await translateViaFreeService(textToTranslate, src, tgt);
      setOutputText(result);
      setEngineUsed(engine);
      setHistory((prev) => {
        const entry: HistoryItem = {
          id: String(Date.now()),
          from: src,
          to: tgt,
          source: textToTranslate.trim(),
          translated: result,
        };
        const deduped = prev.filter(
          (item) => !(item.source === entry.source && item.from === entry.from && item.to === entry.to)
        );
        return [entry, ...deduped].slice(0, 8);
      });
    } catch {
      setError(
        lang === 'ta'
          ? 'இணைய மொழிபெயர்ப்பு சேவையை அணுக முடியவில்லை. கீழே உள்ள பொதுவான சொற்றொடர்களை ஆஃப்லைனிலும் மொழிபெயர்க்கலாம்.'
          : 'Could not reach the free online translation service right now. Common phrases below still work offline.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Auto-translate initial phrase cleanly on mount
    const match = findOfflinePhraseMatch(sourceText, fromLang, toLang);
    if (match) {
      setOutputText(match);
      setEngineUsed('offline');
    }
  }, [fromLang, toLang, sourceText]);

  const swapLanguages = () => {
    const prevFrom = fromLang;
    const prevTo = toLang;
    setFromLang(prevTo);
    setToLang(prevFrom);
    if (outputText) {
      setSourceText(outputText);
      setOutputText(sourceText);
    }
  };

  const speakText = (text: string, code: TranslatorLangCode) => {
    if (!text.trim()) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      showToast(t(UI_TEXT.errors.browserUnsupported, lang), 'error');
      return;
    }
    window.speechSynthesis.cancel();
    const meta = TRANSLATOR_LANGUAGES.find((l) => l.code === code);
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = meta?.speechLocale || 'en-IN';
    window.speechSynthesis.speak(utter);
  };

  const phraseCats = ['Greetings', 'Travel', 'Shopping', 'Emergency', 'Everyday'] as const;
  const visiblePhrases = PHRASEBOOK.filter((p) => p.category === phraseCategory);

  return (
    <div className="space-y-6">
      {/* Supported 7 Languages Overview Strip */}
      <Card>
        <CardContent className="p-4 sm:p-5">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">
            {lang === 'ta'
              ? 'ஆதரிக்கப்படும் 7 மொழிகள் (விரைவுத் தேர்வுக்கு இலக்கு மொழியை அழுத்தவும்)'
              : '7 Supported Languages (Click any to set target language)'}
          </div>
          <div className="flex flex-wrap gap-2">
            {TRANSLATOR_LANGUAGES.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setToLang(item.code)}
                className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  toLang === item.code
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {item.nativeName} · {lang === 'ta' ? item.nameTa : item.nameEn}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Translator Workspace */}
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-5">
          {/* Language Pickers + Swap */}
          <div className="grid grid-cols-1 sm:grid-cols-11 gap-3 items-end">
            <div className="sm:col-span-5">
              <Label htmlFor="tr-from">{lang === 'ta' ? 'மூல மொழி (From)' : 'Translate From'}</Label>
              <Select
                id="tr-from"
                value={fromLang}
                onChange={(e) => setFromLang(e.target.value as TranslatorLangCode)}
              >
                {TRANSLATOR_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName} ({lang === 'ta' ? l.nameTa : l.nameEn})
                  </option>
                ))}
              </Select>
            </div>

            <div className="sm:col-span-1 flex justify-center">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={swapLanguages}
                aria-label="Swap languages"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="sm:col-span-5">
              <Label htmlFor="tr-to">{lang === 'ta' ? 'இலக்கு மொழி (To)' : 'Translate To'}</Label>
              <Select
                id="tr-to"
                value={toLang}
                onChange={(e) => setToLang(e.target.value as TranslatorLangCode)}
              >
                {TRANSLATOR_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName} ({lang === 'ta' ? l.nameTa : l.nameEn})
                  </option>
                ))}
              </Select>
            </div>
          </div>

          {/* Side-by-side Input & Output */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  {lang === 'ta' ? 'உள்ளீட்டு உரை' : 'Source Text'} ({sourceText.length}/2000)
                </span>
                <button
                  type="button"
                  onClick={() => speakText(sourceText, fromLang)}
                  disabled={!sourceText.trim()}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline disabled:opacity-40 cursor-pointer dark:text-blue-400"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>{lang === 'ta' ? 'கேள்' : 'Listen'}</span>
                </button>
              </div>
              <Textarea
                rows={6}
                maxLength={2000}
                value={sourceText}
                onChange={(e) => {
                  setSourceText(e.target.value);
                  setError('');
                }}
                placeholder={
                  lang === 'ta'
                    ? 'மொழிபெயர்க்க வேண்டிய வாக்கியம் அல்லது சொல்லை உள்ளிடவும்...'
                    : 'Type or paste a sentence or phrase in any of the 7 languages...'
                }
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  {lang === 'ta' ? 'மொழிபெயர்ப்பு' : 'Translation'}
                  {engineUsed && (
                    <span className="ml-2 text-slate-400">
                      ·{' '}
                      {engineUsed === 'offline'
                        ? lang === 'ta'
                          ? 'உள்ளூர் அகராதி'
                          : 'Offline Phrasebook'
                        : engineUsed === 'browser'
                        ? lang === 'ta'
                          ? 'உலாவி மொழிபெயர்ப்பி'
                          : 'On-Device Browser'
                        : lang === 'ta'
                        ? 'இலவச ஆன்லைன் சேவை'
                        : 'Free Web Translator'}
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => speakText(outputText, toLang)}
                  disabled={!outputText.trim()}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline disabled:opacity-40 cursor-pointer dark:text-blue-400"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>{lang === 'ta' ? 'கேள்' : 'Listen'}</span>
                </button>
              </div>
              <Textarea
                rows={6}
                readOnly
                value={outputText}
                placeholder={
                  lang === 'ta'
                    ? 'மொழிபெயர்க்கப்பட்ட உரை இங்கே தோன்றும்...'
                    : 'Translated text will appear here...'
                }
                className="bg-slate-50 dark:bg-slate-950"
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => runTranslate()} disabled={loading || !sourceText.trim()}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Languages className="h-4 w-4" />}
              <span>
                {loading
                  ? lang === 'ta'
                    ? 'மொழிபெயர்க்கிறது...'
                    : 'Translating...'
                  : lang === 'ta'
                  ? 'மொழிபெயர்'
                  : 'Translate'}
              </span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => copyToClipboard(outputText)}
              disabled={!outputText}
            >
              <Copy className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.copy, lang)}</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                downloadText(
                  `${sourceText}\n\n---\n\n${outputText}`,
                  `translation-${fromLang}-to-${toLang}.txt`
                )
              }
              disabled={!outputText}
            >
              <Download className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.download, lang)}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSourceText('');
                setOutputText('');
                setError('');
                setEngineUsed(null);
              }}
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t(UI_TEXT.actions.reset, lang)}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Instant Offline 7-Language Everyday Phrasebook */}
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {lang === 'ta'
                  ? 'அன்றாடப் பயன்பாட்டு வாக்கியங்கள் (ஆஃப்லைனிலும் இயங்கும்)'
                  : 'Everyday Quick Phrases (Works Offline)'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ta'
                  ? 'மொழிபெயர்க்க எந்த வாக்கியத்தையும் கிளிக் செய்யவும்.'
                  : 'Click any phrase to translate immediately between your selected languages.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {phraseCats.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setPhraseCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    phraseCategory === cat
                      ? 'bg-violet-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {visiblePhrases.map((row, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  const srcVal = row.translations[fromLang];
                  setSourceText(srcVal);
                  setOutputText(row.translations[toLang]);
                  setEngineUsed('offline');
                  setError('');
                }}
                className="flex flex-col items-start rounded-xl border border-slate-200 p-3.5 text-left hover:border-blue-400 hover:bg-blue-50/40 transition-colors cursor-pointer dark:border-slate-800 dark:hover:border-blue-600 dark:hover:bg-blue-950/20"
              >
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {row.translations[fromLang]}
                </span>
                <span className="mt-1 text-sm font-semibold text-blue-600 dark:text-blue-400">
                  {row.translations[toLang]}
                </span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Translations */}
      {history.length > 0 && (
        <Card>
          <CardContent className="p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {lang === 'ta' ? 'சமீபத்திய மொழிபெயர்ப்புகள்' : 'Recent Translations'}
              </h2>
              <Button type="button" variant="ghost" size="sm" onClick={() => setHistory([])}>
                <Trash2 className="h-3.5 w-3.5" />
                <span>{t(UI_TEXT.actions.clear, lang)}</span>
              </Button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {history.map((item) => (
                <div key={item.id} className="py-2.5 flex items-start justify-between gap-3 text-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setFromLang(item.from);
                      setToLang(item.to);
                      setSourceText(item.source);
                      setOutputText(item.translated);
                    }}
                    className="text-left min-w-0 flex-1 cursor-pointer"
                  >
                    <div className="text-xs text-slate-500 uppercase font-mono">
                      {item.from} → {item.to}
                    </div>
                    <div className="text-slate-800 dark:text-slate-200 truncate">{item.source}</div>
                    <div className="font-medium text-blue-600 dark:text-blue-400 truncate">
                      {item.translated}
                    </div>
                  </button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => copyToClipboard(item.translated)}
                    aria-label="Copy translation"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
