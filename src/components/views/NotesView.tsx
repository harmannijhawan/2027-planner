import { useState } from 'react';
import { Eye, PenLine, Pin, Plus, Search, Trash2 } from 'lucide-react';
import type { NoteItem } from '../../types/planner';
import { SafeMarkdown } from '../SafeMarkdown';

interface NotesViewProps {
  notes: NoteItem[];
  defaultDateKey: string;
  onAddNote: (note: Omit<NoteItem, 'id' | 'updatedAt'>) => string;
  onUpdateNote: (id: string, patch: Partial<NoteItem>) => void;
  onDeleteNote: (id: string) => void;
}

export function NotesView({
  notes,
  defaultDateKey,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}: NotesViewProps) {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(notes[0]?.id ?? '');
  const [preview, setPreview] = useState(false);

  const filtered = [...notes]
    .filter((n) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    });

  const activeNote = notes.find((n) => n.id === selectedId) ?? filtered[0] ?? null;

  const createNew = () => {
    const id = onAddNote({
      title: 'Untitled note',
      category: 'Personal',
      content: '# New note\n\nWrite anything you want to remember...',
      dateKey: defaultDateKey,
      pinned: false,
    });
    setSelectedId(id);
    setPreview(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">Thoughts, lists & reading logs</p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[var(--text-primary)]">Notes</h1>
        </div>
        <button
          type="button"
          onClick={createNew}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          New note
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Note List */}
        <aside className="space-y-3 lg:col-span-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notes..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pr-3 pl-9 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="space-y-2">
            {filtered.length === 0 ? (
              <p className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-center text-xs text-[var(--text-muted)]">
                No matching notes.
              </p>
            ) : (
              filtered.map((n) => {
                const active = activeNote?.id === n.id;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setSelectedId(n.id)}
                    className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]/50'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-muted)]/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate font-display text-base font-semibold text-[var(--text-primary)]">
                        {n.title || 'Untitled note'}
                      </p>
                      {n.pinned && <Pin className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />}
                    </div>
                    <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                      {n.category} · {n.dateKey}
                    </p>
                    <p className="mt-1.5 line-clamp-2 text-xs text-[var(--text-secondary)]">
                      {n.content.replace(/[#>*`]/g, '')}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Editor */}
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] lg:col-span-8">
          {!activeNote ? (
            <div className="flex h-64 items-center justify-center text-sm text-[var(--text-muted)]">
              Select a note or create a fresh page to start writing.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                <input
                  type="text"
                  value={activeNote.title}
                  onChange={(e) => onUpdateNote(activeNote.id, { title: e.target.value })}
                  aria-label="Note title"
                  className="font-display min-w-[180px] flex-1 bg-transparent text-2xl font-semibold text-[var(--text-primary)] outline-none"
                />
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onUpdateNote(activeNote.id, { pinned: !activeNote.pinned })}
                    aria-label={activeNote.pinned ? 'Unpin note' : 'Pin note'}
                    className={`rounded-xl border px-2.5 py-1.5 text-xs ${
                      activeNote.pinned
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <Pin className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreview((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
                  >
                    {preview ? <PenLine className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {preview ? 'Edit' : 'Preview'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(activeNote.id)}
                    aria-label={`Delete note ${activeNote.title}`}
                    className="rounded-xl border border-[var(--border-subtle)] p-1.5 text-[var(--text-muted)] hover:bg-[#fbeeee] hover:text-[#a84646]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 text-xs">
                <label className="flex items-center gap-2 text-[var(--text-muted)]">
                  <span>Category</span>
                  <input
                    type="text"
                    value={activeNote.category}
                    onChange={(e) => onUpdateNote(activeNote.id, { category: e.target.value })}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[var(--text-primary)] outline-none"
                  />
                </label>
                <label className="flex items-center gap-2 text-[var(--text-muted)]">
                  <span>Date</span>
                  <input
                    type="date"
                    value={activeNote.dateKey}
                    onChange={(e) => onUpdateNote(activeNote.id, { dateKey: e.target.value })}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono text-[var(--text-primary)] outline-none"
                  />
                </label>
              </div>

              {preview ? (
                <div className="min-h-[320px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/55 p-5">
                  <SafeMarkdown content={activeNote.content} />
                </div>
              ) : (
                <textarea
                  rows={14}
                  value={activeNote.content}
                  onChange={(e) => onUpdateNote(activeNote.id, { content: e.target.value })}
                  placeholder="Write using Markdown (# headings, **bold**, - lists, > quotes)..."
                  className="w-full resize-y rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/55 p-4 font-mono text-sm leading-relaxed text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                />
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
