import type { WeekStart } from '../types/planner';

export interface CalendarCell {
  dateKey: string; // YYYY-MM-DD
  year: number;
  monthIndex: number; // 0..11
  day: number;
  inCurrentMonth: boolean;
  weekdayIndex: number; // 0=Sun..6=Sat
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

export function parseDateKey(dateKey: string): { year: number; monthIndex: number; day: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) {
    return { year: 2027, monthIndex: 0, day: 1 };
  }
  return {
    year: Number(match[1]),
    monthIndex: Math.min(11, Math.max(0, Number(match[2]) - 1)),
    day: Math.min(31, Math.max(1, Number(match[3]))),
  };
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(year: number, monthIndex: number): number {
  const days = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return days[monthIndex] ?? 30;
}

/**
 * Uses UTC date calculation so weekday alignment never shifts across client timezones.
 */
export function getWeekdayOfDate(year: number, monthIndex: number, day: number): number {
  return new Date(Date.UTC(year, monthIndex, day)).getUTCDay(); // 0=Sun..6=Sat
}

export function getWeekdayLabels(weekStart: WeekStart): string[] {
  return weekStart === 'monday'
    ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
}

export function buildMonthGrid(
  year: number,
  monthIndex: number,
  weekStart: WeekStart = 'monday',
): CalendarCell[] {
  const firstWeekday = getWeekdayOfDate(year, monthIndex, 1);
  const offset = weekStart === 'monday' ? (firstWeekday + 6) % 7 : firstWeekday;
  const daysInMonth = getDaysInMonth(year, monthIndex);

  const prevMonthIndex = monthIndex === 0 ? 11 : monthIndex - 1;
  const prevYear = monthIndex === 0 ? year - 1 : year;
  const daysInPrevMonth = getDaysInMonth(prevYear, prevMonthIndex);

  const cells: CalendarCell[] = [];

  for (let i = offset - 1; i >= 0; i -= 1) {
    const day = daysInPrevMonth - i;
    cells.push({
      dateKey: formatDateKey(prevYear, prevMonthIndex, day),
      year: prevYear,
      monthIndex: prevMonthIndex,
      day,
      inCurrentMonth: false,
      weekdayIndex: getWeekdayOfDate(prevYear, prevMonthIndex, day),
    });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      dateKey: formatDateKey(year, monthIndex, day),
      year,
      monthIndex,
      day,
      inCurrentMonth: true,
      weekdayIndex: getWeekdayOfDate(year, monthIndex, day),
    });
  }

  const totalSlots = cells.length <= 35 ? 35 : 42;
  const nextMonthIndex = monthIndex === 11 ? 0 : monthIndex + 1;
  const nextYear = monthIndex === 11 ? year + 1 : year;
  let nextDay = 1;
  while (cells.length < totalSlots) {
    cells.push({
      dateKey: formatDateKey(nextYear, nextMonthIndex, nextDay),
      year: nextYear,
      monthIndex: nextMonthIndex,
      day: nextDay,
      inCurrentMonth: false,
      weekdayIndex: getWeekdayOfDate(nextYear, nextMonthIndex, nextDay),
    });
    nextDay += 1;
  }

  return cells;
}

export function addDays(dateKey: string, delta: number): string {
  const { year, monthIndex, day } = parseDateKey(dateKey);
  const d = new Date(Date.UTC(year, monthIndex, day + delta));
  return formatDateKey(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

export function getStartOfWeek(dateKey: string, weekStart: WeekStart = 'monday'): string {
  const { year, monthIndex, day } = parseDateKey(dateKey);
  const wd = getWeekdayOfDate(year, monthIndex, day);
  const diff = weekStart === 'monday' ? (wd + 6) % 7 : wd;
  return addDays(dateKey, -diff);
}

export function getWeekDates(dateKey: string, weekStart: WeekStart = 'monday'): string[] {
  const start = getStartOfWeek(dateKey, weekStart);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function formatReadableDate(dateKey: string): string {
  const { year, monthIndex, day } = parseDateKey(dateKey);
  const d = new Date(Date.UTC(year, monthIndex, day));
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatShortDate(dateKey: string): string {
  const { year, monthIndex, day } = parseDateKey(dateKey);
  const d = new Date(Date.UTC(year, monthIndex, day));
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function getCountdownTo2027(nowMs: number = Date.now()): CountdownParts {
  const target = new Date('2027-01-01T00:00:00').getTime();
  const diff = target - nowMs;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isPast: false };
}

export function getLocalTodayKey(): string {
  const now = new Date();
  return formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());
}

export function getDefaultPlannerDateKey(): string {
  const now = new Date();
  if (now.getFullYear() === 2027) {
    return formatDateKey(2027, now.getMonth(), now.getDate());
  }
  return '2027-01-01';
}

export function getDayOfYear(dateKey: string): number {
  const { year, monthIndex, day } = parseDateKey(dateKey);
  const start = Date.UTC(year, 0, 1);
  const cur = Date.UTC(year, monthIndex, day);
  return Math.floor((cur - start) / 86400000) + 1;
}

export function getYearProgressPercent(dateKey: string): number {
  const { year } = parseDateKey(dateKey);
  const total = isLeapYear(year) ? 366 : 365;
  return Math.min(100, Math.max(0, Math.round((getDayOfYear(dateKey) / total) * 100)));
}
