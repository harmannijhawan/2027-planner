import { useState, type FormEvent } from 'react';
import { Check, Plus, Sparkles, Trash2, Loader2 } from 'lucide-react';
import { computeOverallGoalProgress } from '../../utils/plannerStats';
import type { GoalCategory, GoalItem } from '../../types/planner';

interface GoalsViewProps {
  goals: GoalItem[];
  onAddGoal: (goal: Omit<GoalItem, 'id'>) => void;
  onUpdateGoal: (id: string, patch: Partial<GoalItem>) => void;
  onDeleteGoal: (id: string) => void;
  onCelebrate: () => void;
}

const CATEGORIES: Array<{ id: 'all' | GoalCategory; label: string }> = [
  { id: 'all', label: 'All goals' },
  { id: 'yearly', label: 'Yearly' },
  { id: 'personal', label: 'Personal' },
  { id: 'academic', label: 'Academic' },
  { id: 'career', label: 'Career' },
  { id: 'travel', label: 'Travel' },
  { id: 'bucket', label: 'Bucket list' },
];

export function GoalsView({
  goals,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
  onCelebrate,
}: GoalsViewProps) {
  const [filter, setFilter] = useState<'all' | GoalCategory>('all');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GoalCategory>('personal');
  const [dueDate, setDueDate] = useState('');
  const [breakdownFor, setBreakdownFor] = useState<string | null>(null);
  const [breakdown, setBreakdown] = useState<{ goalId: string; heading: string; items: string[] } | null>(null);

  const visible = filter === 'all' ? goals : goals.filter((g) => g.category === filter);
  const avgProgress = computeOverallGoalProgress(goals);
  const completedCount = goals.filter((g) => g.done).length;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddGoal({
      title: title.trim(),
      category,
      progress: 0,
      done: false,
      dueDate: dueDate || undefined,
    });
    setTitle('');
    setDueDate('');
  };

  const handleBreakdown = async (goal: GoalItem) => {
    setBreakdownFor(goal.id);
    setBreakdown(null);
    try {
      const resp = await fetch('/api/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal: goal.title, mode: 'breakdown', context: `Category: ${goal.category}` }),
      });
      const json = (await resp.json()) as { heading?: string; items?: string[] };
      if (resp.ok && json.items) {
        setBreakdown({ goalId: goal.id, heading: json.heading || 'Small steps', items: json.items });
      }
    } finally {
      setBreakdownFor(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">2027 dreams & milestones</p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[var(--text-primary)]">
            Goals & bucket list
          </h1>
        </div>
        <div className="flex items-baseline gap-4 text-xs text-[var(--text-secondary)] tabular-nums">
          <span>{completedCount}/{goals.length} completed</span>
          <span className="font-mono font-medium text-[var(--accent)]">{avgProgress}% overall</span>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((c) => {
          const active = filter === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setFilter(c.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]'
              }`}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {/* Add Form */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-wrap items-center gap-2.5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)]"
      >
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a 2027 goal or bucket list wish..."
          className="min-w-[220px] flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm outline-none focus:border-[var(--accent)]"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as GoalCategory)}
          aria-label="Goal category"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
        >
          {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          aria-label="Target date"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          Add goal
        </button>
      </form>

      {/* Goals Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {visible.length === 0 ? (
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-muted)] md:col-span-2">
            No goals in this category yet. Add something gentle to look forward to in 2027.
          </div>
        ) : (
          visible.map((g) => {
            const pct = g.done ? 100 : g.progress;
            return (
              <article
                key={g.id}
                className="flex flex-col justify-between rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (!g.done) onCelebrate();
                        onUpdateGoal(g.id, { done: !g.done, progress: !g.done ? 100 : g.progress });
                      }}
                      aria-label={g.done ? `Reopen ${g.title}` : `Complete ${g.title}`}
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        g.done ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--border-strong)]'
                      }`}
                    >
                      {g.done && <Check className="h-3.5 w-3.5" />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-medium capitalize text-[var(--text-muted)]">
                        {g.category === 'bucket' ? 'Bucket list' : g.category}
                        {g.dueDate ? ` · Due ${g.dueDate}` : ''}
                      </p>
                      <h2 className={`font-display mt-0.5 text-lg font-semibold ${g.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
                        {g.title}
                      </h2>
                      {g.notes && <p className="mt-1 text-xs text-[var(--text-secondary)]">{g.notes}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteGoal(g.id)}
                      aria-label={`Delete ${g.title}`}
                      className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[#fbeeee] hover:text-[#a84646]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {breakdown?.goalId === g.id && (
                    <div className="mt-3 rounded-2xl bg-[var(--bg-surface-muted)]/80 p-3 text-xs">
                      <p className="font-medium text-[var(--text-primary)]">{breakdown.heading}</p>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[var(--text-secondary)]">
                        {breakdown.items.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-[var(--text-muted)] tabular-nums">{pct}%</span>
                    <button
                      type="button"
                      onClick={() => handleBreakdown(g)}
                      disabled={breakdownFor === g.id}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent)] hover:underline disabled:opacity-50"
                    >
                      {breakdownFor === g.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                      Break into steps
                    </button>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={pct}
                    aria-label={`Progress for ${g.title}`}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (val === 100 && !g.done) onCelebrate();
                      onUpdateGoal(g.id, { progress: val, done: val === 100 });
                    }}
                    className="h-1.5 w-full cursor-pointer accent-[var(--accent)]"
                  />
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
