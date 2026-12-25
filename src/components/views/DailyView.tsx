import { useState, type FormEvent } from 'react';
import { Check, ChevronLeft, ChevronRight, Plus, Sparkles, Trash2, Loader2 } from 'lucide-react';
import { MOODS, MONTH_THEMES } from '../../data/themes';
import { STICKERS } from '../../data/stickers';
import { addDays, formatReadableDate, parseDateKey } from '../../utils/calendar2027';
import type {
  DailyEntry,
  Habit,
  MoodId,
  PageBackground,
  PlacedSticker,
  TaskItem,
  TimeBlock,
} from '../../types/planner';
import { StickerCanvas } from '../StickerCanvas';
import { StickerArt } from '../StickerArt';

interface DailyViewProps {
  dateKey: string;
  entry: DailyEntry;
  habits: Habit[];
  placedStickers: PlacedSticker[];
  onChangeDate: (dateKey: string) => void;
  onUpdateEntry: (dateKey: string, patch: Partial<DailyEntry>) => void;
  onToggleTask: (dateKey: string, list: 'priorities' | 'tasks', id: string) => void;
  onAddTask: (dateKey: string, list: 'priorities' | 'tasks', title: string, priority: TaskItem['priority']) => void;
  onDeleteTask: (dateKey: string, list: 'priorities' | 'tasks', id: string) => void;
  onAddTimeBlock: (dateKey: string, block: Omit<TimeBlock, 'id'>) => void;
  onToggleTimeBlock: (dateKey: string, id: string) => void;
  onDeleteTimeBlock: (dateKey: string, id: string) => void;
  onToggleHabit: (habitId: string, dateKey: string) => void;
  onAddSticker: (stickerId: string, surface: string, x: number, y: number) => void;
  onUpdateSticker: (id: string, patch: Partial<PlacedSticker>) => void;
  onRemoveSticker: (id: string) => void;
}

const HOURS = Array.from({ length: 16 }, (_, i) => i + 6); // 6:00 - 21:00
const BLOCK_COLORS = ['#f3d5dc', '#dce8dd', '#dce8f2', '#e8e0f2', '#f6e7bf'];

export function DailyView({
  dateKey,
  entry,
  habits,
  placedStickers,
  onChangeDate,
  onUpdateEntry,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onAddTimeBlock,
  onToggleTimeBlock,
  onDeleteTimeBlock,
  onToggleHabit,
  onAddSticker,
  onUpdateSticker,
  onRemoveSticker,
}: DailyViewProps) {
  const [newPriority, setNewPriority] = useState('');
  const [newTask, setNewTask] = useState('');
  const [blockHour, setBlockHour] = useState(9);
  const [blockTitle, setBlockTitle] = useState('');
  const [blockColor, setBlockColor] = useState(BLOCK_COLORS[0]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const { monthIndex } = parseDateKey(dateKey);
  const theme = MONTH_THEMES[monthIndex];

  const bgClass =
    entry.background === 'dots'
      ? 'paper-dots'
      : entry.background === 'lined'
        ? 'paper-lined'
        : entry.background === 'grid'
          ? 'paper-grid'
          : '';

  const handlePrioritySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newPriority.trim()) return;
    onAddTask(dateKey, 'priorities', newPriority.trim(), 'high');
    setNewPriority('');
  };

  const handleTaskSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    onAddTask(dateKey, 'tasks', newTask.trim(), 'medium');
    setNewTask('');
  };

  const handleBlockSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!blockTitle.trim()) return;
    onAddTimeBlock(dateKey, { hour: blockHour, title: blockTitle.trim(), color: blockColor, done: false });
    setBlockTitle('');
  };

  const suggestPlanWithAi = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const resp = await fetch('/api/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal: entry.focus || entry.dailyGoal || 'A calm, productive day in 2027',
          mode: 'plan_day',
          context: formatReadableDate(dateKey),
        }),
      });
      const json = (await resp.json()) as { items?: string[]; error?: string };
      if (!resp.ok || !json.items) {
        setAiError(json.error || 'Could not generate suggestions right now.');
        return;
      }
      json.items.slice(0, 3).forEach((item) => {
        onAddTask(dateKey, 'tasks', item, 'medium');
      });
    } catch {
      setAiError('Unable to reach smart helper right now.');
    } finally {
      setAiLoading(false);
    }
  };

  const surface = `daily:${dateKey}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium" style={{ color: theme.accent }}>
            Daily planner · {theme.name}
          </p>
          <h1 className="font-display mt-1 text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
            {formatReadableDate(dateKey)}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 text-xs">
            {(['plain', 'dots', 'lined', 'grid'] as PageBackground[]).map((bg) => (
              <button
                key={bg}
                type="button"
                onClick={() => onUpdateEntry(dateKey, { background: bg })}
                className={`rounded-lg px-2.5 py-1 capitalize transition-colors ${
                  entry.background === bg
                    ? 'bg-[var(--bg-surface-muted)] font-medium text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {bg}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
            <button
              type="button"
              onClick={() => onChangeDate(addDays(dateKey, -1))}
              aria-label="Previous day"
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <input
              type="date"
              value={dateKey}
              onChange={(e) => e.target.value && onChangeDate(e.target.value)}
              aria-label="Select date"
              className="bg-transparent px-1 font-mono text-xs text-[var(--text-primary)] outline-none"
            />
            <button
              type="button"
              onClick={() => onChangeDate(addDays(dateKey, 1))}
              aria-label="Next day"
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Spread */}
      <div className={`grid gap-6 rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-7 lg:grid-cols-12 ${bgClass}`}>
        {/* Left Page */}
        <div className="space-y-6 lg:col-span-6">
          <div>
            <label className="block">
              <span className="text-xs font-medium text-[var(--text-muted)]">Today’s focus & intention</span>
              <input
                type="text"
                value={entry.focus}
                onChange={(e) => onUpdateEntry(dateKey, { focus: e.target.value })}
                placeholder="What would make today feel lovely?"
                className="font-display mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 px-3.5 py-2.5 text-lg text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              />
            </label>
          </div>

          {/* Top Priorities */}
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">Top priorities</h2>
            <form onSubmit={handlePrioritySubmit} className="mt-2 flex gap-2">
              <input
                type="text"
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
                placeholder="Add a priority..."
                className="min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm outline-none focus:border-[var(--accent)]"
              />
              <button
                type="submit"
                aria-label="Add priority"
                className="rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </form>
            <ul className="mt-2.5 space-y-1.5">
              {entry.priorities.map((item) => (
                <li key={item.id} className="flex items-center gap-2.5 rounded-xl bg-[var(--bg-canvas)]/75 px-3 py-2">
                  <button
                    type="button"
                    onClick={() => onToggleTask(dateKey, 'priorities', item.id)}
                    aria-label={item.done ? `Uncheck ${item.title}` : `Check ${item.title}`}
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      item.done ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                    }`}
                  >
                    {item.done && <Check className="h-3.5 w-3.5" />}
                  </button>
                  <span className={`flex-1 text-sm ${item.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
                    {item.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(dateKey, 'priorities', item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="p-1 text-[var(--text-muted)] hover:text-[#a84646]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* To-do list */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">To-do list</h2>
              <button
                type="button"
                onClick={suggestPlanWithAi}
                disabled={aiLoading}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--accent)] hover:bg-[var(--bg-surface-muted)] disabled:opacity-50"
              >
                {aiLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                Suggest steps
              </button>
            </div>
            {aiError && <p className="mt-1 text-xs text-[#a13d3d]">{aiError}</p>}
            <form onSubmit={handleTaskSubmit} className="mt-2 flex gap-2">
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Add a task..."
                className="min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm outline-none focus:border-[var(--accent)]"
              />
              <button
                type="submit"
                aria-label="Add task"
                className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </form>
            <ul className="mt-2.5 space-y-1.5">
              {entry.tasks.map((item) => (
                <li key={item.id} className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 hover:bg-[var(--bg-canvas)]/70">
                  <button
                    type="button"
                    onClick={() => onToggleTask(dateKey, 'tasks', item.id)}
                    aria-label={item.done ? `Uncheck ${item.title}` : `Check ${item.title}`}
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      item.done ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                    }`}
                  >
                    {item.done && <Check className="h-3.5 w-3.5" />}
                  </button>
                  <span className={`flex-1 text-sm ${item.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
                    {item.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(dateKey, 'tasks', item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="p-1 text-[var(--text-muted)] hover:text-[#a84646]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Mood & Gratitude */}
          <div className="space-y-4 border-t border-[var(--border-subtle)] pt-5">
            <div>
              <span className="text-xs font-medium text-[var(--text-muted)]">Mood</span>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {MOODS.map((m) => {
                  const active = entry.mood === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onUpdateEntry(dateKey, { mood: m.id as MoodId })}
                      className="rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors"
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

            <div>
              <span className="text-xs font-medium text-[var(--text-muted)]">Three small gratitudes</span>
              <div className="mt-2 space-y-2">
                {[0, 1, 2].map((idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={entry.gratitude[idx] ?? ''}
                    onChange={(e) => {
                      const next: [string, string, string] = [...entry.gratitude] as [string, string, string];
                      next[idx] = e.target.value;
                      onUpdateEntry(dateKey, { gratitude: next });
                    }}
                    placeholder={`Gratitude ${idx + 1}...`}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 px-3 py-1.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Page */}
        <div className="space-y-6 lg:col-span-6 lg:border-l lg:border-[var(--border-subtle)] lg:pl-7">
          {/* Time-blocking Schedule */}
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">Time-blocking schedule</h2>
            <form onSubmit={handleBlockSubmit} className="mt-2.5 flex flex-wrap gap-2">
              <select
                value={blockHour}
                onChange={(e) => setBlockHour(Number(e.target.value))}
                aria-label="Schedule hour"
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)] outline-none"
              >
                {HOURS.map((h) => (
                  <option key={h} value={h}>
                    {String(h).padStart(2, '0')}:00
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={blockTitle}
                onChange={(e) => setBlockTitle(e.target.value)}
                placeholder="Focus block..."
                className="min-w-[140px] flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm outline-none focus:border-[var(--accent)]"
              />
              <div className="flex items-center gap-1">
                {BLOCK_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setBlockColor(c)}
                    aria-label={`Choose block tint ${c}`}
                    className={`h-5 w-5 rounded-full border ${blockColor === c ? 'ring-2 ring-[var(--accent)]' : 'border-black/10'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
              >
                Add
              </button>
            </form>

            <div className="mt-3 max-h-[260px] space-y-1.5 overflow-y-auto pr-1">
              {[...entry.timeBlocks]
                .sort((a, b) => a.hour - b.hour)
                .map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] px-3 py-2"
                    style={{ backgroundColor: b.color }}
                  >
                    <span className="font-mono text-xs text-[#4a3e36] tabular-nums">
                      {String(b.hour).padStart(2, '0')}:00
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleTimeBlock(dateKey, b.id)}
                      className={`flex-1 text-left text-sm text-[#2c2420] ${b.done ? 'line-through opacity-60' : ''}`}
                    >
                      {b.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTimeBlock(dateKey, b.id)}
                      aria-label={`Remove block ${b.title}`}
                      className="p-0.5 text-[#5c4d44] hover:text-[#9c3a3a]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              {entry.timeBlocks.length === 0 && (
                <p className="py-4 text-center text-xs text-[var(--text-muted)]">
                  Add time blocks above to gently shape your day.
                </p>
              )}
            </div>
          </div>

          {/* Daily Habits Check */}
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">Habit check-ins</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {habits.map((h) => {
                const done = Boolean(h.completions[dateKey]);
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => onToggleHabit(h.id, dateKey)}
                    className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors"
                    style={{
                      borderColor: h.color,
                      backgroundColor: done ? h.color : 'var(--bg-surface)',
                      color: done ? '#ffffff' : 'var(--text-primary)',
                    }}
                  >
                    {done && <Check className="h-3 w-3" />}
                    {h.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Daily Notes & Daily Goal */}
          <div className="space-y-3">
            <label className="block">
              <span className="text-xs font-medium text-[var(--text-muted)]">Daily goal</span>
              <input
                type="text"
                value={entry.dailyGoal}
                onChange={(e) => onUpdateEntry(dateKey, { dailyGoal: e.target.value })}
                placeholder="One calm thing to carry through today..."
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[var(--text-muted)]">Notes</span>
              <textarea
                rows={4}
                value={entry.notes}
                onChange={(e) => onUpdateEntry(dateKey, { notes: e.target.value })}
                placeholder="Thoughts, reminders, or tiny observations..."
                className="mt-1 w-full resize-y rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 p-3 text-sm leading-relaxed outline-none focus:border-[var(--accent)]"
              />
            </label>
          </div>

          {/* Daily Sticker Corner */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--text-muted)]">Page sticker corner</span>
              <div className="flex gap-1.5 overflow-x-auto">
                {STICKERS.slice(0, 6).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/sticker-id', st.id)}
                    onClick={() => onAddSticker(st.id, surface, 12 + Math.random() * 62, 16 + Math.random() * 48)}
                    aria-label={`Place ${st.label} sticker`}
                    className="transition-transform hover:scale-110"
                  >
                    <StickerArt stickerId={st.id} size={32} />
                  </button>
                ))}
              </div>
            </div>
            <StickerCanvas
              surface={surface}
              stickers={placedStickers}
              onAddSticker={onAddSticker}
              onUpdateSticker={onUpdateSticker}
              onRemoveSticker={onRemoveSticker}
              compact
            />
          </div>
        </div>
      </div>
    </div>
  );
}
