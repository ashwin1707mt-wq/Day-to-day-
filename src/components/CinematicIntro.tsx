import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { CategoryId } from '@/src/types';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { TopicCartoonMascot } from '@/src/components/TopicCartoonMascot';
import { Opening3DVfxStage } from '@/src/components/Opening3DVfxStage';

interface CinematicIntroProps {
  onComplete: () => void;
}

const SHOWCASE_MASCOTS: CategoryId[] = [
  'education',
  'finance',
  'developer',
  'image',
  'ai-smart',
  'daily-productivity',
];

const INTRO_DURATION_MS = 3800;

export function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const { lang } = useApp();
  const reduced = Boolean(useReducedMotion());
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const finishTimer = window.setTimeout(
      () => {
        setExiting(true);
      },
      reduced ? 400 : INTRO_DURATION_MS
    );

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        setExiting(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(finishTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [reduced]);

  useEffect(() => {
    if (!exiting) return;
    const unmountTimer = window.setTimeout(
      () => {
        onComplete();
      },
      reduced ? 180 : 750
    );
    return () => window.clearTimeout(unmountTimer);
  }, [exiting, onComplete, reduced]);

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.div
          key="cinematic-intro"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: reduced ? 1 : 1.06,
            transition: { duration: reduced ? 0.18 : 0.7, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-end pb-12 sm:pb-16 overflow-hidden bg-slate-950 text-white select-none"
          role="dialog"
          aria-modal="true"
          aria-label={UI_TEXT.brand.name}
        >
          {/* Real-Time Three.js 3D VFX Stage (unobstructed center viewport) */}
          <Opening3DVfxStage exiting={exiting} reducedMotion={reduced} />

          {/* Soft vignette framing around edges (never blurs WebGL) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_50%_42%,transparent_28%,rgba(3,7,18,0.82)_100%)]"
          />

          {/* Cinematic Top & Bottom Letterbox Curtains */}
          <motion.div
            aria-hidden="true"
            initial={{ y: 0 }}
            exit={{ y: '-100%', transition: { duration: 0.65, ease: [0.76, 0, 0.24, 1] } }}
            className="pointer-events-none absolute top-0 left-0 right-0 z-20 h-9 sm:h-12 bg-black/90 border-b border-white/10"
          />
          <motion.div
            aria-hidden="true"
            initial={{ y: 0 }}
            exit={{ y: '100%', transition: { duration: 0.65, ease: [0.76, 0, 0.24, 1] } }}
            className="pointer-events-none absolute bottom-0 left-0 right-0 z-20 h-9 sm:h-12 bg-black/90 border-t border-white/10"
          />

          {/* Top-Left Minimal Badge + Top-Right Skip Control */}
          <div className="absolute top-12 sm:top-16 left-5 sm:left-8 z-30 flex items-center gap-2 rounded-lg border border-white/15 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-blue-200">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>{lang === 'ta' ? '60+ இலவச கருவிகள்' : '60+ Free Everyday Tools'}</span>
          </div>

          <motion.button
            type="button"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.35 }}
            onClick={() => setExiting(true)}
            className="absolute top-12 sm:top-16 right-5 sm:right-8 z-30 inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-slate-900/85 px-3.5 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <span>{lang === 'ta' ? 'தவிர்க்க' : 'Skip Intro'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </motion.button>

          {/* Lower-Center Cinematic Title Reveal (leaves center 3D VFX crystal core clear) */}
          <div className="relative z-20 flex flex-col items-center px-6 text-center max-w-2xl">
            <div className="overflow-hidden">
              <motion.h1
                initial={{ y: 44, opacity: 0, letterSpacing: '0.16em' }}
                animate={{ y: 0, opacity: 1, letterSpacing: '-0.02em' }}
                transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="text-4xl sm:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-white via-sky-200 to-violet-200 bg-clip-text text-transparent drop-shadow-[0_6px_28px_rgba(37,99,235,0.45)]"
              >
                {UI_TEXT.brand.name}
              </motion.h1>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.65, ease: 'easeOut' }}
              className="mt-2 text-sm sm:text-base font-medium text-sky-200/95"
            >
              {t(UI_TEXT.brand.tagline, lang)}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.85, ease: 'easeOut' }}
              className="mt-1 text-xs sm:text-sm text-slate-300 max-w-md"
            >
              {t(UI_TEXT.hero.heading, lang)}
            </motion.p>

            {/* Staggered Cartoon Cast Parade */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 1.0 }}
              className="mt-5 flex items-center justify-center gap-2 sm:gap-3"
            >
              {SHOWCASE_MASCOTS.map((catId, index) => (
                <motion.div
                  key={catId}
                  initial={{ scale: 0, y: 18, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 260,
                    damping: 16,
                    delay: 1.05 + index * 0.09,
                  }}
                  className="rounded-2xl bg-slate-900/75 p-1 ring-1 ring-white/15"
                >
                  <TopicCartoonMascot
                    categoryId={catId}
                    size="sm"
                    className="w-10 h-10 sm:w-12 sm:h-12"
                  />
                </motion.div>
              ))}
            </motion.div>

            {/* Sleek Light Progress Beam */}
            <div className="mt-5 w-56 sm:w-72 h-1 rounded-full bg-white/15 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: reduced ? 0.35 : (INTRO_DURATION_MS - 350) / 1000,
                  delay: 0.2,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformOrigin: 'left' }}
                className="h-full w-full rounded-full bg-gradient-to-r from-sky-400 via-blue-400 to-violet-400"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
