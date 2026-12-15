import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ExternalLink,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { getToolById } from '@/src/data/toolsCatalog';
import { t } from '@/src/data/translations';
import { DoubtAnswer, solveUserDoubt } from '@/src/lib/doubtSolver';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  answer?: DoubtAnswer;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface VoiceAssistantPanelProps {
  onOpenTool: (toolId: string) => void;
  mode: 'floating' | 'embedded';
}

export function VoiceAssistantPanel({ onOpenTool, mode }: VoiceAssistantPanelProps) {
  const { lang } = useApp();
  const [open, setOpen] = useState(mode === 'embedded');
  const [voiceLang, setVoiceLang] = useState<'en-IN' | 'ta-IN'>(lang === 'ta' ? 'ta-IN' : 'en-IN');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState('');
  const [micError, setMicError] = useState('');
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text:
        lang === 'ta'
          ? 'வணக்கம்! உங்கள் சந்தேகங்களைக் குரல் மூலமாகவோ தட்டச்சு செய்தோ கேளுங்கள். கணக்குகள், கருவிகள், சொல் அர்த்தம் மற்றும் பொது அறிவு கேள்விகளுக்கு உதவுவேன்.'
          : 'Hello! Ask any doubt by voice or text. I can solve quick math & GST, find EverydayHub tools, look up Tamil/English meanings, or answer general web study questions.',
    },
  ]);

  const recRef = useRef<SpeechRecognitionInstance | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setVoiceLang(lang === 'ta' ? 'ta-IN' : 'en-IN');
  }, [lang]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns, loading]);

  useEffect(() => {
    return () => {
      recRef.current?.stop();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const SpeechRec =
    typeof window !== 'undefined'
      ? (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance; webkitSpeechRecognition?: new () => SpeechRecognitionInstance }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionInstance }).webkitSpeechRecognition
      : undefined;

  const speakResponse = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const hasTamil = /[\u0B80-\u0BFF]/.test(text);
    utter.lang = hasTamil ? 'ta-IN' : voiceLang;
    window.speechSynthesis.speak(utter);
  };

  const askQuestion = async (queryText: string) => {
    const q = queryText.trim();
    if (!q || loading) return;

    setInput('');
    setMicError('');
    setTurns((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: q }]);
    setLoading(true);

    const ans = await solveUserDoubt(q, lang);
    setTurns((prev) => [
      ...prev,
      { id: `a-${Date.now()}`, role: 'assistant', text: ans.text, answer: ans },
    ]);
    setLoading(false);

    if (autoSpeak) {
      speakResponse(ans.text);
    }
  };

  const toggleMic = () => {
    if (!SpeechRec) {
      setMicError(
        lang === 'ta'
          ? 'இந்த உலாவியில் குரல் உள்ளீடு ஆதரிக்கப்படவில்லை. கீழே தட்டச்சு செய்யலாம்.'
          : 'Voice input is not supported in this browser. You can type your question below.'
      );
      return;
    }

    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }

    setMicError('');
    const rec = new SpeechRec();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = voiceLang;

    rec.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript || '';
      setListening(false);
      if (spoken.trim()) {
        void askQuestion(spoken);
      }
    };

    rec.onerror = (e) => {
      setListening(false);
      setMicError(
        e.error === 'not-allowed'
          ? lang === 'ta'
            ? 'மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது.'
            : 'Microphone permission was denied.'
          : lang === 'ta'
          ? 'குரலைப் புரிந்துகொள்ள முடியவில்லை. மீண்டும் முயற்சிக்கவும்.'
          : 'Could not capture voice. Please try again or type below.'
      );
    };

    rec.onend = () => {
      setListening(false);
    };

    recRef.current = rec;
    rec.start();
    setListening(true);
  };

  const quickPrompts =
    lang === 'ta'
      ? [
          '18% GST on 2500',
          'How do I merge PDFs?',
          'Meaning of knowledge',
          'What is photosynthesis?',
        ]
      : [
          '18% GST on 2500',
          'How do I merge PDFs?',
          'Meaning of knowledge',
          'What is photosynthesis?',
        ];

  const panelBody = (
    <div className="flex flex-col h-full">
      {/* Assistant Header Controls */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 text-white">
            <Mic className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
              {lang === 'ta' ? 'குரல் சந்தேக உதவியாளர்' : 'Voice Doubt Assistant'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setVoiceLang((v) => (v === 'en-IN' ? 'ta-IN' : 'en-IN'))}
            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            title="Switch speech language"
          >
            {voiceLang === 'ta-IN' ? 'தமிழ்' : 'EN-IN'}
          </button>

          <button
            type="button"
            onClick={() => {
              if (autoSpeak && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
              }
              setAutoSpeak((s) => !s);
            }}
            aria-label={autoSpeak ? 'Mute voice replies' : 'Enable voice replies'}
            className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            {autoSpeak ? <Volume2 className="h-4 w-4 text-blue-600" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() =>
              setTurns((prev) => prev.slice(0, 1))
            }
            aria-label="Reset conversation"
            className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          {mode === 'floating' && (
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close voice assistant"
              className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Conversation Feed */}
      <div
        className={cn(
          'flex-1 overflow-y-auto p-4 space-y-3',
          mode === 'embedded' ? 'min-h-[320px] max-h-[460px]' : 'max-h-[380px]'
        )}
      >
        {turns.map((turn) => (
          <div
            key={turn.id}
            className={cn(
              'flex flex-col gap-2',
              turn.role === 'user' ? 'items-end' : 'items-start'
            )}
          >
            <div
              className={cn(
                'max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed',
                turn.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100'
              )}
            >
              <p>{turn.text}</p>

              {turn.role === 'assistant' && (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakResponse(turn.text)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline cursor-pointer dark:text-blue-400"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>{lang === 'ta' ? 'கேள்' : 'Speak'}</span>
                  </button>

                  {turn.answer?.sourceLabel && (
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      · {turn.answer.sourceLabel}
                    </span>
                  )}

                  {turn.answer?.sourceUrl && (
                    <a
                      href={turn.answer.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-violet-600 hover:underline dark:text-violet-400"
                    >
                      <span>{lang === 'ta' ? 'மேலும் படிக்க' : 'Read more'}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              )}

              {turn.answer?.suggestedTools && turn.answer.suggestedTools.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {turn.answer.suggestedTools.map((toolId) => {
                    const meta = getToolById(toolId);
                    if (!meta) return null;
                    return (
                      <button
                        key={toolId}
                        type="button"
                        onClick={() => {
                          onOpenTool(toolId);
                          if (mode === 'floating') setOpen(false);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-50 cursor-pointer dark:border-blue-800 dark:bg-slate-900 dark:text-blue-300"
                      >
                        <span>{t(meta.name, lang)}</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
            <span>{lang === 'ta' ? 'பதில் தேடுகிறது...' : 'Finding answer...'}</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Example Prompts */}
      <div className="border-t border-slate-100 px-4 py-2 flex flex-wrap gap-1.5 dark:border-slate-800">
        {quickPrompts.map((qp) => (
          <button
            key={qp}
            type="button"
            onClick={() => void askQuestion(qp)}
            className="rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            {qp}
          </button>
        ))}
      </div>

      {micError && (
        <div className="px-4 py-1.5 text-xs text-amber-700 dark:text-amber-400">{micError}</div>
      )}

      {/* Input & Voice Button */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void askQuestion(input);
        }}
        className="border-t border-slate-200 p-3 flex items-center gap-2 dark:border-slate-800"
      >
        <Button
          type="button"
          size="icon"
          variant={listening ? 'destructive' : 'secondary'}
          onClick={toggleMic}
          aria-label={listening ? 'Stop voice input' : 'Start voice input'}
        >
          {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </Button>

        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            listening
              ? lang === 'ta'
                ? 'கேட்டுக்கொண்டிருக்கிறது... பேசுங்கள்'
                : 'Listening... speak now'
              : lang === 'ta'
              ? 'உங்கள் சந்தேகத்தைக் கேளுங்கள்...'
              : 'Ask any doubt or tap the mic...'
          }
          className="flex-1"
        />

        <Button type="submit" size="icon" disabled={!input.trim() || loading} aria-label="Send question">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );

  if (mode === 'embedded') {
    return (
      <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
        {panelBody}
      </div>
    );
  }

  return (
    <>
      {open && (
        <div
          className="fixed bottom-20 right-4 z-50 w-[calc(100vw-2rem)] max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 overflow-hidden"
          role="dialog"
          aria-label="Voice Doubt Assistant"
        >
          {panelBody}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={lang === 'ta' ? 'குரல் உதவியாளரைத் திற' : 'Open Voice Assistant'}
        className="fixed bottom-4 right-4 z-40 inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 px-4 text-sm font-semibold text-white shadow-lg hover:opacity-95 transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
      >
        <Mic className="h-4 w-4 shrink-0" />
        <span className="whitespace-nowrap">
          {lang === 'ta' ? 'குரல் உதவியாளர்' : 'Voice Assistant'}
        </span>
      </button>
    </>
  );
}
