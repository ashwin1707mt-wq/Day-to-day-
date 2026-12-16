import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addDaysISO,
  buildMonthCalendarGrid,
  computeCycleSummary,
  diffDaysISO,
  getDaysInMonth,
  getReminderTriggerDate,
  isLeapYear,
  parseISODate,
  validatePeriodInput,
} from './periodCycle.ts';

test('handles leap years and month lengths accurately', () => {
  assert.equal(isLeapYear(2024), true);
  assert.equal(isLeapYear(2025), false);
  assert.equal(isLeapYear(2000), true);
  assert.equal(isLeapYear(1900), false);

  assert.equal(getDaysInMonth(2024, 2), 29);
  assert.equal(getDaysInMonth(2025, 2), 28);
  assert.equal(parseISODate('2024-02-29') !== null, true);
  assert.equal(parseISODate('2025-02-29'), null);
});

test('handles month and year transitions safely', () => {
  // Leap year transition across Feb 29
  assert.equal(addDaysISO('2024-02-28', 1), '2024-02-29');
  assert.equal(addDaysISO('2024-02-28', 2), '2024-03-01');
  // Non-leap year transition
  assert.equal(addDaysISO('2025-02-28', 1), '2025-03-01');
  // Year rollover
  assert.equal(addDaysISO('2026-12-20', 28), '2027-01-17');
  assert.equal(diffDaysISO('2026-12-20', '2027-01-17'), 28);
});

test('handles missing and invalid input safely', () => {
  const emptySummary = computeCycleSummary({
    records: [],
    cycleLength: 28,
    periodDuration: 5,
    todayIso: '2026-12-15',
  });
  assert.equal(emptySummary.hasData, false);
  assert.equal(emptySummary.primaryEstimatedStart, null);
  assert.equal(emptySummary.confirmedDates.size, 0);

  assert.deepEqual(
    validatePeriodInput({ startDate: '', cycleLength: 28, periodDuration: 5, todayIso: '2026-12-15' }),
    { valid: false, reason: 'missing-date' }
  );
  assert.deepEqual(
    validatePeriodInput({ startDate: '2025-02-29', cycleLength: 28, periodDuration: 5, todayIso: '2026-12-15' }),
    { valid: false, reason: 'invalid-date' }
  );
  assert.deepEqual(
    validatePeriodInput({ startDate: '2026-12-25', cycleLength: 28, periodDuration: 5, todayIso: '2026-12-15' }),
    { valid: false, reason: 'future-date' }
  );
});

test('calculates upcoming predictions, days remaining, and updates on new actual start date', () => {
  const initial = computeCycleSummary({
    records: [{ id: '1', startDate: '2026-11-25', durationDays: 5 }],
    cycleLength: 28,
    periodDuration: 5,
    todayIso: '2026-12-15',
  });

  assert.equal(initial.hasData, true);
  assert.equal(initial.primaryEstimatedStart, '2026-12-23');
  assert.equal(initial.daysRemainingPrimary, 8);
  assert.equal(initial.currentCycleDay, 21);
  assert.equal(initial.confirmedDates.has('2026-11-29'), true);
  assert.equal(initial.confirmedDates.has('2026-11-30'), false);
  assert.equal(initial.estimatedDates.has('2026-12-23'), true);
  assert.equal(initial.estimatedDates.has('2026-12-27'), true);

  // User updates actual start date when period arrives early on Dec 21
  const updated = computeCycleSummary({
    records: [
      { id: '1', startDate: '2026-11-25', durationDays: 5 },
      { id: '2', startDate: '2026-12-21', durationDays: 5 },
    ],
    cycleLength: 28,
    periodDuration: 5,
    todayIso: '2026-12-22',
  });

  assert.equal(updated.latestRecord?.startDate, '2026-12-21');
  assert.equal(updated.primaryEstimatedStart, '2027-01-18');
  assert.equal(updated.daysRemainingPrimary, 27);
  assert.equal(updated.averageObservedCycleLength, 26);
  assert.equal(updated.isInConfirmedPeriod, true);
});

test('computes reminder trigger dates and monthly calendar grid accurately', () => {
  assert.equal(getReminderTriggerDate('2026-12-23', 3), '2026-12-20');
  assert.equal(getReminderTriggerDate('2027-01-02', 5), '2026-12-28');

  const summary = computeCycleSummary({
    records: [{ id: '1', startDate: '2026-11-25', durationDays: 5 }],
    cycleLength: 28,
    periodDuration: 5,
    todayIso: '2026-12-15',
  });

  const decGrid = buildMonthCalendarGrid({
    year: 2026,
    month1to12: 12,
    summary,
    todayIso: '2026-12-15',
  });
  assert.equal(decGrid.length % 7, 0);
  const dec15 = decGrid.find((c) => c.iso === '2026-12-15');
  assert.equal(dec15?.isToday, true);
  const dec23 = decGrid.find((c) => c.iso === '2026-12-23');
  assert.equal(dec23?.isEstimatedPeriod, true);
  assert.equal(dec23?.isConfirmedPeriod, false);
});
