import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Layers, Sparkles } from 'lucide-react';
import { CategoryId } from '@/src/types';
import { useApp } from '@/src/context/AppContext';
import { t, UI_TEXT } from '@/src/data/translations';
import { TopicCartoonMascot } from '@/src/components/TopicCartoonMascot';

interface CinematicIntroProps {
  onComplete: () => void;
}

const SHOWCASE_MASCOTS: CategoryId[] = [
  'education',
  'finance',
  'technology',
  'image',
  'language',
  'daily',
];

const INTRO_DURATION_MS = 3200;

export function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const { lang } = useApp();
  const reduced = useReducedMotion();
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const finishTimer = window.setTimeout(
      () => {
        setExiting(true);
      },
      reduced ? 350 : INTRO_DURATION_MS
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
      reduced ? 180 : 720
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
            scale: reduced ? 1 : 1.05,
            transition: { duration: reduced ? 0.18 : 0.65, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-slate-950 text-white select-none"
          role="dialog"
          aria-modal="true"
          aria-label={UI_TEXT.brand.name}
        >
          {/* Ambient Volumetric Light Beams */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{
              opacity: [0.25, 0.55, 0.35],
              scale: [0.85, 1.15, 1.05],
              rotate: [0, 18, 36],
            }}
            transition={{ duration: 4, ease: 'easeInOut' }}
            className="pointer-events-none absolute -top-40 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-gradient-to-tr from-blue-600/35 via-violet-600/30 to-cyan-400/25 blur-3xl"
          />
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: [0.15, 0.4, 0.25], scale: [1, 1.2, 1.1] }}
            transition={{ duration: 3.5, ease: 'easeInOut' }}
            className="pointer-events-none absolute -bottom-44 left-1/2 h-[28rem] w-[42rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-600/25 via-blue-500/25 to-emerald-400/20 blur-3xl"
          />

          {/* Subtle Radial Grid Backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_65%_55%_at_50%_50%,#000_40%,transparent_100%)]"
          />

          {/* Cinematic Top & Bottom Letterbox Curtains */}
          <motion.div
            aria-hidden="true"
            initial={{ y: 0 }}
            exit={{ y: '-100%', transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] } }}
            className="pointer-events-none absolute top-0 left-0 right-0 h-10 sm:h-14 bg-black/80 border-b border-white/5"
          />
          <motion.div
            aria-hidden="true"
            initial={{ y: 0 }}
            exit={{ y: '100%', transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] } }}
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-10 sm:h-14 bg-black/80 border-t border-white/5"
          />

          {/* Skip Button */}
          <motion.button
            type="button"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.35 }}
            onClick={() => setExiting(true)}
            className="absolute top-14 sm:top-18 right-5 sm:right-8 z-20 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md transition-colors hover:bg-white/20 hover:text-white cursor-pointer"
          >
            <span>{lang === 'ta' ? 'தவிர்க்க' : 'Skip Intro'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </motion.button>

          {/* Center Cinematic Stage */}
          <div className="relative z-10 flex flex-col items-center px-6 text-center max-w-2xl">
            {/* Expanding Orbit Rings + Central Emblem */}
            <div className="relative flex items-center justify-center mb-6">
              {!reduced && (
                <>
                  <motion.div
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: [0.8, 1.55], opacity: [0.6, 0] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
                    className="absolute h-28 w-28 rounded-full border border-blue-400/50"
                  />
                  <motion.div
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, rotate: 360 }}
                    transition={{
                      scale: { duration: 0.7, ease: 'easeOut' },
                      rotate: { duration: 14, repeat: Infinity, ease: 'linear' },
                    }}
                    className="absolute h-28 w-28 rounded-full border border-dashed border-violet-400/40"
                  />
                </>
              )}

              <motion.div
                initial={{ scale: 0.3, rotate: -18, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{
                  type: 'spring',
                  stiffness: 220,
                  damping: 18,
                  delay: 0.08,
                }}
                className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-600 to-violet-600 shadow-[0_0_50px_rgba(59,130,246,0.55)] ring-1 ring-white/25 overflow-hidden"
              >
                <Layers className="h-10 w-10 text-white" />
                {!reduced && (
                  <motion.div
                    initial={{ x: '-140%' }}
                    animate={{ x: '160%' }}
                    transition={{ duration: 1.1, delay: 0.65, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-y-0 w-10 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                  />
                )}
              </motion.div>
            </div>

            {/* Brand Title Reveal */}
            <div className="overflow-hidden">
              <motion.h1
                initial={{ y: 48, opacity: 0, letterSpacing: '0.18em' }}
                animate={{ y: 0, opacity: 1, letterSpacing: '-0.02em' }}
                transition={{ duration: 0.75, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="text-4xl sm:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-white via-blue-100 to-violet-200 bg-clip-text text-transparent"
              >
                {UI_TEXT.brand.name}
              </motion.h1>
            </div>

            {/* Subtitle & Tagline */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.68, ease: 'easeOut' }}
              className="mt-3 flex items-center gap-2 text-sm sm:text-base font-medium text-blue-200/90"
            >
              <Sparkles className="h-4 w-4 text-amber-300 shrink-0" />
              <span>{t(UI_TEXT.brand.tagline, lang)}</span>
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.9, ease: 'easeOut' }}
              className="mt-2 text-xs sm:text-sm text-slate-400 max-w-md"
            >
              {t(UI_TEXT.hero.heading, lang)}
            </motion.p>

            {/* Staggered Cartoon Cast Parade */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 1.0 }}
              className="mt-7 flex items-center justify-center gap-2 sm:gap-3"
            >
              {SHOWCASE_MASCOTS.map((catId, index) => (
                <motion.div
                  key={catId}
                  initial={{ scale: 0, y: 20, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 260,
                    damping: 16,
                    delay: 1.05 + index * 0.1,
                  }}
                  className="rounded-2xl bg-white/5 p-1 ring-1 ring-white/10 backdrop-blur-sm"
                >
                  <TopicCartoonMascot
                    categoryId={catId}
                    size="sm"
                    className="w-11 h-11 sm:w-13 sm:h-13"
                  />
                </motion.div>
              ))}
            </motion.div>

            {/* Sleek Progress Light Bar */}
            <div className="mt-8 w-56 sm:w-72 h-1 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: reduced ? 0.3 : (INTRO_DURATION_MS - 400) / 1000,
                  delay: 0.2,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformOrigin: 'left' }}
                className="h-full w-full rounded-full bg-gradient-to-r from-blue-400 via-violet-400 to-cyan-300 shadow-[0_0_12px_rgba(96,165,250,0.8)]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
