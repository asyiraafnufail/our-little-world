import {
  calculateDaysTogether,
  formatMonthYearLabel,
  getNextAnniversaryCountdown,
  getYearMonthKey,
  parseCalendarDate,
} from '@/lib/dates';

describe('dates utilities', () => {
  it('parses calendar dates in local time without UTC day shift', () => {
    const parsed = parseCalendarDate('2026-12-15');
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(11);
    expect(parsed.getDate()).toBe(15);
  });

  it('calculates days together accurately', () => {
    const today = parseCalendarDate('2026-12-15');
    expect(calculateDaysTogether('2026-12-15', today)).toBe(0);
    expect(calculateDaysTogether('2026-12-05', today)).toBe(10);
    expect(calculateDaysTogether('2027-01-01', today)).toBe(0);
  });

  it('computes yearly repeating anniversary countdowns', () => {
    const today = parseCalendarDate('2026-06-10');

    const upcoming = getNextAnniversaryCountdown('2024-06-20', true, today);
    expect(upcoming.nextDate).toBe('2026-06-20');
    expect(upcoming.daysUntil).toBe(10);
    expect(upcoming.isToday).toBe(false);
    expect(upcoming.yearsCount).toBe(2);

    const onDay = getNextAnniversaryCountdown('2024-06-10', true, today);
    expect(onDay.daysUntil).toBe(0);
    expect(onDay.isToday).toBe(true);
    expect(onDay.yearsCount).toBe(2);

    const passedThisYear = getNextAnniversaryCountdown('2024-05-01', true, today);
    expect(passedThisYear.nextDate).toBe('2027-05-01');
    expect(passedThisYear.yearsCount).toBe(3);
  });

  it('computes non-repeating special date countdowns', () => {
    const today = parseCalendarDate('2026-06-10');
    const result = getNextAnniversaryCountdown('2026-06-25', false, today);
    expect(result.nextDate).toBe('2026-06-25');
    expect(result.daysUntil).toBe(15);
    expect(result.yearsCount).toBeNull();
  });

  it('formats year-month keys and labels', () => {
    expect(getYearMonthKey('2026-12-15')).toBe('2026-12');
    expect(formatMonthYearLabel('2026-12-15')).toBe('December 2026');
  });
});
