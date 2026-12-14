import {
  differenceInCalendarDays,
  format,
  isSameDay,
  parseISO,
  startOfDay,
} from 'date-fns';

/**
 * Parses a YYYY-MM-DD calendar date into a local Date without UTC shift.
 */
export function parseCalendarDate(isoDate: string): Date {
  return startOfDay(parseISO(isoDate));
}

export function calculateDaysTogether(
  startDate: string,
  today: Date = new Date(),
): number {
  const start = parseCalendarDate(startDate);
  const current = startOfDay(today);
  return Math.max(0, differenceInCalendarDays(current, start));
}

export interface AnniversaryCountdown {
  nextDate: string;
  daysUntil: number;
  isToday: boolean;
  yearsCount: number | null;
}

export function getNextAnniversaryCountdown(
  eventDate: string,
  repeatYearly: boolean,
  today: Date = new Date(),
): AnniversaryCountdown {
  const base = parseCalendarDate(eventDate);
  const current = startOfDay(today);

  if (!repeatYearly) {
    const daysUntil = differenceInCalendarDays(base, current);
    return {
      nextDate: format(base, 'yyyy-MM-dd'),
      daysUntil,
      isToday: isSameDay(base, current),
      yearsCount: null,
    };
  }

  let candidate = new Date(
    current.getFullYear(),
    base.getMonth(),
    base.getDate(),
  );
  if (differenceInCalendarDays(candidate, current) < 0) {
    candidate = new Date(
      current.getFullYear() + 1,
      base.getMonth(),
      base.getDate(),
    );
  }

  const daysUntil = differenceInCalendarDays(candidate, current);
  const yearsCount = candidate.getFullYear() - base.getFullYear();

  return {
    nextDate: format(candidate, 'yyyy-MM-dd'),
    daysUntil,
    isToday: daysUntil === 0,
    yearsCount,
  };
}

export function getYearMonthKey(isoDate: string): string {
  return format(parseCalendarDate(isoDate), 'yyyy-MM');
}

export function formatMonthYearLabel(isoDate: string): string {
  return format(parseCalendarDate(isoDate), 'MMMM yyyy');
}
