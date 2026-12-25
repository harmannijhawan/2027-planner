import { useState, type FormEvent } from 'react';
import { Check, ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { MONTH_THEMES } from '../../data/themes';
import { pad2 } from '../../utils/calendar2027';
import { computeMonthlyHabitRate } from '../../utils/plannerStats';
import type { Habit, ImportantDate, MonthlyEntry, TaskItem } from '../../types/planner';

interface MonthlyViewProps {
  year: number;
  monthIndex: number;
  monthlyEntry: MonthlyEntry;
  habits: Habit[];
  events: ImportantDate[];
  onChangeMonth: (year: number, monthIndex: number) => void;
  onUpdateMonthly: (monthKey: string, patch: Partial<MonthlyEntry>) => void;
  onCelebrate: () => void;
}

export function MonthlyView({
  year,
  monthIndex,
  monthlyEntry,
  habits,
  events,
  onChangeMonth,
  onUpdateMonthly,
  onCelebrate,
}: MonthlyViewProps) {
  const [newGoal, setNewGoal] = useState('');
  const [newTask, setNewTask] = useState('');

  const theme = MONTH_THEMES[monthIndex];
  const monthKey = `${year}-${pad2(monthIndex + 1)}`;
  const monthEvents = events
    .filter((e) => e.dateKey.startsWith(monthKey))
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey));

  const addItem = (list: 'goals' | 'tasks', title: string) => {
    const item: TaskItem = {
      id: `mo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      done: false,
      priority: list === 'goals' ? 'high' : 'medium',
    };
    onUpdateMonthly(monthKey, { [list]: [...monthlyEntry[list], item] });
  };

  const toggleItem = (list: 'goals' | 'tasks', id: string) => {
    const updated = monthlyEntry[list].map((x) => {
      if (x.id !== id) return x;
      if (!x.done && list === 'goals') onCelebrate();
      return { ...x, done: !x.done };
    });
    onUpdateMonthly(monthKey, { [list]: updated });
  };

  const removeItem = (list: 'goals' | 'tasks', id: string) => {
    onUpdateMonthly(monthKey, {
      [list]: monthlyEntry[list].filter((x) => x.id !== id),
    });
  };

  const handleGoal = (e: FormEvent) => {
    e.preventDefault();
    if (!newGoal.trim()) return;
    addItem('goals', newGoal.trim());
    setNewGoal('');
  };

  const handleTask = (e: FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    addItem('tasks', newTask.trim());
    setNewTask('');
  };

  return (
    <div className="space-y-6">
      <div
        className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border px-6 py-6"
        style={{ backgroundColor: theme.tint, borderColor: theme.border }}
      >
        <div>
          <p className="text-xs font-medium" style={{ color: theme.accent }}>
            Monthly planner · {theme.season} {year}
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[var(--text-primary)]">
            {theme.name}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)] italic">{theme.phrase}</p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
          <button
            type="button"
            onClick={() => (monthIndex === 0 ? onChangeMonth(year - 1, 11) : onChangeMonth(year, monthIndex - 1))}
            aria-label="Previous month"
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[82px] text-center text-xs font-medium text-[var(--text-primary)]">
            {theme.shortName} {year}
          </span>
          <button
            type="button"
            onClick={() => (monthIndex === 11 ? onChangeMonth(year + 1, 0) : onChangeMonth(year, monthIndex + 1))}
            aria-label="Next month"
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Monthly Focus */}
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)]">
        <label className="block">
          <span className="text-xs font-medium text-[var(--text-muted)]">Monthly focus</span>
          <input
            type="text"
            value={monthlyEntry.focus}
            onChange={(e) => onUpdateMonthly(monthKey, { focus: e.target.value })}
            placeholder={`Set a calm theme for ${theme.name}...`}
            className="font-display mt-1.5 w-full bg-transparent text-xl text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
          />
        </label>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] lg:col-span-6">
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">Monthly goals</h2>
          <form onSubmit={handleGoal} className="flex gap-2">
            <input
              type="text"
              value={newGoal}
              onChange={(e) => setNewGoal(e.target.value)}
              placeholder="Add a goal for this month..."
              className="min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
            />
            <button type="submit" aria-label="Add monthly goal" className="rounded-xl bg-[var(--accent)] px-3 py-2 text-white">
              <Plus className="h-4 w-4" />
            </button>
          </form>
          <ul className="space-y-2">
            {monthlyEntry.goals.map((g) => (
              <li key={g.id} className="flex items-center gap-2.5 rounded-xl bg-[var(--bg-canvas)]/70 px-3 py-2">
                <button
                  type="button"
                  onClick={() => toggleItem('goals', g.id)}
                  aria-label={g.done ? `Uncheck ${g.title}` : `Complete ${g.title}`}
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${g.done ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--border-strong)]'}`}
                >
                  {g.done && <Check className="h-3.5 w-3.5" />}
                </button>
                <span className={`flex-1 text-sm ${g.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>{g.title}</span>
                <button type="button" onClick={() => removeItem('goals', g.id)} aria-label={`Delete ${g.title}`} className="text-[var(--text-muted)] hover:text-[#a84646]">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] lg:col-span-6">
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">Monthly tasks</h2>
          <form onSubmit={handleTask} className="flex gap-2">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Add a monthly task..."
              className="min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
            />
            <button type="submit" aria-label="Add monthly task" className="rounded-xl border border-[var(--border-strong)] px-3 py-2 text-[var(--text-primary)]">
              <Plus className="h-4 w-4" />
            </button>
          </form>
          <ul className="space-y-2">
            {monthlyEntry.tasks.map((t) => (
              <li key={t.id} className="flex items-center gap-2.5 rounded-xl bg-[var(--bg-canvas)]/70 px-3 py-2">
                <button
                  type="button"
                  onClick={() => toggleItem('tasks', t.id)}
                  aria-label={t.done ? `Uncheck ${t.title}` : `Check ${t.title}`}
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${t.done ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--border-strong)]'}`}
                >
                  {t.done && <Check className="h-3.5 w-3.5" />}
                </button>
                <span className={`flex-1 text-sm ${t.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>{t.title}</span>
                <button type="button" onClick={() => removeItem('tasks', t.id)} aria-label={`Delete ${t.title}`} className="text-[var(--text-muted)] hover:text-[#a84646]">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Habit Overview */}
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] lg:col-span-6">
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">Habit overview</h2>
          <div className="mt-4 space-y-4">
            {habits.map((h) => {
              const rate = computeMonthlyHabitRate(h, year, monthIndex);
              return (
                <div key={h.id}>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-medium text-[var(--text-primary)]">{h.name}</span>
                    <span className="font-mono text-[var(--text-muted)] tabular-nums">
                      {rate.completed}/{rate.total} days ({rate.percent}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${rate.percent}%`, backgroundColor: h.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Important dates + Reflection */}
        <section className="space-y-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] lg:col-span-6">
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">Important dates</h2>
          {monthEvents.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">No events recorded in {theme.name}.</p>
          ) : (
            <ul className="divide-y divide-[var(--border-subtle)]">
              {monthEvents.map((ev) => (
                <li key={ev.id} className="flex items-baseline justify-between py-2 text-sm">
                  <span className="text-[var(--text-primary)]">{ev.title}</span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">{ev.dateKey}</span>
                </li>
              ))}
            </ul>
          )}

          <label className="block pt-2">
            <span className="text-xs font-medium text-[var(--text-muted)]">Monthly reflection</span>
            <textarea
              rows={4}
              value={monthlyEntry.reflection}
              onChange={(e) => onUpdateMonthly(monthKey, { reflection: e.target.value })}
              placeholder={`Notes to remember from ${theme.name}...`}
              className="mt-1.5 w-full resize-y rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed outline-none focus:border-[var(--accent)]"
            />
          </label>
        </section>
      </div>
    </div>
  );
}
