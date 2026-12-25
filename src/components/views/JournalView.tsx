import { useState } from 'react';
import { Loader2, Search, Sparkles } from 'lucide-react';
import { MOODS } from '../../data/themes';
import { formatReadableDate } from '../../utils/calendar2027';
import type { DailyEntry, MoodId } from '../../types/planner';

interface JournalViewProps {
  dailyEntries: Record<string, DailyEntry>;
  selectedDateKey: string;
  onSelectDate: (dateKey: string) => void;
  onUpdateEntry: (dateKey: string, patch: Partial<DailyEntry>) => void;
}

export function JournalView({
  dailyEntries,
  selectedDateKey,
  onSelectDate,
  onUpdateEntry,
}: JournalViewProps) {
  const [query, setQuery] = useState('');
  const [prompts, setPrompts] = useState<string[]>([]);
  const [loadingPrompts, setLoadingPrompts] = useState(false);

  const current = dailyEntries[selectedDateKey] ?? {
    dateKey: selectedDateKey,
    focus: '',
    priorities: [],
    tasks: [],
    timeBlocks: [],
    dailyGoal: '',
    mood: null,
    gratitude: ['', '', ''] as [string, string, string],
    notes: '',
    journalText: '',
    background: 'lined' as const,
  };

  const archiveKeys = Object.keys(dailyEntries)
    .filter((k) => {
      const e = dailyEntries[k];
      const hasContent = e.journalText.trim() || e.gratitude.some((g) => g.trim());
      if (!hasContent && k !== selectedDateKey) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        k.includes(q) ||
        e.journalText.toLowerCase().includes(q) ||
        e.gratitude.join(' ').toLowerCase().includes(q)
      );
    })
    .sort((a, b) => b.localeCompare(a));

  const generatePrompts = async () => {
    setLoadingPrompts(true);
    try {
      const resp = await fetch('/api/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal: current.journalText || `Evening reflection on ${formatReadableDate(selectedDateKey)}`,
          mode: 'reflect',
          context: current.mood ? `Current mood: ${current.mood}` : undefined,
        }),
      });
      const json = (await resp.json()) as { items?: string[] };
      if (resp.ok && json.items) {
        setPrompts(json.items);
      }
    } finally {
      setLoadingPrompts(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">Private reflections & gratitude</p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[var(--text-primary)]">Journal</h1>
        </div>
        <button
          type="button"
          onClick={generatePrompts}
          disabled={loadingPrompts}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] disabled:opacity-50"
        >
          {loadingPrompts ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />}
          Gentle prompts
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="space-y-3 lg:col-span-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search journal entries..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pr-3 pl-9 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>

          <label className="block">
            <span className="text-xs text-[var(--text-muted)]">Jump to date</span>
            <input
              type="date"
              value={selectedDateKey}
              onChange={(e) => e.target.value && onSelectDate(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-xs outline-none"
            />
          </label>

          <div className="space-y-2">
            {archiveKeys.map((dk) => {
              const e = dailyEntries[dk];
              const active = dk === selectedDateKey;
              return (
                <button
                  key={dk}
                  type="button"
                  onClick={() => onSelectDate(dk)}
                  className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                    active ? 'border-[var(--accent)] bg-[var(--accent-soft)]/50' : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-muted)]/60'
                  }`}
                >
                  <p className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">{dk}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {e.journalText || e.gratitude.filter(Boolean).join(' · ') || 'Empty page'}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="space-y-5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] paper-lined lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              {formatReadableDate(selectedDateKey)}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {MOODS.map((m) => {
                const active = current.mood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onUpdateEntry(selectedDateKey, { mood: m.id as MoodId })}
                    className="rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors"
                    style={{
                      backgroundColor: active ? m.bg : 'var(--bg-surface)',
                      borderColor: active ? m.color : 'var(--border-subtle)',
                      color: active ? m.color : 'var(--text-secondary)',
                    }}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          {prompts.length > 0 && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
              <p className="font-medium text-[var(--accent)]">Reflection prompts</p>
              <ul className="mt-2 space-y-1.5 text-[var(--text-secondary)]">
                {prompts.map((p, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateEntry(selectedDateKey, {
                          journalText: current.journalText ? `${current.journalText}\n\n${p}\n` : `${p}\n`,
                        })
                      }
                      className="text-left hover:text-[var(--text-primary)] hover:underline"
                    >
                      + {p}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <textarea
            rows={14}
            value={current.journalText}
            onChange={(e) => onUpdateEntry(selectedDateKey, { journalText: e.target.value })}
            placeholder="Dear 2027, today felt like..."
            className="w-full resize-y rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 p-4 text-[15px] leading-[1.8] text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
          />
        </section>
      </div>
    </div>
  );
}
