import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Plus, RefreshCw, Sparkles } from 'lucide-react';
import { COVERS, MOODS, MONTH_THEMES, POSITIVE_MESSAGES, getQuoteForDate } from '../../data/themes';
import {
  formatReadableDate,
  formatShortDate,
  getDayOfYear,
  getYearProgressPercent,
  parseDateKey,
} from '../../utils/calendar2027';
import { computeHabitStreak } from '../../utils/plannerStats';
import type { MoodId, NavSection, PlannerData, TaskItem } from '../../types/planner';

interface HomeViewProps {
  data: PlannerData;
  selectedDateKey: string;
  onNavigate: (section: NavSection) => void;
  onSelectDate: (dateKey: string) => void;
  onToggleTask: (dateKey: string, list: 'priorities' | 'tasks', id: string) => void;
  onAddQuickTask: (dateKey: string, title: string) => void;
  onSetMood: (dateKey: string, mood: MoodId) => void;
  onToggleHabit: (habitId: string, dateKey: string) => void;
}

export function HomeView({
  data,
  selectedDateKey,
  onNavigate,
  onSelectDate,
  onToggleTask,
  onAddQuickTask,
  onSetMood,
  onToggleHabit,
}: HomeViewProps) {
  const [quickTask, setQuickTask] = useState('');
  const [messageIdx, setMessageIdx] = useState(0);
  const [showPositive, setShowPositive] = useState(false);

  const widgets = data.settings.dashboardWidgets;
  const { monthIndex, year } = parseDateKey(selectedDateKey);
  const monthTheme = MONTH_THEMES[monthIndex];
  const entry = data.daily[selectedDateKey];
  const activeTasks: TaskItem[] = [...(entry?.priorities ?? []), ...(entry?.tasks ?? [])];
  const doneCount = activeTasks.filter((t) => t.done).length;
  const upcomingEvents = [...data.events]
    .filter((ev) => ev.dateKey >= selectedDateKey)
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
    .slice(0, 5);
  const activeCover = COVERS.find((c) => c.id === data.settings.coverId) ?? COVERS[0];
  const yearPct = getYearProgressPercent(selectedDateKey);

  const handleSubmitQuick = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTask.trim()) return;
    onAddQuickTask(selectedDateKey, quickTask.trim());
    setQuickTask('');
  };

  const nextMessage = () => {
    setShowPositive(true);
    setMessageIdx((i) => (i + 1) % POSITIVE_MESSAGES.length);
  };

  return (
    <div className="space-y-8">
      {/* Greeting Header */}
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {monthTheme.name} {year} · {monthTheme.season} · Day {getDayOfYear(selectedDateKey)}
          </p>
          <h1 className="font-display mt-1.5 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            {data.settings.ownerName
              ? `Welcome back, ${data.settings.ownerName}.`
              : 'Your quiet desk for 2027.'}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            {formatReadableDate(selectedDateKey)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('daily')}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap"
          >
            Open daily page
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('assistant')}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-muted)] whitespace-nowrap"
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
            2027 web ideas
          </button>
        </div>
      </div>

      {/* Main Editorial Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column */}
        <div className="space-y-6 lg:col-span-8">
          {widgets.quote && (
            <div
              className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border p-6"
              style={{
                backgroundColor: monthTheme.tint,
                borderColor: monthTheme.border,
              }}
            >
              <div className="max-w-xl">
                <p className="text-xs font-medium" style={{ color: monthTheme.accent }}>
                  {showPositive ? 'A little note for you' : 'Daily quote'}
                </p>
                <p className="font-display mt-2 text-xl leading-snug text-[var(--text-primary)] italic">
                  “{showPositive ? POSITIVE_MESSAGES[messageIdx] : getQuoteForDate(selectedDateKey)}”
                </p>
              </div>
              <button
                type="button"
                onClick={nextMessage}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] whitespace-nowrap"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Lift me up
              </button>
            </div>
          )}

          {widgets.tasks && (
            <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                    Today’s checklist
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)] tabular-nums">
                    {doneCount} of {activeTasks.length} completed
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('daily')}
                  className="text-xs font-medium text-[var(--accent)] hover:underline whitespace-nowrap"
                >
                  Full schedule
                </button>
              </div>

              <form onSubmit={handleSubmitQuick} className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={quickTask}
                  onChange={(e) => setQuickTask(e.target.value)}
                  placeholder="Add a gentle task for this day..."
                  aria-label="Add quick task"
                  className="min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </form>

              <ul className="mt-4 divide-y divide-[var(--border-subtle)]">
                {activeTasks.length === 0 ? (
                  <li className="py-6 text-center text-sm text-[var(--text-muted)]">
                    A quiet blank page. Add a small task above whenever you’re ready.
                  </li>
                ) : (
                  <>
                    {(entry?.priorities ?? []).map((t) => (
                      <li key={t.id} className="flex items-center gap-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => onToggleTask(selectedDateKey, 'priorities', t.id)}
                          aria-label={t.done ? `Mark ${t.title} incomplete` : `Complete ${t.title}`}
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                            t.done
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                              : 'border-[var(--border-strong)] bg-transparent hover:border-[var(--accent)]'
                          }`}
                        >
                          {t.done && <Check className="h-3.5 w-3.5" />}
                        </button>
                        <span
                          className={`flex-1 text-sm ${
                            t.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {t.title}
                        </span>
                        <span className="text-[11px] text-[var(--text-muted)]">Priority</span>
                      </li>
                    ))}
                    {(entry?.tasks ?? []).map((t) => (
                      <li key={t.id} className="flex items-center gap-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => onToggleTask(selectedDateKey, 'tasks', t.id)}
                          aria-label={t.done ? `Mark ${t.title} incomplete` : `Complete ${t.title}`}
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                            t.done
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                              : 'border-[var(--border-strong)] bg-transparent hover:border-[var(--accent)]'
                          }`}
                        >
                          {t.done && <Check className="h-3.5 w-3.5" />}
                        </button>
                        <span
                          className={`flex-1 text-sm ${
                            t.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {t.title}
                        </span>
                      </li>
                    ))}
                  </>
                )}
              </ul>
            </section>
          )}

          {widgets.habits && (
            <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)]">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  Daily habits
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('habits')}
                  className="text-xs font-medium text-[var(--accent)] hover:underline whitespace-nowrap"
                >
                  Track all
                </button>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {data.habits.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)] sm:col-span-2">
                    No habits yet. Create your first gentle ritual in the Habits view.
                  </p>
                ) : (
                  data.habits.slice(0, 4).map((habit) => {
                    const checked = Boolean(habit.completions[selectedDateKey]);
                    const streak = computeHabitStreak(habit, selectedDateKey);
                    return (
                      <button
                        key={habit.id}
                        type="button"
                        onClick={() => onToggleHabit(habit.id, selectedDateKey)}
                        className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 p-3.5 text-left transition-colors hover:bg-[var(--bg-surface-muted)]"
                      >
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors"
                          style={{
                            borderColor: habit.color,
                            backgroundColor: checked ? habit.color : 'transparent',
                            color: checked ? '#ffffff' : 'transparent',
                          }}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-[var(--text-primary)]">{habit.name}</p>
                          <p className="text-xs text-[var(--text-muted)] tabular-nums">
                            {streak > 0 ? `${streak}-day streak` : 'Tap to check in'}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </section>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6 lg:col-span-4">
          {widgets.mood && (
            <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                How does today feel?
              </h2>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {MOODS.map((m) => {
                  const active = entry?.mood === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onSetMood(selectedDateKey, m.id)}
                      className={`rounded-xl border px-2 py-2.5 text-center text-xs font-medium transition-transform ${
                        active ? 'scale-[1.03] shadow-xs' : 'opacity-80 hover:opacity-100'
                      }`}
                      style={{
                        backgroundColor: active ? m.bg : 'var(--bg-canvas)',
                        borderColor: active ? m.color : 'var(--border-subtle)',
                        color: active ? m.color : 'var(--text-secondary)',
                      }}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {widgets.events && (
            <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  Upcoming dates
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('calendar')}
                  className="text-xs font-medium text-[var(--accent)] hover:underline whitespace-nowrap"
                >
                  Calendar
                </button>
              </div>
              <ul className="mt-3 divide-y divide-[var(--border-subtle)]">
                {upcomingEvents.length === 0 ? (
                  <li className="py-4 text-xs text-[var(--text-muted)]">No upcoming dates recorded.</li>
                ) : (
                  upcomingEvents.map((ev) => (
                    <li key={ev.id} className="py-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectDate(ev.dateKey);
                          onNavigate('daily');
                        }}
                        className="flex w-full items-baseline justify-between gap-3 text-left transition-colors hover:text-[var(--accent)]"
                      >
                        <span className="truncate text-sm text-[var(--text-primary)]">{ev.title}</span>
                        <span className="shrink-0 font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                          {formatShortDate(ev.dateKey)}
                        </span>
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </section>
          )}

          {widgets.yearProgress && (
            <section className="overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
              <div
                className="relative h-36 w-full overflow-hidden"
                style={{ background: activeCover.gradient }}
              >
                {activeCover.imageUrl && (
                  <img
                    src={activeCover.imageUrl}
                    alt={activeCover.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover opacity-90"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/15 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <p className="text-[11px] opacity-90">Cover edition</p>
                  <p className="font-display text-lg font-semibold">{activeCover.name}</p>
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-[var(--text-secondary)]">2027 progress</span>
                  <span className="font-mono font-medium text-[var(--text-primary)] tabular-nums">{yearPct}%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${yearPct}%` }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full rounded-full bg-[var(--accent)]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('settings')}
                  className="mt-3 text-xs font-medium text-[var(--accent)] hover:underline"
                >
                  Customize cover & theme
                </button>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
