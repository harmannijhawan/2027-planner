import { useState, type FormEvent } from 'react';
import { ExternalLink, Loader2, Plus, Search, Sparkles } from 'lucide-react';
import { MONTH_THEMES } from '../../data/themes';
import { safeExternalHref } from '../../utils/plannerStats';
import { SafeMarkdown } from '../SafeMarkdown';

interface AssistantViewProps {
  monthIndex: number;
  onSaveGoal: (title: string) => void;
}

interface SearchSource {
  url: string;
  title: string;
}

const SUGGESTIONS = [
  'Major holidays and long weekends in 2027',
  'Best weeks for cherry blossoms in Japan in 2027',
  'Cozy autumn bucket list ideas for October 2027',
  'Notable meteor showers and sky events in 2027',
];

export function AssistantView({ monthIndex, onSaveGoal }: AssistantViewProps) {
  const [query, setQuery] = useState('');
  const [monthFilter, setMonthFilter] = useState<string>(MONTH_THEMES[monthIndex]?.name ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  const [sources, setSources] = useState<SearchSource[]>([]);
  const [savedNotice, setSavedNotice] = useState(false);

  const runSearch = async (q: string) => {
    const trimmed = q.trim();
    if (trimmed.length < 2) return;
    setLoading(true);
    setError(null);
    setSavedNotice(false);
    try {
      const resp = await fetch('/api/ai/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed, monthContext: monthFilter }),
      });
      const json = (await resp.json()) as { text?: string; sources?: SearchSource[]; error?: string };
      if (!resp.ok || !json.text) {
        setError(json.error || 'Could not fetch live 2027 planning ideas right now.');
        return;
      }
      setAnswer(json.text);
      setSources(Array.isArray(json.sources) ? json.sources : []);
    } catch {
      setError('Unable to reach planning search right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runSearch(query);
  };

  const handleSaveAsGoal = () => {
    if (!query.trim()) return;
    onSaveGoal(query.trim());
    setSavedNotice(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-[var(--text-muted)]">Live web-grounded 2027 ideas</p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-[var(--text-primary)]">
          Planning desk search
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[var(--text-secondary)]">
          Look up real 2027 holidays, seasonal festivals, sky events, travel windows, and thoughtful bucket list ideas with cited web sources.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-wrap items-center gap-2.5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)]"
      >
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask about 2027 dates, travel, holidays, or seasonal ideas..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-2.5 pr-3 pl-10 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>
        <select
          value={monthFilter}
          onChange={(e) => setMonthFilter(e.target.value)}
          aria-label="Month context"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 text-xs outline-none"
        >
          <option value="">All of 2027</option>
          {MONTH_THEMES.map((m) => (
            <option key={m.name} value={m.name}>
              {m.name} 2027
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-xs font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] disabled:opacity-60 whitespace-nowrap"
        >
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
          Search 2027
        </button>
      </form>

      {/* Starter prompts */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setQuery(s);
              void runSearch(s);
            }}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
          >
            {s}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-[#e7c4c4] bg-[#fdf2f2] px-4 py-3 text-sm text-[#8d3838]">
          {error}
        </div>
      )}

      {loading && (
        <div className="flex items-center gap-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-sm text-[var(--text-secondary)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
          Gathering grounded 2027 notes...
        </div>
      )}

      {answer && !loading && (
        <article className="space-y-5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Notes for your 2027 planner
            </h2>
            <button
              type="button"
              onClick={handleSaveAsGoal}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
            >
              <Plus className="h-3.5 w-3.5" />
              {savedNotice ? 'Saved to goals' : 'Save topic as goal'}
            </button>
          </div>

          <SafeMarkdown content={answer} />

          {sources.length > 0 && (
            <div className="border-t border-[var(--border-subtle)] pt-4">
              <p className="text-xs font-medium text-[var(--text-muted)]">Sources</p>
              <ul className="mt-2 flex flex-wrap gap-3">
                {sources.map((src) => {
                  const safe = safeExternalHref(src.url);
                  if (!safe) return null;
                  return (
                    <li key={safe}>
                      <a
                        href={safe}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-2 hover:decoration-[var(--accent)]"
                      >
                        <ExternalLink className="h-3 w-3" />
                        {src.title}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </article>
      )}
    </div>
  );
}
