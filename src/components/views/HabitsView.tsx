import { useState, type FormEvent } from 'react';
import { Check, ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { MONTH_THEMES } from '../../data/themes';
import { formatDateKey, getDaysInMonth, getWeekDates, pad2 } from '../../utils/calendar2027';
import { computeHabitStreak, computeMonthlyHabitRate } from '../../utils/plannerStats';
import type { Habit, WeekStart } from '../../types/planner';

interface HabitsViewProps {
  habits: Habit[];
  year: number;
  monthIndex: number;
  anchorDateKey: string;
  weekStart: WeekStart;
  onChangeMonth: (year: number, monthIndex: number) => void;
  onAddHabit: (habit: Omit<Habit, 'id' | 'completions' | 'createdAt'>) => void;
  onToggleHabit: (habitId: string, dateKey: string) => void;
  onDeleteHabit: (habitId: string) => void;
}

const HABIT_COLORS = ['#b86f68', '#5e8468', '#6999b5', '#b58c3f', '#836f9c', '#c36b7f'];

export function HabitsView({
  habits,
  year,
  monthIndex,
  anchorDateKey,
  weekStart,
  onChangeMonth,
  onAddHabit,
  onToggleHabit,
  onDeleteHabit,
}: HabitsViewProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(HABIT_COLORS[0]);
  const [target, setTarget] = useState(5);

  const theme = MONTH_THEMES[monthIndex];
  const daysCount = getDaysInMonth(year, monthIndex);
  const weekDays = getWeekDates(anchorDateKey, weekStart);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddHabit({ name: name.trim(), color, targetPerWeek: target });
    setName('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">Gentle daily rituals</p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[var(--text-primary)]">
            Habit tracker
          </h1>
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
          <span className="min-w-[92px] text-center text-xs font-medium text-[var(--text-primary)]">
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

      {/* Add Habit */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-wrap items-center gap-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)]"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New habit (e.g., Afternoon tea walk)..."
          className="min-w-[210px] flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm outline-none focus:border-[var(--accent)]"
        />
        <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <span>Target/wk</span>
          <input
            type="number"
            min={1}
            max={7}
            value={target}
            onChange={(e) => setTarget(Math.min(7, Math.max(1, Number(e.target.value))))}
            className="w-14 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1.5 font-mono text-xs outline-none"
          />
        </label>
        <div className="flex items-center gap-1.5">
          {HABIT_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              aria-label={`Select color ${c}`}
              className={`h-6 w-6 rounded-full border ${color === c ? 'ring-2 ring-[var(--accent)] ring-offset-1' : 'border-black/10'}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          Add habit
        </button>
      </form>

      {/* Weekly Check-in Table */}
      <section className="overflow-x-auto rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">This week</h2>
        {habits.length === 0 ? (
          <p className="py-8 text-center text-sm text-[var(--text-muted)]">
            No habits yet. Start with one small daily ritual above.
          </p>
        ) : (
          <table className="mt-3 w-full min-w-[540px] text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
                <th className="py-2 pr-4 text-left font-medium">Habit</th>
                {weekDays.map((dk) => {
                  const d = new Date(`${dk}T12:00:00Z`);
                  return (
                    <th key={dk} className="px-1.5 py-2 text-center font-medium tabular-nums">
                      <div>{d.toLocaleDateString('en-US', { weekday: 'narrow', timeZone: 'UTC' })}</div>
                      <div className="font-mono text-[10px]">{d.getUTCDate()}</div>
                    </th>
                  );
                })}
                <th className="py-2 pl-4 text-right font-medium">Streak</th>
                <th className="w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {habits.map((h) => {
                const streak = computeHabitStreak(h, anchorDateKey);
                return (
                  <tr key={h.id}>
                    <td className="py-3 pr-4 font-medium text-[var(--text-primary)]">{h.name}</td>
                    {weekDays.map((dk) => {
                      const done = Boolean(h.completions[dk]);
                      return (
                        <td key={dk} className="px-1.5 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => onToggleHabit(h.id, dk)}
                            aria-label={`${done ? 'Unmark' : 'Mark'} ${h.name} on ${dk}`}
                            className="mx-auto flex h-7 w-7 items-center justify-center rounded-lg border transition-colors"
                            style={{
                              borderColor: done ? h.color : 'var(--border-strong)',
                              backgroundColor: done ? h.color : 'transparent',
                              color: done ? '#ffffff' : 'transparent',
                            }}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      );
                    })}
                    <td className="py-3 pl-4 text-right font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                      {streak}d
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteHabit(h.id)}
                        aria-label={`Delete habit ${h.name}`}
                        className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[#fbeeee] hover:text-[#a84646]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>

      {/* Monthly Mini Heatmaps */}
      {habits.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {habits.map((h) => {
            const rate = computeMonthlyHabitRate(h, year, monthIndex);
            return (
              <section
                key={h.id}
                className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">{h.name}</h3>
                  <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                    {rate.completed}/{rate.total} · {rate.percent}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                  <div className="h-full rounded-full transition-all" style={{ width: `${rate.percent}%`, backgroundColor: h.color }} />
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {Array.from({ length: daysCount }, (_, i) => {
                    const day = i + 1;
                    const dk = formatDateKey(year, monthIndex, day);
                    const done = Boolean(h.completions[dk]);
                    return (
                      <button
                        key={dk}
                        type="button"
                        onClick={() => onToggleHabit(h.id, dk)}
                        title={`${theme.shortName} ${pad2(day)}`}
                        aria-label={`Toggle ${h.name} on ${dk}`}
                        className="flex h-6 w-6 items-center justify-center rounded-md font-mono text-[10px] transition-colors tabular-nums"
                        style={{
                          backgroundColor: done ? h.color : 'var(--bg-surface-muted)',
                          color: done ? '#ffffff' : 'var(--text-secondary)',
                        }}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
