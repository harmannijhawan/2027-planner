import { useState, type FormEvent } from 'react';
import { Check, ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { addDays, formatShortDate, getWeekDates, parseDateKey } from '../../utils/calendar2027';
import { MONTH_THEMES } from '../../data/themes';
import type { DailyEntry, TaskItem, WeekStart, WeeklyEntry } from '../../types/planner';

interface WeeklyViewProps {
  weekStartKey: string;
  weekStart: WeekStart;
  weeklyEntry: WeeklyEntry;
  dailyEntries: Record<string, DailyEntry>;
  onChangeWeek: (weekStartKey: string) => void;
  onUpdateWeekly: (weekStartKey: string, patch: Partial<WeeklyEntry>) => void;
  onOpenDate: (dateKey: string) => void;
}

export function WeeklyView({
  weekStartKey,
  weekStart,
  weeklyEntry,
  dailyEntries,
  onChangeWeek,
  onUpdateWeekly,
  onOpenDate,
}: WeeklyViewProps) {
  const [newPriority, setNewPriority] = useState('');
  const [newCheck, setNewCheck] = useState('');

  const days = getWeekDates(weekStartKey, weekStart);
  const { monthIndex } = parseDateKey(days[3] ?? weekStartKey);
  const theme = MONTH_THEMES[monthIndex];

  const addItem = (list: 'priorities' | 'checklist', text: string) => {
    const item: TaskItem = {
      id: `wk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: text,
      done: false,
      priority: list === 'priorities' ? 'high' : 'medium',
    };
    onUpdateWeekly(weekStartKey, { [list]: [...weeklyEntry[list], item] });
  };

  const toggleItem = (list: 'priorities' | 'checklist', id: string) => {
    onUpdateWeekly(weekStartKey, {
      [list]: weeklyEntry[list].map((x) => (x.id === id ? { ...x, done: !x.done } : x)),
    });
  };

  const removeItem = (list: 'priorities' | 'checklist', id: string) => {
    onUpdateWeekly(weekStartKey, {
      [list]: weeklyEntry[list].filter((x) => x.id !== id),
    });
  };

  const handlePriority = (e: FormEvent) => {
    e.preventDefault();
    if (!newPriority.trim()) return;
    addItem('priorities', newPriority.trim());
    setNewPriority('');
  };

  const handleCheck = (e: FormEvent) => {
    e.preventDefault();
    if (!newCheck.trim()) return;
    addItem('checklist', newCheck.trim());
    setNewCheck('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium" style={{ color: theme.accent }}>
            Weekly spread · {theme.name}
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[var(--text-primary)]">
            {formatShortDate(days[0])} – {formatShortDate(days[6])}
          </h1>
        </div>
        <div className="flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
          <button
            type="button"
            onClick={() => onChangeWeek(addDays(weekStartKey, -7))}
            aria-label="Previous week"
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-2 text-xs font-medium text-[var(--text-secondary)]">Week</span>
          <button
            type="button"
            onClick={() => onChangeWeek(addDays(weekStartKey, 7))}
            aria-label="Next week"
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Weekly Focus */}
      <div
        className="rounded-3xl border p-5"
        style={{ backgroundColor: theme.tint, borderColor: theme.border }}
      >
        <label className="block">
          <span className="text-xs font-medium" style={{ color: theme.accent }}>
            Weekly intention
          </span>
          <input
            type="text"
            value={weeklyEntry.focus}
            onChange={(e) => onUpdateWeekly(weekStartKey, { focus: e.target.value })}
            placeholder="What matters most this week?"
            className="font-display mt-1.5 w-full bg-transparent text-xl text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
          />
        </label>
      </div>

      {/* Seven-day spread */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-7">
        {days.map((dk) => {
          const d = new Date(`${dk}T12:00:00Z`);
          const weekday = d.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
          const dayNum = d.getUTCDate();
          const daily = dailyEntries[dk];
          const tasks = [...(daily?.priorities ?? []), ...(daily?.tasks ?? [])];
          return (
            <button
              key={dk}
              type="button"
              onClick={() => onOpenDate(dk)}
              className="flex min-h-[175px] flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-left shadow-[var(--shadow-card)] transition-transform hover:-translate-y-0.5"
            >
              <div className="flex items-baseline justify-between border-b border-[var(--border-subtle)] pb-2">
                <span className="text-xs font-medium text-[var(--text-muted)]">{weekday}</span>
                <span className="font-display text-lg font-semibold text-[var(--text-primary)] tabular-nums">
                  {dayNum}
                </span>
              </div>
              {daily?.focus && (
                <p className="mt-2 line-clamp-2 text-[11px] italic text-[var(--text-secondary)]">
                  {daily.focus}
                </p>
              )}
              <ul className="mt-2 space-y-1">
                {tasks.slice(0, 4).map((t) => (
                  <li key={t.id} className={`truncate text-[11px] ${t.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
                    {t.done ? '✓ ' : '· '}
                    {t.title}
                  </li>
                ))}
                {tasks.length === 0 && (
                  <li className="pt-2 text-[11px] text-[var(--text-muted)]">Open day to plan</li>
                )}
              </ul>
            </button>
          );
        })}
      </div>

      {/* Bottom Spread: Priorities / Checklist / Reflection */}
      <div className="grid gap-6 md:grid-cols-3">
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">Weekly priorities</h2>
          <form onSubmit={handlePriority} className="mt-3 flex gap-2">
            <input
              type="text"
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value)}
              placeholder="Add priority..."
              className="min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-sm outline-none focus:border-[var(--accent)]"
            />
            <button type="submit" aria-label="Add weekly priority" className="rounded-xl bg-[var(--accent)] px-2.5 text-white">
              <Plus className="h-4 w-4" />
            </button>
          </form>
          <ul className="mt-3 space-y-1.5">
            {weeklyEntry.priorities.map((it) => (
              <li key={it.id} className="flex items-center gap-2 py-1">
                <button
                  type="button"
                  onClick={() => toggleItem('priorities', it.id)}
                  aria-label={it.done ? `Uncheck ${it.title}` : `Check ${it.title}`}
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${it.done ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--border-strong)]'}`}
                >
                  {it.done && <Check className="h-3 w-3" />}
                </button>
                <span className={`flex-1 text-sm ${it.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>{it.title}</span>
                <button type="button" onClick={() => removeItem('priorities', it.id)} aria-label={`Delete ${it.title}`} className="text-[var(--text-muted)] hover:text-[#a84646]">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">Checklist</h2>
          <form onSubmit={handleCheck} className="mt-3 flex gap-2">
            <input
              type="text"
              value={newCheck}
              onChange={(e) => setNewCheck(e.target.value)}
              placeholder="Add item..."
              className="min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-sm outline-none focus:border-[var(--accent)]"
            />
            <button type="submit" aria-label="Add checklist item" className="rounded-xl border border-[var(--border-strong)] px-2.5 text-[var(--text-primary)]">
              <Plus className="h-4 w-4" />
            </button>
          </form>
          <ul className="mt-3 space-y-1.5">
            {weeklyEntry.checklist.map((it) => (
              <li key={it.id} className="flex items-center gap-2 py-1">
                <button
                  type="button"
                  onClick={() => toggleItem('checklist', it.id)}
                  aria-label={it.done ? `Uncheck ${it.title}` : `Check ${it.title}`}
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${it.done ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--border-strong)]'}`}
                >
                  {it.done && <Check className="h-3 w-3" />}
                </button>
                <span className={`flex-1 text-sm ${it.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>{it.title}</span>
                <button type="button" onClick={() => removeItem('checklist', it.id)} aria-label={`Delete ${it.title}`} className="text-[var(--text-muted)] hover:text-[#a84646]">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">Weekly reflection</h2>
          <textarea
            rows={6}
            value={weeklyEntry.reflection}
            onChange={(e) => onUpdateWeekly(weekStartKey, { reflection: e.target.value })}
            placeholder="What felt light this week? What are you carrying into the next one?"
            className="mt-3 w-full resize-y rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed outline-none focus:border-[var(--accent)]"
          />
        </section>
      </div>
    </div>
  );
}
