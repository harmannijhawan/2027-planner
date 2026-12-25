import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MONTH_THEMES } from '../../data/themes';
import { buildMonthGrid, getWeekdayLabels } from '../../utils/calendar2027';
import type { ImportantDate, WeekStart } from '../../types/planner';

interface YearViewProps {
  year: number;
  weekStart: WeekStart;
  events: ImportantDate[];
  selectedDateKey: string;
  onChangeYear: (year: number) => void;
  onOpenMonth: (monthIndex: number) => void;
  onOpenDate: (dateKey: string) => void;
}

export function YearView({
  year,
  weekStart,
  events,
  selectedDateKey,
  onChangeYear,
  onOpenMonth,
  onOpenDate,
}: YearViewProps) {
  const labels = getWeekdayLabels(weekStart).map((l) => l.slice(0, 1));
  const eventSet = new Set(events.map((e) => e.dateKey));

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">Twelve-month overview</p>
          <h1 className="font-display mt-1 text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            {year} at a glance
          </h1>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
          <button
            type="button"
            onClick={() => onChangeYear(year - 1)}
            aria-label="Previous year"
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[60px] text-center font-mono text-sm font-medium text-[var(--text-primary)] tabular-nums">
            {year}
          </span>
          <button
            type="button"
            onClick={() => onChangeYear(year + 1)}
            aria-label="Next year"
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {MONTH_THEMES.map((m) => {
          const cells = buildMonthGrid(year, m.monthIndex, weekStart);
          return (
            <section
              key={m.name}
              className="rounded-3xl border p-4 shadow-[var(--shadow-card)] transition-transform duration-200 hover:-translate-y-0.5"
              style={{ backgroundColor: m.tint, borderColor: m.border }}
            >
              <button
                type="button"
                onClick={() => onOpenMonth(m.monthIndex)}
                className="flex w-full items-baseline justify-between text-left"
              >
                <h2 className="font-display text-lg font-semibold text-[var(--text-primary)] hover:underline">
                  {m.name}
                </h2>
                <span className="text-[11px] font-medium" style={{ color: m.accent }}>
                  {m.season}
                </span>
              </button>

              <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[10px] font-medium text-[var(--text-muted)]">
                {labels.map((l, idx) => (
                  <span key={`${m.name}-${idx}`}>{l}</span>
                ))}
              </div>

              <div className="mt-1.5 grid grid-cols-7 gap-0.5 text-center font-mono text-[11px] tabular-nums">
                {cells.map((cell) => {
                  const isSelected = cell.dateKey === selectedDateKey;
                  const hasEvent = eventSet.has(cell.dateKey);
                  return (
                    <button
                      key={cell.dateKey}
                      type="button"
                      onClick={() => onOpenDate(cell.dateKey)}
                      className={`relative flex h-7 items-center justify-center rounded-md transition-colors ${
                        cell.inCurrentMonth
                          ? 'text-[var(--text-primary)] hover:bg-[var(--bg-surface)]'
                          : 'text-[var(--text-muted)]/40'
                      }`}
                      style={
                        isSelected
                          ? { backgroundColor: m.accent, color: '#ffffff', fontWeight: 600 }
                          : undefined
                      }
                    >
                      {cell.day}
                      {hasEvent && !isSelected && (
                        <span
                          className="absolute bottom-0.5 h-1 w-1 rounded-full"
                          style={{ backgroundColor: m.accent }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
