export interface CycleRecord {
  id: string;
  startDate: string; // YYYY-MM-DD
  durationDays: number;
  note?: string;
}

export interface CycleHistoryEntry extends CycleRecord {
  observedCycleDays: number | null;
  endDate: string;
}

export interface CycleSummary {
  hasData: boolean;
  latestRecord: CycleRecord | null;
  primaryEstimatedStart: string | null;
  nextUpcomingEstimatedStart: string | null;
  nextEstimatedEnd: string | null;
  daysRemainingPrimary: number | null;
  daysRemainingUpcoming: number | null;
  isPastDueEstimate: boolean;
  daysPastDue: number;
  currentCycleDay: number | null;
  isInConfirmedPeriod: boolean;
  averageObservedCycleLength: number | null;
  confirmedDates: Set<string>;
  estimatedDates: Set<string>;
  history: CycleHistoryEntry[];
}

export interface CalendarCell {
  iso: string;
  day: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  isConfirmedPeriod: boolean;
  isEstimatedPeriod: boolean;
  isEstimatedStart: boolean;
}

export const MIN_CYCLE_LENGTH = 18;
export const MAX_CYCLE_LENGTH = 60;
export const DEFAULT_CYCLE_LENGTH = 28;
export const MIN_PERIOD_DURATION = 1;
export const MAX_PERIOD_DURATION = 14;
export const DEFAULT_PERIOD_DURATION = 5;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(year: number, month1to12: number): number {
  if (month1to12 === 2) return isLeapYear(year) ? 29 : 28;
  if ([4, 6, 9, 11].includes(month1to12)) return 30;
  return 31;
}

export function parseISODate(iso: string): { y: number; m: number; d: number } | null {
  if (typeof iso !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (m < 1 || m > 12) return null;
  const maxD = getDaysInMonth(y, m);
  if (d < 1 || d > maxD) return null;
  return { y, m, d };
}

export function formatISODate(y: number, m: number, d: number): string {
  const ys = String(y).padStart(4, '0');
  const ms = String(m).padStart(2, '0');
  const ds = String(d).padStart(2, '0');
  return `${ys}-${ms}-${ds}`;
}

export function getTodayISO(now: Date = new Date()): string {
  return formatISODate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function addDaysISO(iso: string, deltaDays: number): string {
  const parsed = parseISODate(iso);
  if (!parsed) return '';
  const dt = new Date(Date.UTC(parsed.y, parsed.m - 1, parsed.d + Math.trunc(deltaDays)));
  return formatISODate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

export function diffDaysISO(fromIso: string, toIso: string): number {
  const a = parseISODate(fromIso);
  const b = parseISODate(toIso);
  if (!a || !b) return 0;
  const msA = Date.UTC(a.y, a.m - 1, a.d);
  const msB = Date.UTC(b.y, b.m - 1, b.d);
  return Math.round((msB - msA) / 86_400_000);
}

export function clampCycleLength(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_CYCLE_LENGTH;
  return Math.max(MIN_CYCLE_LENGTH, Math.min(MAX_CYCLE_LENGTH, Math.round(value)));
}

export function clampPeriodDuration(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_PERIOD_DURATION;
  return Math.max(MIN_PERIOD_DURATION, Math.min(MAX_PERIOD_DURATION, Math.round(value)));
}

export function validatePeriodInput(params: {
  startDate: string;
  cycleLength: number;
  periodDuration: number;
  todayIso?: string;
}): { valid: boolean; reason?: 'missing-date' | 'invalid-date' | 'future-date' | 'cycle-range' | 'duration-range' } {
  if (!params.startDate || !params.startDate.trim()) {
    return { valid: false, reason: 'missing-date' };
  }
  if (!parseISODate(params.startDate)) {
    return { valid: false, reason: 'invalid-date' };
  }
  const today = params.todayIso || getTodayISO();
  if (diffDaysISO(today, params.startDate) > 0) {
    return { valid: false, reason: 'future-date' };
  }
  if (
    !Number.isFinite(params.cycleLength) ||
    params.cycleLength < MIN_CYCLE_LENGTH ||
    params.cycleLength > MAX_CYCLE_LENGTH
  ) {
    return { valid: false, reason: 'cycle-range' };
  }
  if (
    !Number.isFinite(params.periodDuration) ||
    params.periodDuration < MIN_PERIOD_DURATION ||
    params.periodDuration > MAX_PERIOD_DURATION
  ) {
    return { valid: false, reason: 'duration-range' };
  }
  return { valid: true };
}

export function computeCycleSummary(params: {
  records: CycleRecord[];
  cycleLength: number;
  periodDuration: number;
  todayIso?: string;
}): CycleSummary {
  const todayIso = params.todayIso && parseISODate(params.todayIso) ? params.todayIso : getTodayISO();
  const safeCycleLen = clampCycleLength(params.cycleLength);
  const safeDuration = clampPeriodDuration(params.periodDuration);

  const validRecords = params.records
    .filter((r) => Boolean(parseISODate(r.startDate)))
    .map((r) => ({
      ...r,
      durationDays: clampPeriodDuration(r.durationDays || safeDuration),
    }))
    .sort((a, b) => diffDaysISO(b.startDate, a.startDate)); // ascending chronological

  if (validRecords.length === 0) {
    return {
      hasData: false,
      latestRecord: null,
      primaryEstimatedStart: null,
      nextUpcomingEstimatedStart: null,
      nextEstimatedEnd: null,
      daysRemainingPrimary: null,
      daysRemainingUpcoming: null,
      isPastDueEstimate: false,
      daysPastDue: 0,
      currentCycleDay: null,
      isInConfirmedPeriod: false,
      averageObservedCycleLength: null,
      confirmedDates: new Set<string>(),
      estimatedDates: new Set<string>(),
      history: [],
    };
  }

  const confirmedDates = new Set<string>();
  const historyAsc: CycleHistoryEntry[] = validRecords.map((rec, index) => {
    const dur = clampPeriodDuration(rec.durationDays);
    for (let d = 0; d < dur; d++) {
      confirmedDates.add(addDaysISO(rec.startDate, d));
    }
    const prev = index > 0 ? validRecords[index - 1] : null;
    const gap = prev ? diffDaysISO(prev.startDate, rec.startDate) : null;
    return {
      ...rec,
      observedCycleDays: gap && gap > 0 ? gap : null,
      endDate: addDaysISO(rec.startDate, dur - 1),
    };
  });

  const observedGaps = historyAsc
    .map((h) => h.observedCycleDays)
    .filter((g): g is number => typeof g === 'number' && g >= 14 && g <= 90);
  const averageObservedCycleLength =
    observedGaps.length > 0
      ? Math.round(observedGaps.reduce((acc, v) => acc + v, 0) / observedGaps.length)
      : null;

  const latestRecord = validRecords[validRecords.length - 1];
  const primaryEstimatedStart = addDaysISO(latestRecord.startDate, safeCycleLen);
  const daysRemainingPrimary = diffDaysISO(todayIso, primaryEstimatedStart);
  const isPastDueEstimate = daysRemainingPrimary < 0;
  const daysPastDue = isPastDueEstimate ? Math.abs(daysRemainingPrimary) : 0;

  // Next upcoming estimate >= todayIso (advancing by safeCycleLen if primary estimate has already passed)
  let cycleStep = 1;
  let nextUpcomingEstimatedStart = primaryEstimatedStart;
  while (diffDaysISO(todayIso, nextUpcomingEstimatedStart) < 0 && cycleStep < 24) {
    cycleStep += 1;
    nextUpcomingEstimatedStart = addDaysISO(latestRecord.startDate, cycleStep * safeCycleLen);
  }
  const daysRemainingUpcoming = diffDaysISO(todayIso, nextUpcomingEstimatedStart);
  const nextEstimatedEnd = addDaysISO(nextUpcomingEstimatedStart, safeDuration - 1);

  // Project up to 6 future cycles onto calendar (excluding dates already marked as confirmed)
  const estimatedDates = new Set<string>();
  for (let k = cycleStep; k < cycleStep + 6; k++) {
    const estStart = addDaysISO(latestRecord.startDate, k * safeCycleLen);
    for (let d = 0; d < safeDuration; d++) {
      const iso = addDaysISO(estStart, d);
      if (!confirmedDates.has(iso)) {
        estimatedDates.add(iso);
      }
    }
  }

  const diffFromLatest = diffDaysISO(latestRecord.startDate, todayIso);
  const currentCycleDay = diffFromLatest >= 0 ? diffFromLatest + 1 : null;
  const isInConfirmedPeriod = confirmedDates.has(todayIso);

  return {
    hasData: true,
    latestRecord,
    primaryEstimatedStart,
    nextUpcomingEstimatedStart,
    nextEstimatedEnd,
    daysRemainingPrimary,
    daysRemainingUpcoming,
    isPastDueEstimate,
    daysPastDue,
    currentCycleDay,
    isInConfirmedPeriod,
    averageObservedCycleLength,
    confirmedDates,
    estimatedDates,
    history: [...historyAsc].reverse(),
  };
}

export function getReminderTriggerDate(estimatedStartIso: string | null, daysBefore: number): string | null {
  if (!estimatedStartIso || !parseISODate(estimatedStartIso)) return null;
  const safeDays = Math.max(0, Math.min(14, Math.round(daysBefore)));
  return addDaysISO(estimatedStartIso, -safeDays);
}

export function buildMonthCalendarGrid(params: {
  year: number;
  month1to12: number;
  summary: CycleSummary;
  todayIso?: string;
}): CalendarCell[] {
  const { year, month1to12, summary } = params;
  const todayIso = params.todayIso && parseISODate(params.todayIso) ? params.todayIso : getTodayISO();

  const firstWeekday = new Date(Date.UTC(year, month1to12 - 1, 1)).getUTCDay(); // 0=Sun..6=Sat
  const daysInCurr = getDaysInMonth(year, month1to12);
  const totalCells = Math.ceil((firstWeekday + daysInCurr) / 7) * 7;

  const firstCellDate = addDaysISO(formatISODate(year, month1to12, 1), -firstWeekday);
  const estimatedStartSet = new Set<string>();
  if (summary.nextUpcomingEstimatedStart) {
    estimatedStartSet.add(summary.nextUpcomingEstimatedStart);
  }
  if (summary.primaryEstimatedStart) {
    estimatedStartSet.add(summary.primaryEstimatedStart);
  }

  const cells: CalendarCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const iso = addDaysISO(firstCellDate, i);
    const parsed = parseISODate(iso);
    if (!parsed) continue;
    cells.push({
      iso,
      day: parsed.d,
      inCurrentMonth: parsed.y === year && parsed.m === month1to12,
      isToday: iso === todayIso,
      isConfirmedPeriod: summary.confirmedDates.has(iso),
      isEstimatedPeriod: summary.estimatedDates.has(iso),
      isEstimatedStart: estimatedStartSet.has(iso),
    });
  }

  return cells;
}
