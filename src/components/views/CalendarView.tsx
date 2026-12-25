import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { MONTH_THEMES } from '../../data/themes';
import { buildMonthGrid, getLocalTodayKey, getWeekdayLabels, pad2 } from '../../utils/calendar2027';
import type { ImportantDate, WeekStart } from '../../types/planner';

interface CalendarViewProps {
  year: number;
  monthIndex: number;
  weekStart: WeekStart;
  selectedDateKey: string;
  events: ImportantDate[];
  onChangeMonth: (year: number, monthIndex: number) => void;
  onChangeWeekStart: (weekStart: WeekStart) => void;
  onSelectDate: (dateKey: string) => void;
  onAddEvent: (ev: Omit<ImportantDate, 'id'>) => void;
  onDeleteEvent: (id: string) => void;
}

export function CalendarView({
  year,
  monthIndex,
  weekStart,
  selectedDateKey,
  events,
  onChangeMonth,
  onChangeWeekStart,
  onSelectDate,
  onAddEvent,
  onDeleteEvent,
}: CalendarViewProps) {
  const [title, setTitle] = useState('');
  const [dateKey, setDateKey] = useState(`${year}-${pad2(monthIndex + 1)}-01`);
  const [category, setCategory] = useState<ImportantDate['category']>('event');

  const theme = MONTH_THEMES[monthIndex];
  const cells = buildMonthGrid(year, monthIndex, weekStart);
  const weekdayLabels = getWeekdayLabels(weekStart);
  const todayKey = getLocalTodayKey();
  const monthPrefix = `${year}-${pad2(monthIndex + 1)}`;

  const monthEvents = events
    .filter((e) => e.dateKey.startsWith(monthPrefix))
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey));

  const eventsByDate = new Map<string, ImportantDate[]>();
  for (const ev of events) {
    const arr = eventsByDate.get(ev.dateKey) ?? [];
    arr.push(ev);
    eventsByDate.set(ev.dateKey, arr);
  }

  const goPrev = () => {
    if (monthIndex === 0) onChangeMonth(year - 1, 11);
    else onChangeMonth(year, monthIndex - 1);
  };
  const goNext = () => {
    if (monthIndex === 11) onChangeMonth(year + 1, 0);
    else onChangeMonth(year, monthIndex + 1);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !dateKey) return;
    onAddEvent({ title: title.trim(), dateKey, category });
    setTitle('');
  };

  return (
    <div className="space-y-6">
      {/* Month Header Banner */}
      <div
        className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border px-6 py-5"
        style={{ backgroundColor: theme.tint, borderColor: theme.border }}
      >
        <div>
          <p className="text-xs font-medium" style={{ color: theme.accent }}>
            {theme.season} · {year}
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[var(--text-primary)]">
            {theme.name}
          </h1>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)] italic">{theme.phrase}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 text-xs">
            <button
              type="button"
              onClick={() => onChangeWeekStart('monday')}
              className={`rounded-lg px-2.5 py-1 font-medium transition-colors whitespace-nowrap ${
                weekStart === 'monday' ? 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
              }`}
            >
              Mon start
            </button>
            <button
              type="button"
              onClick={() => onChangeWeekStart('sunday')}
              className={`rounded-lg px-2.5 py-1 font-medium transition-colors whitespace-nowrap ${
                weekStart === 'sunday' ? 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
              }`}
            >
              Sun start
            </button>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous month"
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeMonth(2027, 0)}
              className="px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap"
            >
              Jan 2027
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next month"
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Month Quick Switch Strip */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {MONTH_THEMES.map((m) => {
          const active = m.monthIndex === monthIndex;
          return (
            <button
              key={m.name}
              type="button"
              onClick={() => {
                onChangeMonth(year, m.monthIndex);
                setDateKey(`${year}-${pad2(m.monthIndex + 1)}-01`);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active ? 'text-white shadow-xs' : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]'
              }`}
              style={active ? { backgroundColor: m.accent } : undefined}
            >
              {m.shortName}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Calendar Grid */}
        <div className="overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)] lg:col-span-8 sm:p-5">
          <div className="grid grid-cols-7 gap-2 pb-3 text-center text-xs font-medium text-[var(--text-muted)]">
            {weekdayLabels.map((lbl) => (
              <div key={lbl}>{lbl}</div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${year}-${monthIndex}-${weekStart}`}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-7 gap-1.5 sm:gap-2"
            >
              {cells.map((cell) => {
                const cellEvents = eventsByDate.get(cell.dateKey) ?? [];
                const isSelected = cell.dateKey === selectedDateKey;
                const isToday = cell.dateKey === todayKey;
                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() => onSelectDate(cell.dateKey)}
                    className={`group flex min-h-[70px] flex-col items-start rounded-2xl border p-2 text-left transition-all hover:-translate-y-0.5 sm:min-h-[88px] sm:p-2.5 ${
                      cell.inCurrentMonth
                        ? 'bg-[var(--bg-canvas)]/55 hover:bg-[var(--bg-surface)]'
                        : 'bg-transparent opacity-40 hover:opacity-75'
                    }`}
                    style={{
                      borderColor: isSelected ? theme.accent : isToday ? 'var(--border-strong)' : 'var(--border-subtle)',
                      backgroundColor: isSelected ? theme.tint : undefined,
                    }}
                  >
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs tabular-nums ${
                        isSelected ? 'font-semibold text-white' : isToday ? 'font-semibold text-[var(--text-primary)] underline' : 'text-[var(--text-primary)]'
                      }`}
                      style={isSelected ? { backgroundColor: theme.accent } : undefined}
                    >
                      {cell.day}
                    </span>

                    <div className="mt-1.5 w-full space-y-1">
                      {cellEvents.slice(0, 2).map((ev) => (
                        <div
                          key={ev.id}
                          className="truncate rounded px-1.5 py-0.5 text-[10px] font-medium"
                          style={{ backgroundColor: theme.tint, color: theme.accent }}
                        >
                          {ev.title}
                        </div>
                      ))}
                      {cellEvents.length > 2 && (
                        <div className="px-1 text-[10px] text-[var(--text-muted)]">
                          +{cellEvents.length - 2} more
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Important Dates Sidebar */}
        <aside className="space-y-5 lg:col-span-4">
          <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Add important date
            </h2>
            <form onSubmit={handleSubmit} className="mt-3 space-y-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Birthday, trip, deadline..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  required
                  value={dateKey}
                  onChange={(e) => setDateKey(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ImportantDate['category'])}
                  aria-label="Event category"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                >
                  <option value="event">Event</option>
                  <option value="birthday">Birthday</option>
                  <option value="anniversary">Anniversary</option>
                  <option value="deadline">Deadline</option>
                  <option value="reminder">Reminder</option>
                </select>
              </div>
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
              >
                <Plus className="h-3.5 w-3.5" />
                Save date
              </button>
            </form>
          </section>

          <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              {theme.name} dates
            </h2>
            <ul className="mt-3 divide-y divide-[var(--border-subtle)]">
              {monthEvents.length === 0 ? (
                <li className="py-4 text-xs text-[var(--text-muted)]">
                  No special dates saved for {theme.name} yet.
                </li>
              ) : (
                monthEvents.map((ev) => (
                  <li key={ev.id} className="flex items-start justify-between gap-2 py-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectDate(ev.dateKey)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate text-sm font-medium text-[var(--text-primary)] hover:text-[var(--accent)]">
                        {ev.title}
                      </p>
                      <p className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                        {ev.dateKey} · {ev.category}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEvent(ev.id)}
                      aria-label={`Delete ${ev.title}`}
                      className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[#fbeeee] hover:text-[#a84646]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))
              )}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
