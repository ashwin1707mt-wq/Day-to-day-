import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Bell,
  BellOff,
  CalendarDays,
  CalendarHeart,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Info,
  Lock,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useApp } from '@/src/context/AppContext';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/select';
import {
  buildMonthCalendarGrid,
  clampCycleLength,
  clampPeriodDuration,
  computeCycleSummary,
  CycleRecord,
  DEFAULT_CYCLE_LENGTH,
  DEFAULT_PERIOD_DURATION,
  getReminderTriggerDate,
  getTodayISO,
  MAX_CYCLE_LENGTH,
  MAX_PERIOD_DURATION,
  MIN_CYCLE_LENGTH,
  MIN_PERIOD_DURATION,
  parseISODate,
  validatePeriodInput,
} from '@/src/lib/periodCycle';

const STORAGE_KEY = 'eh_period_tracker_v1';

interface StoredPeriodState {
  consentToStore: boolean;
  cycleLength: number;
  periodDuration: number;
  records: CycleRecord[];
  remindersEnabled: boolean;
  reminderDaysBefore: number;
  lastNotifiedCycleStart: string | null;
}

type NotificationPermState = 'unsupported' | 'default' | 'granted' | 'denied';

function getNotificationPermission(): NotificationPermState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

function readStoredState(): StoredPeriodState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredPeriodState>;
    if (!parsed || parsed.consentToStore !== true) return null;
    const records: CycleRecord[] = Array.isArray(parsed.records)
      ? parsed.records.filter(
          (r): r is CycleRecord =>
            Boolean(r && typeof r.id === 'string' && typeof r.startDate === 'string' && parseISODate(r.startDate))
        )
      : [];
    return {
      consentToStore: true,
      cycleLength: clampCycleLength(Number(parsed.cycleLength ?? DEFAULT_CYCLE_LENGTH)),
      periodDuration: clampPeriodDuration(Number(parsed.periodDuration ?? DEFAULT_PERIOD_DURATION)),
      records,
      remindersEnabled: Boolean(parsed.remindersEnabled),
      reminderDaysBefore: [0, 1, 2, 3, 5, 7].includes(Number(parsed.reminderDaysBefore))
        ? Number(parsed.reminderDaysBefore)
        : 2,
      lastNotifiedCycleStart:
        typeof parsed.lastNotifiedCycleStart === 'string' ? parsed.lastNotifiedCycleStart : null,
    };
  } catch {
    return null;
  }
}

function formatDisplayDate(iso: string | null, lang: 'en' | 'ta', masked: boolean): string {
  if (!iso) return '—';
  if (masked) return '•••• ••, ••••';
  const parsed = parseISODate(iso);
  if (!parsed) return iso;
  const dt = new Date(Date.UTC(parsed.y, parsed.m - 1, parsed.d));
  return dt.toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-IN', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatMonthTitle(year: number, month1to12: number, lang: 'en' | 'ta'): string {
  const dt = new Date(Date.UTC(year, month1to12 - 1, 1));
  return dt.toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-US', {
    timeZone: 'UTC',
    month: 'long',
    year: 'numeric',
  });
}

const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_TA = ['ஞாயி', 'திங்', 'செவ்', 'புத', 'வியா', 'வெள்', 'சனி'];
const REMINDER_OPTIONS = [0, 1, 2, 3, 5, 7];

export default function PeriodTracker() {
  const { lang, showToast } = useApp();
  const prefersReducedMotion = useReducedMotion();
  const todayIso = getTodayISO();
  const todayParts = parseISODate(todayIso) || { y: 2026, m: 1, d: 1 };

  const initialSaved = useMemo(() => readStoredState(), []);

  const [consentToStore, setConsentToStore] = useState<boolean>(
    initialSaved?.consentToStore ?? false
  );
  const [records, setRecords] = useState<CycleRecord[]>(initialSaved?.records ?? []);
  const [cycleLength, setCycleLength] = useState<number>(
    initialSaved?.cycleLength ?? DEFAULT_CYCLE_LENGTH
  );
  const [periodDuration, setPeriodDuration] = useState<number>(
    initialSaved?.periodDuration ?? DEFAULT_PERIOD_DURATION
  );
  const [remindersEnabled, setRemindersEnabled] = useState<boolean>(
    initialSaved?.remindersEnabled ?? false
  );
  const [reminderDaysBefore, setReminderDaysBefore] = useState<number>(
    initialSaved?.reminderDaysBefore ?? 2
  );
  const [lastNotifiedCycleStart, setLastNotifiedCycleStart] = useState<string | null>(
    initialSaved?.lastNotifiedCycleStart ?? null
  );

  // Form inputs
  const [formStartDate, setFormStartDate] = useState<string>(
    initialSaved?.records?.[0]?.startDate ?? ''
  );
  const [formCycleLength, setFormCycleLength] = useState<string>(
    String(initialSaved?.cycleLength ?? DEFAULT_CYCLE_LENGTH)
  );
  const [formDuration, setFormDuration] = useState<string>(
    String(initialSaved?.periodDuration ?? DEFAULT_PERIOD_DURATION)
  );
  const [formNote, setFormNote] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);

  // Calendar view state
  const [viewYear, setViewYear] = useState<number>(todayParts.y);
  const [viewMonth, setViewMonth] = useState<number>(todayParts.m);

  // Privacy & confirmations
  const [maskDates, setMaskDates] = useState<boolean>(false);
  const [confirmClearAll, setConfirmClearAll] = useState<boolean>(false);

  // Browser notification state
  const [notifPerm, setNotifPerm] = useState<NotificationPermState>(() =>
    getNotificationPermission()
  );
  const [notifStatusMsg, setNotifStatusMsg] = useState<string | null>(null);
  const sessionNotifiedRef = useRef<string | null>(null);

  // Persist only when explicit user consent is granted
  useEffect(() => {
    try {
      if (consentToStore) {
        const payload: StoredPeriodState = {
          consentToStore: true,
          cycleLength,
          periodDuration,
          records,
          remindersEnabled,
          reminderDaysBefore,
          lastNotifiedCycleStart,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [
    consentToStore,
    cycleLength,
    periodDuration,
    records,
    remindersEnabled,
    reminderDaysBefore,
    lastNotifiedCycleStart,
  ]);

  // Refresh permission state when tab regains focus
  useEffect(() => {
    const syncPerm = () => setNotifPerm(getNotificationPermission());
    window.addEventListener('focus', syncPerm);
    document.addEventListener('visibilitychange', syncPerm);
    return () => {
      window.removeEventListener('focus', syncPerm);
      document.removeEventListener('visibilitychange', syncPerm);
    };
  }, []);

  const summary = useMemo(
    () =>
      computeCycleSummary({
        records,
        cycleLength,
        periodDuration,
        todayIso,
      }),
    [records, cycleLength, periodDuration, todayIso]
  );

  const calendarCells = useMemo(
    () =>
      buildMonthCalendarGrid({
        year: viewYear,
        month1to12: viewMonth,
        summary,
        todayIso,
      }),
    [viewYear, viewMonth, summary, todayIso]
  );

  const reminderTargetStart = summary.nextUpcomingEstimatedStart;
  const reminderTriggerIso = getReminderTriggerDate(reminderTargetStart, reminderDaysBefore);
  const remindersAreTrulyActive =
    remindersEnabled && notifPerm === 'granted' && Boolean(reminderTargetStart);

  // Trigger live browser reminder when permitted and within reminder window
  useEffect(() => {
    if (!remindersEnabled || notifPerm !== 'granted' || !reminderTargetStart || !reminderTriggerIso) {
      return;
    }
    if (
      lastNotifiedCycleStart === reminderTargetStart ||
      sessionNotifiedRef.current === reminderTargetStart
    ) {
      return;
    }
    const isDueTodayOrLater = todayIso >= reminderTriggerIso && todayIso <= reminderTargetStart;
    if (!isDueTodayOrLater) return;

    try {
      const daysLeft = summary.daysRemainingUpcoming ?? 0;
      const title =
        lang === 'ta'
          ? 'EverydayHub மாதவிடாய் நினைவூட்டல்'
          : 'EverydayHub Cycle Reminder';
      const body =
        daysLeft === 0
          ? lang === 'ta'
            ? 'உங்கள் கணிக்கப்பட்ட மாதவிடாய் தொடக்க தேதி இன்று ஆகும் (மதிப்பீடு மட்டும்).'
            : 'Your estimated period start date is today (estimate only).'
          : lang === 'ta'
          ? `உங்கள் கணிக்கப்பட்ட மாதவிடாய் தொடக்க தேதிக்கு இன்னும் ${daysLeft} நாட்கள் உள்ளன (மதிப்பீடு மட்டும்).`
          : `Estimated period start is in ${daysLeft} day${daysLeft === 1 ? '' : 's'} (estimate only).`;

      new Notification(title, { body });
      sessionNotifiedRef.current = reminderTargetStart;
      setLastNotifiedCycleStart(reminderTargetStart);
    } catch {
      // Certain sandboxed browser contexts restrict Notification constructor
    }
  }, [
    remindersEnabled,
    notifPerm,
    reminderTargetStart,
    reminderTriggerIso,
    todayIso,
    lastNotifiedCycleStart,
    summary.daysRemainingUpcoming,
    lang,
  ]);

  const handleSavePeriodRecord = (overrideDate?: string) => {
    setFormError(null);
    const targetDate = (overrideDate ?? formStartDate).trim();
    const parsedCycle = Number(formCycleLength);
    const parsedDuration = Number(formDuration);

    const validation = validatePeriodInput({
      startDate: targetDate,
      cycleLength: parsedCycle,
      periodDuration: parsedDuration,
      todayIso,
    });

    if (!validation.valid) {
      const errMessages: Record<string, { en: string; ta: string }> = {
        'missing-date': {
          en: 'Please select a period start date.',
          ta: 'தயவுசெய்து மாதவிடாய் தொடக்கத் தேதியைத் தேர்ந்தெடுக்கவும்.',
        },
        'invalid-date': {
          en: 'Please enter a valid calendar date.',
          ta: 'சரியான காலண்டர் தேதியை உள்ளிடவும்.',
        },
        'future-date': {
          en: 'Start date cannot be in the future. Log actual past or today’s start date.',
          ta: 'தொடக்கத் தேதி எதிர்காலத் தேதியாக இருக்கக்கூடாது. இன்றைய அல்லது கடந்த தேதியை உள்ளிடவும்.',
        },
        'cycle-range': {
          en: `Average cycle length must be between ${MIN_CYCLE_LENGTH} and ${MAX_CYCLE_LENGTH} days.`,
          ta: `சராசரி சுழற்சி நீளம் ${MIN_CYCLE_LENGTH} முதல் ${MAX_CYCLE_LENGTH} நாட்களுக்குள் இருக்க வேண்டும்.`,
        },
        'duration-range': {
          en: `Period duration must be between ${MIN_PERIOD_DURATION} and ${MAX_PERIOD_DURATION} days.`,
          ta: `மாதவிடாய் நாட்கள் ${MIN_PERIOD_DURATION} முதல் ${MAX_PERIOD_DURATION} நாட்களுக்குள் இருக்க வேண்டும்.`,
        },
      };
      const reason = validation.reason || 'invalid-date';
      setFormError(errMessages[reason][lang]);
      return;
    }

    const cleanCycle = clampCycleLength(parsedCycle);
    const cleanDuration = clampPeriodDuration(parsedDuration);
    const cleanNote = formNote.trim().slice(0, 120);

    setCycleLength(cleanCycle);
    setPeriodDuration(cleanDuration);

    const existingIndex = records.findIndex((r) => r.startDate === targetDate);
    if (existingIndex >= 0) {
      setRecords((prev) =>
        prev.map((r, idx) =>
          idx === existingIndex
            ? { ...r, durationDays: cleanDuration, note: cleanNote || undefined }
            : r
        )
      );
      showToast(
        lang === 'ta'
          ? 'மாதவிடாய் பதிவு புதுப்பிக்கப்பட்டது & கணிப்பு மாற்றப்பட்டது.'
          : 'Period entry updated and estimates recalculated.',
        'success'
      );
    } else {
      const newRec: CycleRecord = {
        id: `rec-${targetDate}-${Date.now()}`,
        startDate: targetDate,
        durationDays: cleanDuration,
        note: cleanNote || undefined,
      };
      setRecords((prev) => [...prev, newRec]);
      showToast(
        lang === 'ta'
          ? 'புதிய மாதவிடாய் தேதி சேர்க்கப்பட்டது & அடுத்த தேதி கணிக்கப்பட்டது.'
          : 'Period start date logged and estimates updated.',
        'success'
      );
    }

    setFormStartDate(targetDate);
    setFormNote('');

    // Focus calendar on the logged month or next estimated month
    const loggedParts = parseISODate(targetDate);
    if (loggedParts) {
      setViewYear(loggedParts.y);
      setViewMonth(loggedParts.m);
    }
  };

  const handleApplyCycleSettings = () => {
    setFormError(null);
    const parsedCycle = Number(formCycleLength);
    const parsedDuration = Number(formDuration);
    if (
      !Number.isFinite(parsedCycle) ||
      parsedCycle < MIN_CYCLE_LENGTH ||
      parsedCycle > MAX_CYCLE_LENGTH
    ) {
      setFormError(
        lang === 'ta'
          ? `சுழற்சி நீளம் ${MIN_CYCLE_LENGTH}–${MAX_CYCLE_LENGTH} நாட்களுக்குள் இருக்க வேண்டும்.`
          : `Cycle length must be between ${MIN_CYCLE_LENGTH} and ${MAX_CYCLE_LENGTH} days.`
      );
      return;
    }
    if (
      !Number.isFinite(parsedDuration) ||
      parsedDuration < MIN_PERIOD_DURATION ||
      parsedDuration > MAX_PERIOD_DURATION
    ) {
      setFormError(
        lang === 'ta'
          ? `மாதவிடாய் நாட்கள் ${MIN_PERIOD_DURATION}–${MAX_PERIOD_DURATION} நாட்களுக்குள் இருக்க வேண்டும்.`
          : `Period duration must be between ${MIN_PERIOD_DURATION} and ${MAX_PERIOD_DURATION} days.`
      );
      return;
    }
    setCycleLength(clampCycleLength(parsedCycle));
    setPeriodDuration(clampPeriodDuration(parsedDuration));
    showToast(
      lang === 'ta' ? 'சுழற்சி அமைப்புகள் புதுப்பிக்கப்பட்டன.' : 'Cycle settings updated.',
      'success'
    );
  };

  const handleDeleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
    showToast(
      lang === 'ta' ? 'தேர்ந்தெடுக்கப்பட்ட பதிவு நீக்கப்பட்டது.' : 'Cycle record removed.',
      'info'
    );
  };

  const handleDeleteAllData = () => {
    setRecords([]);
    setCycleLength(DEFAULT_CYCLE_LENGTH);
    setPeriodDuration(DEFAULT_PERIOD_DURATION);
    setFormStartDate('');
    setFormCycleLength(String(DEFAULT_CYCLE_LENGTH));
    setFormDuration(String(DEFAULT_PERIOD_DURATION));
    setFormNote('');
    setFormError(null);
    setRemindersEnabled(false);
    setLastNotifiedCycleStart(null);
    setConsentToStore(false);
    setConfirmClearAll(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    showToast(
      lang === 'ta'
        ? 'உங்கள் அனைத்து தனிப்பட்ட பதிவுகளும் நீக்கப்பட்டன.'
        : 'All personal cycle data has been deleted.',
      'info'
    );
  };

  const handleToggleReminders = useCallback(async () => {
    setNotifStatusMsg(null);
    if (remindersEnabled) {
      setRemindersEnabled(false);
      return;
    }

    const currentPerm = getNotificationPermission();
    setNotifPerm(currentPerm);

    if (currentPerm === 'unsupported') {
      setRemindersEnabled(false);
      setNotifStatusMsg(
        lang === 'ta'
          ? 'இந்த உலாவி அறிவிப்புகளை (Notifications) ஆதரிக்கவில்லை. எனவே நினைவூட்டல்களை இயக்க முடியவில்லை.'
          : 'This browser does not support Web Notifications, so reminders cannot be activated here.'
      );
      return;
    }

    if (currentPerm === 'denied') {
      setRemindersEnabled(false);
      setNotifStatusMsg(
        lang === 'ta'
          ? 'உலாவி அமைப்புகளில் அறிவிப்பு அனுமதி மறுக்கப்பட்டுள்ளது. அனுமதி அளித்த பிறகே நினைவூட்டல்கள் செயல்படும்.'
          : 'Notification permission is blocked in your browser settings. Reminders remain inactive until permission is allowed.'
      );
      return;
    }

    if (currentPerm === 'default') {
      try {
        const result = await Notification.requestPermission();
        setNotifPerm(result);
        if (result === 'granted') {
          setRemindersEnabled(true);
          showToast(
            lang === 'ta'
              ? 'அறிவிப்பு அனுமதி வழங்கப்பட்டது. நினைவூட்டல் இயக்கப்பட்டது.'
              : 'Notifications allowed. Cycle reminders are now active.',
            'success'
          );
        } else {
          setRemindersEnabled(false);
          setNotifStatusMsg(
            lang === 'ta'
              ? 'அறிவிப்பு அனுமதி வழங்கப்படாததால் நினைவூட்டல் இயக்கப்படவில்லை.'
              : 'Permission was not granted, so reminders are not active.'
          );
        }
      } catch {
        setRemindersEnabled(false);
        setNotifStatusMsg(
          lang === 'ta'
            ? 'அறிவிப்பு அனுமதியைக் கோர முடியவில்லை. உலாவி அனுமதியைச் சரிபார்க்கவும்.'
            : 'Unable to request notification permission in this context.'
        );
      }
      return;
    }

    // Already granted
    setRemindersEnabled(true);
    showToast(
      lang === 'ta' ? 'நினைவூட்டல் இயக்கப்பட்டது.' : 'Reminders enabled.',
      'success'
    );
  }, [remindersEnabled, lang, showToast]);

  const handleSendTestNotification = () => {
    setNotifStatusMsg(null);
    const perm = getNotificationPermission();
    setNotifPerm(perm);
    if (perm !== 'granted') {
      setNotifStatusMsg(
        lang === 'ta'
          ? 'சோதனை அறிவிப்பை அனுப்ப முதலில் உலாவி அனுமதியை வழங்கவும்.'
          : 'Notification permission must be granted before sending a test notification.'
      );
      return;
    }
    try {
      new Notification(
        lang === 'ta' ? 'EverydayHub சோதனை நினைவூட்டல்' : 'EverydayHub Test Reminder',
        {
          body:
            lang === 'ta'
              ? 'உங்கள் மாதவிடாய் நினைவூட்டல் அறிவிப்புகள் சரியாகச் செயல்படுகின்றன.'
              : 'Your browser notifications are configured and working on this device.',
        }
      );
      showToast(
        lang === 'ta' ? 'சோதனை அறிவிப்பு அனுப்பப்பட்டது.' : 'Test notification sent.',
        'success'
      );
    } catch {
      setNotifStatusMsg(
        lang === 'ta'
          ? 'இந்த உலாவிச் சாளரத்தில் அறிவிப்பைக் காட்ட முடியவில்லை.'
          : 'This browser view prevented showing the notification popup.'
      );
    }
  };

  const navigateMonth = (delta: number) => {
    const dt = new Date(Date.UTC(viewYear, viewMonth - 1 + delta, 1));
    setViewYear(dt.getUTCFullYear());
    setViewMonth(dt.getUTCMonth() + 1);
  };

  const jumpToToday = () => {
    setViewYear(todayParts.y);
    setViewMonth(todayParts.m);
  };

  const handleCalendarDayClick = (iso: string) => {
    if (iso > todayIso) {
      showToast(
        lang === 'ta'
          ? 'எதிர்காலத் தேதியைப் பதிவாகச் சேர்க்க முடியாது.'
          : 'Future dates cannot be logged as an actual start date.',
        'info'
      );
      return;
    }
    setFormStartDate(iso);
    setFormError(null);
    showToast(
      lang === 'ta'
        ? `${formatDisplayDate(iso, lang, maskDates)} படிவத்தில் தேர்ந்தெடுக்கப்பட்டது.`
        : `Selected ${formatDisplayDate(iso, lang, maskDates)} in the log form.`,
      'info'
    );
  };

  const weekdays = lang === 'ta' ? WEEKDAYS_TA : WEEKDAYS_EN;

  const animProps = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <div className="space-y-6">
      {/* Privacy Control & Storage Consent Strip */}
      <motion.div
        {...animProps}
        className="rounded-2xl border border-violet-200/80 bg-gradient-to-br from-violet-50/90 via-white to-rose-50/70 p-4 sm:p-5 dark:border-violet-900/60 dark:from-violet-950/30 dark:via-slate-900 dark:to-rose-950/20"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300">
              <Lock className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {lang === 'ta'
                    ? 'தனிப்பட்ட சுழற்சித் தரவு — உங்கள் சாதனத்தில் மட்டுமே'
                    : 'Private Cycle Space — Device-Only'}
                </h2>
                <span className="text-xs font-medium text-violet-700 dark:text-violet-300">
                  {consentToStore
                    ? lang === 'ta'
                      ? '• இந்த உலாவியில் சேமிக்கப்படுகிறது'
                      : '• Saved locally with consent'
                    : lang === 'ta'
                    ? '• அமர்வு மட்டும் (சேமிக்கப்படவில்லை)'
                    : '• Session-only (not saved yet)'}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {lang === 'ta'
                  ? 'உங்கள் சுழற்சி விவரங்கள் எந்த சர்வருக்கும் அனுப்பப்படாது, பகிரப்படாது. உலாவியின் localStorage-இல் சேமிப்பதா என்பதை நீங்களே தேர்வு செய்யலாம் (இது உங்கள் சாதன உலாவியில் மட்டுமே இருக்கும்; கிளவுட் காப்புப்பிரதி அல்லது வன்பொருள் குறியாக்கம் கிடையாது).'
                  : 'Your records stay strictly in this browser—never uploaded, shared, or sold. Choose below whether to keep entries in browser localStorage (local-only, not cloud-backed-up or encrypted at OS level; avoid saving on shared devices).'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setMaskDates((v) => !v)}
              aria-pressed={maskDates}
              className="border-violet-200 bg-white/90 text-slate-700 hover:bg-violet-50 dark:border-violet-800 dark:bg-slate-900 dark:text-slate-200"
            >
              {maskDates ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              <span>
                {maskDates
                  ? lang === 'ta'
                    ? 'தேதிகளைக் காட்டு'
                    : 'Show Dates'
                  : lang === 'ta'
                  ? 'தேதிகளை மறை'
                  : 'Hide Dates'}
              </span>
            </Button>

            {records.length > 0 || consentToStore ? (
              confirmClearAll ? (
                <div className="flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1 dark:border-rose-800 dark:bg-rose-950/50">
                  <span className="text-xs font-medium text-rose-800 dark:text-rose-200">
                    {lang === 'ta' ? 'உறுதிப்படுத்தவும்?' : 'Delete all?'}
                  </span>
                  <button
                    type="button"
                    onClick={handleDeleteAllData}
                    className="rounded px-2 py-1 text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
                  >
                    {lang === 'ta' ? 'ஆம், நீக்கு' : 'Yes, Delete'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(false)}
                    className="rounded px-2 py-1 text-xs font-medium text-slate-600 hover:bg-white dark:text-slate-300 cursor-pointer"
                  >
                    {lang === 'ta' ? 'ரத்து' : 'Cancel'}
                  </button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmClearAll(true)}
                  className="border-rose-200 bg-white/90 text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>{lang === 'ta' ? 'அனைத்தையும் நீக்கு' : 'Delete All Data'}</span>
                </Button>
              )
            ) : null}
          </div>
        </div>

        {/* Explicit local storage consent checkbox */}
        <label className="mt-3.5 flex cursor-pointer items-center gap-2.5 rounded-xl border border-violet-200/70 bg-white/80 px-3.5 py-2.5 text-xs text-slate-700 transition-colors hover:bg-white dark:border-violet-800/60 dark:bg-slate-900/70 dark:text-slate-200">
          <input
            type="checkbox"
            checked={consentToStore}
            onChange={(e) => {
              const checked = e.target.checked;
              setConsentToStore(checked);
              showToast(
                checked
                  ? lang === 'ta'
                    ? 'தனியுரிமைச் சேமிப்பு இயக்கப்பட்டது (இந்த உலாவியில் மட்டும்).'
                    : 'Private browser storage enabled for this device.'
                  : lang === 'ta'
                  ? 'உலாவி சேமிப்பு நிறுத்தப்பட்டு சேமித்த தரவு நீக்கப்பட்டது.'
                  : 'Browser storage disabled and saved copy cleared.',
                'info'
              );
            }}
            className="h-4 w-4 rounded border-violet-300 text-violet-600 focus:ring-violet-500"
          />
          <ShieldCheck className="h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400" />
          <span>
            {lang === 'ta'
              ? 'எனது சுழற்சிப் பதிவுகளை இந்த உலாவியில் மட்டும் சேமிக்க ஒப்புக்கொள்கிறேன் (சர்வரில் அல்ல).'
              : 'Save my cycle records privately in this browser (required to keep history after closing this tab).'}
          </span>
        </label>
      </motion.div>

      {/* Summary Overview Dashboard */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-violet-200/80 bg-white/95 dark:border-violet-900/60 dark:bg-slate-900">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs font-medium text-violet-700 dark:text-violet-300">
              <span>{lang === 'ta' ? 'அடுத்த மதிப்பீட்டு தேதி' : 'Estimated Next Period'}</span>
              <Sparkles className="h-4 w-4 text-violet-500" />
            </div>
            <div className="mt-2 text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              {summary.hasData
                ? formatDisplayDate(summary.nextUpcomingEstimatedStart, lang, maskDates)
                : lang === 'ta'
                ? 'தகவல் தேவை'
                : 'Add Start Date'}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {summary.hasData
                ? lang === 'ta'
                  ? `மதிப்பீடு: ${formatDisplayDate(summary.nextEstimatedEnd, lang, maskDates)} வரை`
                  : `Est. window ends ${formatDisplayDate(summary.nextEstimatedEnd, lang, maskDates)}`
                : lang === 'ta'
                ? 'கணிக்க கடைசித் தேதியை உள்ளிடவும்'
                : 'Log your last period below to estimate'}
            </p>
          </CardContent>
        </Card>

        <Card className="border-rose-200/80 bg-gradient-to-br from-rose-50/75 to-white dark:border-rose-900/50 dark:from-rose-950/25 dark:to-slate-900">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs font-medium text-rose-700 dark:text-rose-300">
              <span>{lang === 'ta' ? 'மீதமுள்ள நாட்கள்' : 'Days Remaining'}</span>
              <CalendarHeart className="h-4 w-4 text-rose-500" />
            </div>
            <div className="mt-2 text-2xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-white">
              {!summary.hasData ? (
                '—'
              ) : summary.isInConfirmedPeriod ? (
                <span className="text-lg text-rose-700 dark:text-rose-300">
                  {lang === 'ta' ? 'மாதவிடாய் நாட்கள்' : 'Period Active'}
                </span>
              ) : summary.isPastDueEstimate ? (
                <span className="text-lg text-violet-800 dark:text-violet-300">
                  {lang === 'ta'
                    ? `${summary.daysPastDue} நாட்கள் தாமதம்`
                    : `${summary.daysPastDue}d past est.`}
                </span>
              ) : summary.daysRemainingUpcoming === 0 ? (
                <span className="text-lg text-rose-700 dark:text-rose-300">
                  {lang === 'ta' ? 'இன்று (மதிப்பீடு)' : 'Today (Est.)'}
                </span>
              ) : (
                <>
                  {summary.daysRemainingUpcoming}{' '}
                  <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    {lang === 'ta' ? 'நாட்கள்' : summary.daysRemainingUpcoming === 1 ? 'day' : 'days'}
                  </span>
                </>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {summary.isPastDueEstimate
                ? lang === 'ta'
                  ? `அடுத்த சுழற்சி மதிப்பீடு: ${summary.daysRemainingUpcoming} நாட்கள்`
                  : `Next projected cycle in ${summary.daysRemainingUpcoming} days`
                : lang === 'ta'
                ? 'உங்கள் சுழற்சிக்கு ஏற்ப மாறலாம்'
                : 'Estimate based on configured cycle'}
            </p>
          </CardContent>
        </Card>

        <Card className="border-violet-200/70 bg-white/95 dark:border-slate-800 dark:bg-slate-900">
          <CardContent className="p-4 sm:p-5">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {lang === 'ta' ? 'தற்போதைய சுழற்சி நாள்' : 'Current Cycle Day'}
            </div>
            <div className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {summary.currentCycleDay !== null ? (
                <>
                  {lang === 'ta' ? `நாள் ${summary.currentCycleDay}` : `Day ${summary.currentCycleDay}`}
                </>
              ) : (
                '—'
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {lang === 'ta'
                ? `சுழற்சி: ${cycleLength} நாட்கள் • அளவு: ${periodDuration} நாட்கள்`
                : `Cycle: ${cycleLength}d • Duration: ${periodDuration}d`}
            </p>
          </CardContent>
        </Card>

        <Card className="border-violet-200/70 bg-white/95 dark:border-slate-800 dark:bg-slate-900">
          <CardContent className="p-4 sm:p-5">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {lang === 'ta' ? 'நினைவூட்டல் நிலை' : 'Reminder Status'}
            </div>
            <div className="mt-2 flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              {remindersAreTrulyActive ? (
                <>
                  <Bell className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                  <span className="text-violet-700 dark:text-violet-300">
                    {lang === 'ta' ? 'செயலில் உள்ளது' : 'Active'}
                  </span>
                </>
              ) : (
                <>
                  <BellOff className="h-4 w-4 text-slate-400" />
                  <span className="text-slate-600 dark:text-slate-300">
                    {lang === 'ta' ? 'செயலில் இல்லை' : 'Inactive'}
                  </span>
                </>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {remindersAreTrulyActive && reminderTriggerIso
                ? lang === 'ta'
                  ? `மதிப்பீட்டு நினைவூட்டல்: ${formatDisplayDate(reminderTriggerIso, lang, maskDates)}`
                  : `Est. alert on ${formatDisplayDate(reminderTriggerIso, lang, maskDates)}`
                : notifPerm === 'denied'
                ? lang === 'ta'
                  ? 'உலாவி அனுமதி தடுக்கப்பட்டுள்ளது'
                  : 'Browser notification blocked'
                : lang === 'ta'
                ? 'அறிவிப்பு அனுமதி தேவை'
                : 'Requires browser permission'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Past-Due Update Prompt when Primary Estimate Has Passed */}
      {summary.hasData && summary.isPastDueEstimate && (
        <div className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50/75 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-rose-900/50 dark:bg-rose-950/30">
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-rose-900 dark:text-rose-100">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-rose-600 dark:text-rose-400" />
            <span>
              {lang === 'ta'
                ? `கணிக்கப்பட்ட தேதி (${formatDisplayDate(summary.primaryEstimatedStart, lang, maskDates)}) கடந்து ${summary.daysPastDue} நாட்கள் ஆகிறது. இந்த மாதத்தின் உண்மையான தொடக்கத் தேதியை உள்ளிட்டு கணிப்பைப் புதுப்பிக்கவும்.`
                : `Your estimated start date (${formatDisplayDate(summary.primaryEstimatedStart, lang, maskDates)}) passed ${summary.daysPastDue} day${summary.daysPastDue === 1 ? '' : 's'} ago. Update your actual start date once your period begins to recalculate.`}
            </span>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={() => handleSavePeriodRecord(todayIso)}
            className="shrink-0 bg-rose-600 text-white hover:bg-rose-700"
          >
            <Check className="h-4 w-4" />
            <span>
              {lang === 'ta' ? 'இன்றே தொடங்கியதாகப் பதிவு செய்' : 'Log Today as Start Date'}
            </span>
          </Button>
        </div>
      )}

      {/* Main Responsive Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Calendar & Period Entry Form */}
        <div className="space-y-6 lg:col-span-7">
          {/* Interactive Monthly Calendar */}
          <Card className="overflow-hidden border-violet-200/80 bg-white/95 dark:border-slate-800 dark:bg-slate-900">
            <CardContent className="p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    {formatMonthTitle(viewYear, viewMonth, lang)}
                  </h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => navigateMonth(-1)}
                    aria-label={lang === 'ta' ? 'முந்தைய மாதம்' : 'Previous month'}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={jumpToToday}>
                    {lang === 'ta' ? 'இன்று' : 'Today'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => navigateMonth(1)}
                    aria-label={lang === 'ta' ? 'அடுத்த மாதம்' : 'Next month'}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Legend */}
              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 rounded-sm border border-rose-300 bg-rose-200 dark:border-rose-700 dark:bg-rose-800/80" />
                  <span>{lang === 'ta' ? 'பதிவு செய்த நாட்கள்' : 'Confirmed Period'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 rounded-sm border border-dashed border-violet-500 bg-violet-100 dark:border-violet-500 dark:bg-violet-900/60" />
                  <span>{lang === 'ta' ? 'கணிக்கப்பட்ட நாட்கள் (மதிப்பீடு)' : 'Estimated Period'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 rounded-sm ring-2 ring-violet-600" />
                  <span>{lang === 'ta' ? 'இன்று' : 'Today'}</span>
                </div>
              </div>

              {/* Weekday Headers */}
              <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
                {weekdays.map((wd) => (
                  <div key={wd} className="py-1">
                    {wd}
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${viewYear}-${viewMonth}`}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="mt-1.5 grid grid-cols-7 gap-1.5"
                >
                  {calendarCells.map((cell) => {
                    const isMaskedHighlight =
                      maskDates && (cell.isConfirmedPeriod || cell.isEstimatedPeriod);

                    let cellClass =
                      'border border-transparent bg-slate-50/70 text-slate-700 hover:border-violet-300 hover:bg-violet-50/60 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:bg-slate-800';

                    if (!cell.inCurrentMonth) {
                      cellClass =
                        'border border-transparent bg-transparent text-slate-300 hover:bg-slate-50 dark:text-slate-600 dark:hover:bg-slate-800/40';
                    }

                    if (!isMaskedHighlight && cell.isConfirmedPeriod) {
                      cellClass =
                        'border border-rose-300 bg-rose-200/85 font-semibold text-rose-950 hover:bg-rose-200 dark:border-rose-700 dark:bg-rose-900/55 dark:text-rose-100';
                    } else if (!isMaskedHighlight && cell.isEstimatedPeriod) {
                      cellClass =
                        'border border-dashed border-violet-400 bg-violet-100/75 font-medium text-violet-950 hover:bg-violet-100 dark:border-violet-600 dark:bg-violet-950/50 dark:text-violet-100';
                    }

                    const todayRing = cell.isToday
                      ? 'ring-2 ring-violet-600 ring-offset-1 dark:ring-violet-400 dark:ring-offset-slate-900'
                      : '';

                    return (
                      <button
                        key={cell.iso}
                        type="button"
                        onClick={() => handleCalendarDayClick(cell.iso)}
                        title={
                          maskDates
                            ? undefined
                            : `${cell.iso}${
                                cell.isConfirmedPeriod
                                  ? lang === 'ta'
                                    ? ' — பதிவு செய்த மாதவிடாய்'
                                    : ' — Confirmed period'
                                  : cell.isEstimatedPeriod
                                  ? lang === 'ta'
                                    ? ' — கணிக்கப்பட்ட மாதவிடாய் (மதிப்பீடு)'
                                    : ' — Estimated period (estimate)'
                                  : ''
                              }`
                        }
                        className={`relative flex h-11 sm:h-12 flex-col items-center justify-center rounded-xl text-xs sm:text-sm transition-colors cursor-pointer ${cellClass} ${todayRing}`}
                      >
                        <span>{cell.day}</span>
                        {!isMaskedHighlight && cell.isConfirmedPeriod && (
                          <span
                            className="mt-0.5 h-1.5 w-1.5 rounded-full bg-rose-600 dark:bg-rose-300"
                            aria-hidden="true"
                          />
                        )}
                        {!isMaskedHighlight && !cell.isConfirmedPeriod && cell.isEstimatedStart && (
                          <span
                            className="mt-0.5 h-1.5 w-1.5 rounded-full bg-violet-600 dark:bg-violet-300"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </motion.div>
              </AnimatePresence>

              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ta'
                  ? 'குறிப்பு: காலண்டரில் எந்தவொரு கடந்த/இன்றைய தேதியையும் தட்டி விரைவாகப் பதிவு செய்யலாம்.'
                  : 'Tip: Tap any past or current date on the calendar to select it in the log form below.'}
              </p>
            </CardContent>
          </Card>

          {/* Log / Update Monthly Period & Cycle Settings */}
          <Card className="border-rose-200/75 bg-white/95 dark:border-slate-800 dark:bg-slate-900">
            <CardContent className="p-4 sm:p-6 space-y-5">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  {lang === 'ta'
                    ? 'மாதவிடாய் தொடக்கத் தேதி & சுழற்சி அமைப்பு'
                    : 'Log Period Date & Cycle Settings'}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'ta'
                    ? 'ஒவ்வொரு மாதமும் உண்மையான தொடக்கத் தேதியை இங்கே உள்ளிடும்போது அடுத்த கணிப்புகள் தானாகப் புதுப்பிக்கப்படும்.'
                    : 'Log your last period or update this month’s actual start date to recalculate predictions automatically.'}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="pt-start-date">
                    {lang === 'ta' ? 'தொடக்கத் தேதி' : 'Period Start Date'}
                  </Label>
                  <Input
                    id="pt-start-date"
                    type="date"
                    max={todayIso}
                    value={formStartDate}
                    onChange={(e) => {
                      setFormStartDate(e.target.value);
                      setFormError(null);
                    }}
                  />
                </div>

                <div>
                  <Label htmlFor="pt-cycle-len">
                    {lang === 'ta'
                      ? `சராசரி சுழற்சி (${MIN_CYCLE_LENGTH}–${MAX_CYCLE_LENGTH} நா)`
                      : `Cycle Length (${MIN_CYCLE_LENGTH}–${MAX_CYCLE_LENGTH}d)`}
                  </Label>
                  <Input
                    id="pt-cycle-len"
                    type="number"
                    min={MIN_CYCLE_LENGTH}
                    max={MAX_CYCLE_LENGTH}
                    value={formCycleLength}
                    onChange={(e) => {
                      setFormCycleLength(e.target.value);
                      setFormError(null);
                    }}
                  />
                </div>

                <div>
                  <Label htmlFor="pt-duration">
                    {lang === 'ta'
                      ? `மாதவிடாய் நாட்கள் (${MIN_PERIOD_DURATION}–${MAX_PERIOD_DURATION} நா)`
                      : `Period Duration (${MIN_PERIOD_DURATION}–${MAX_PERIOD_DURATION}d)`}
                  </Label>
                  <Input
                    id="pt-duration"
                    type="number"
                    min={MIN_PERIOD_DURATION}
                    max={MAX_PERIOD_DURATION}
                    value={formDuration}
                    onChange={(e) => {
                      setFormDuration(e.target.value);
                      setFormError(null);
                    }}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="pt-note">
                  {lang === 'ta'
                    ? 'தனிப்பட்ட குறிப்பு (விருப்பம் — அறிகுறிகள்/மனநிலை)'
                    : 'Optional Private Note (symptoms, flow, mood)'}
                </Label>
                <Input
                  id="pt-note"
                  type="text"
                  maxLength={120}
                  placeholder={
                    lang === 'ta'
                      ? 'எ.கா. முதல் நாள் லேசான வலி'
                      : 'e.g. mild cramps on day 1'
                  }
                  value={formNote}
                  onChange={(e) => setFormNote(e.target.value)}
                />
              </div>

              {formError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="flex flex-wrap gap-2.5">
                <Button
                  type="button"
                  onClick={() => handleSavePeriodRecord()}
                  className="bg-violet-600 text-white hover:bg-violet-700 dark:bg-violet-600 dark:hover:bg-violet-500"
                >
                  <Plus className="h-4 w-4" />
                  <span>
                    {records.some((r) => r.startDate === formStartDate)
                      ? lang === 'ta'
                        ? 'இந்தப் பதிவைப் புதுப்பி'
                        : 'Update This Start Date'
                      : lang === 'ta'
                      ? 'தொடக்கத் தேதியைப் பதிவு செய்'
                      : 'Log Period Start Date'}
                  </span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleSavePeriodRecord(todayIso)}
                  className="border-rose-200 text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/40"
                >
                  <CalendarHeart className="h-4 w-4" />
                  <span>
                    {lang === 'ta' ? 'இன்று தொடங்கியது' : 'Started Today'}
                  </span>
                </Button>

                {summary.hasData && (
                  <Button type="button" variant="outline" onClick={handleApplyCycleSettings}>
                    <span>
                      {lang === 'ta' ? 'சுழற்சி நீளத்தை மட்டும் சேமி' : 'Update Cycle Settings Only'}
                    </span>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Reminders & Previous Cycle Records */}
        <div className="space-y-6 lg:col-span-5">
          {/* Reminders Panel */}
          <Card className="border-violet-200/80 bg-gradient-to-b from-violet-50/50 to-white dark:border-slate-800 dark:from-violet-950/20 dark:to-slate-900">
            <CardContent className="p-4 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    {lang === 'ta' ? 'நினைவூட்டல்கள் & அறிவிப்புகள்' : 'Cycle Reminders'}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'ta'
                      ? 'கணிக்கப்பட்ட தேதிக்கு முன்பு உலாவி அறிவிப்பைப் பெறுங்கள்.'
                      : 'Get a browser notification before your estimated start date.'}
                  </p>
                </div>

                <Button
                  type="button"
                  size="sm"
                  onClick={handleToggleReminders}
                  variant={remindersEnabled ? 'default' : 'outline'}
                  className={
                    remindersEnabled
                      ? 'bg-violet-600 text-white hover:bg-violet-700'
                      : 'border-violet-300 text-violet-700 hover:bg-violet-50 dark:border-violet-700 dark:text-violet-300'
                  }
                >
                  {remindersEnabled ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
                  <span>
                    {remindersEnabled
                      ? lang === 'ta'
                        ? 'இயக்கப்பட்டது'
                        : 'Disable'
                      : lang === 'ta'
                      ? 'நினைவூட்டலை இயக்கு'
                      : 'Enable'}
                  </span>
                </Button>
              </div>

              {/* Lead Time Selector */}
              <div>
                <Label htmlFor="pt-reminder-days">
                  {lang === 'ta'
                    ? 'கணிக்கப்பட்ட தேதிக்கு எத்தனை நாட்கள் முன்பு?'
                    : 'Remind me before estimated start'}
                </Label>
                <div className="mt-1.5 grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {REMINDER_OPTIONS.map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setReminderDaysBefore(days)}
                      className={`h-9 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                        reminderDaysBefore === days
                          ? 'border-violet-600 bg-violet-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-violet-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {days === 0
                        ? lang === 'ta'
                          ? 'அன்றே'
                          : 'On day'
                        : lang === 'ta'
                        ? `${days} நா`
                        : `${days}d`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Honest Permission & Active Status Box */}
              <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3.5 text-xs space-y-2 dark:border-slate-800 dark:bg-slate-950/60">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {lang === 'ta' ? 'உலாவி அனுமதி நிலை' : 'Browser Permission'}
                  </span>
                  <span
                    className={`font-semibold ${
                      notifPerm === 'granted'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : notifPerm === 'denied'
                        ? 'text-rose-700 dark:text-rose-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {notifPerm === 'granted'
                      ? lang === 'ta'
                        ? 'அனுமதிக்கப்பட்டது (Granted)'
                        : 'Granted'
                      : notifPerm === 'denied'
                      ? lang === 'ta'
                        ? 'மறுக்கப்பட்டது (Blocked)'
                        : 'Blocked'
                      : notifPerm === 'unsupported'
                      ? lang === 'ta'
                        ? 'ஆதரிக்கப்படவில்லை'
                        : 'Not Supported'
                      : lang === 'ta'
                      ? 'கேட்கப்படவில்லை'
                      : 'Not Yet Granted'}
                  </span>
                </div>

                <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                  {notifPerm === 'granted' && remindersEnabled
                    ? summary.hasData && reminderTriggerIso
                      ? lang === 'ta'
                        ? `நினைவூட்டல் செயலில் உள்ளது. மதிப்பீட்டு தேதிக்கு ${reminderDaysBefore} நாட்கள் முன் (${formatDisplayDate(reminderTriggerIso, lang, maskDates)}), நீங்கள் இந்தத் தளத்தைத் திறக்கும்போது அறிவிப்பு காட்டப்படும்.`
                        : `Reminders are active. Starting ${formatDisplayDate(reminderTriggerIso, lang, maskDates)} (${reminderDaysBefore} day${reminderDaysBefore === 1 ? '' : 's'} before your estimated date), you will receive an alert when EverydayHub is open.`
                      : lang === 'ta'
                      ? 'அனுமதி வழங்கப்பட்டது. நினைவூட்டலைத் திட்டமிட முதலில் ஒரு தொடக்கத் தேதியைப் பதிவு செய்யுங்கள்.'
                      : 'Notifications are permitted. Log a period start date so we know when to notify you.'
                    : notifPerm === 'denied'
                    ? lang === 'ta'
                      ? 'உலாவி அறிவிப்புகள் தடுக்கப்பட்டுள்ளன; எனவே நினைவூட்டல்கள் இப்போது செயலில் இல்லை. உலாவியின் Site Settings → Notifications-இல் அனுமதி வழங்கவும்.'
                      : 'Browser notifications are blocked, so reminders are NOT active. Allow notifications for this site in your browser settings to activate them.'
                    : notifPerm === 'unsupported'
                    ? lang === 'ta'
                      ? 'உங்கள் உலாவி Web Notifications API-ஐ ஆதரிக்காததால் நினைவூட்டல் அறிவிப்புகளை அனுப்ப முடியாது.'
                      : 'Web Notifications are unavailable in this browser; reminders remain inactive.'
                    : lang === 'ta'
                    ? 'இயக்கு பொத்தானை அழுத்தும்போது உங்கள் உலாவி அறிவிப்பு அனுமதியைக் கேட்கும். அனுமதி கிடைத்த பிறகே நினைவூட்டல்கள் செயலில் வரும்; சர்வர் இல்லாததால் தளம் திறந்திருக்கும்போது மட்டுமே அறிவிப்பு தோன்றும்.'
                    : 'Enabling reminders requests your browser’s Notification permission. Reminders only become active once granted, and fire on this device while EverydayHub is open (no external server tracking).'}
                </p>

                {notifStatusMsg && (
                  <p className="font-medium text-rose-700 dark:text-rose-300">{notifStatusMsg}</p>
                )}

                {notifPerm === 'granted' && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleSendTestNotification}
                    className="w-full"
                  >
                    <Bell className="h-3.5 w-3.5" />
                    <span>
                      {lang === 'ta' ? 'சோதனை அறிவிப்பை அனுப்பு' : 'Send Test Notification'}
                    </span>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Previous Cycle Records History */}
          <Card className="border-violet-200/80 bg-white/95 dark:border-slate-800 dark:bg-slate-900">
            <CardContent className="p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    {lang === 'ta' ? 'முந்தைய சுழற்சிப் பதிவுகள்' : 'Previous Cycle Records'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'ta'
                      ? `மொத்தப் பதிவுகள்: ${summary.history.length}`
                      : `${summary.history.length} recorded ${summary.history.length === 1 ? 'cycle' : 'cycles'}`}
                  </p>
                </div>

                {summary.averageObservedCycleLength !== null &&
                  summary.averageObservedCycleLength !== cycleLength && (
                    <button
                      type="button"
                      onClick={() => {
                        const clamped = clampCycleLength(summary.averageObservedCycleLength!);
                        setCycleLength(clamped);
                        setFormCycleLength(String(clamped));
                        showToast(
                          lang === 'ta'
                            ? `உங்கள் உண்மையான சராசரி (${clamped} நாட்கள்) பயன்படுத்தப்பட்டது.`
                            : `Updated cycle length to your observed average (${clamped} days).`,
                          'success'
                        );
                      }}
                      className="rounded-lg border border-violet-200 bg-violet-50 px-2.5 py-1.5 text-xs font-medium text-violet-800 hover:bg-violet-100 dark:border-violet-800 dark:bg-violet-950/50 dark:text-violet-200 cursor-pointer"
                    >
                      {lang === 'ta'
                        ? `சராசரி ${summary.averageObservedCycleLength} நாட்கள் பயன்படுத்து`
                        : `Use ${summary.averageObservedCycleLength}d observed avg`}
                    </button>
                  )}
              </div>

              {summary.history.length === 0 ? (
                <div className="rounded-xl border border-dashed border-violet-200 bg-violet-50/40 p-6 text-center dark:border-slate-700 dark:bg-slate-800/40">
                  <CalendarHeart className="mx-auto h-7 w-7 text-rose-400" />
                  <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                    {lang === 'ta'
                      ? 'இன்னும் எந்த சுழற்சிப் பதிவும் இல்லை'
                      : 'No cycle records logged yet'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'ta'
                      ? 'உங்கள் கடைசி மாதவிடாய் தொடக்கத் தேதியை உள்ளிட்டு கணிப்பைத் தொடங்குங்கள்.'
                      : 'Enter your last menstrual period start date to view calendar highlights and estimates.'}
                  </p>
                </div>
              ) : (
                <div className="max-h-80 space-y-2.5 overflow-y-auto pr-1">
                  {summary.history.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-rose-100 bg-rose-50/45 px-3.5 py-3 dark:border-slate-800 dark:bg-slate-800/60"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                          <span>{formatDisplayDate(entry.startDate, lang, maskDates)}</span>
                          <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                            → {formatDisplayDate(entry.endDate, lang, maskDates)}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
                          <span>
                            {lang === 'ta'
                              ? `அளவு: ${entry.durationDays} நாட்கள்`
                              : `Duration: ${entry.durationDays} days`}
                          </span>
                          {entry.observedCycleDays !== null && (
                            <span className="font-medium text-violet-700 dark:text-violet-300">
                              {lang === 'ta'
                                ? `சுழற்சி இடைவெளி: ${entry.observedCycleDays} நாட்கள்`
                                : `Cycle length: ${entry.observedCycleDays} days`}
                            </span>
                          )}
                        </div>
                        {entry.note && (
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {maskDates ? '••••••' : entry.note}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteRecord(entry.id)}
                        aria-label={lang === 'ta' ? 'பதிவை நீக்கு' : 'Delete record'}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-100 hover:text-rose-700 dark:hover:bg-rose-950/60 dark:hover:text-rose-300 cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Accuracy Notice & Non-Medical Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-slate-200/90 bg-white/85 p-4 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400" />
        <div className="space-y-1">
          <p className="font-semibold text-slate-800 dark:text-slate-100">
            {lang === 'ta'
              ? 'கணிப்புத் துல்லியம் & மருத்துவ அறிவிப்பு'
              : 'Estimates Only — Not Medical Advice'}
          </p>
          <p>
            {lang === 'ta'
              ? 'காட்டப்படும் அனைத்து எதிர்காலத் தேதிகளும் நீங்கள் உள்ளிட்ட சராசரி சுழற்சி நீளத்தின் அடிப்படையிலான தோராய மதிப்பீடுகள் மட்டுமே; உறுதியான கணிப்புகள் அல்ல. இயற்கையாகவே மாதவிடாய் சுழற்சிகள் மன அழுத்தம், உடல்நலம் மற்றும் வாழ்க்கை முறை மாற்றங்களால் மாறுபடலாம். இந்தக் கருவி மருத்துவ ஆலோசனையோ நோயறிதலோ அல்ல — உடல்நலம் சார்ந்த சந்தேகங்களுக்கு மருத்துவரை அணுகவும்.'
              : 'All upcoming dates shown here are estimates based on your entered cycle length, not guaranteed predictions—menstrual cycles naturally vary from month to month. This feature is for personal organization only and does not provide medical diagnosis or medical advice. Consult a qualified healthcare professional for medical concerns.'}
          </p>
        </div>
      </div>
    </div>
  );
}
