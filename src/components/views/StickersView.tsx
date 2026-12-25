import { useState } from 'react';
import { STICKER_CATEGORIES, STICKERS, WASHI_TAPES } from '../../data/stickers';
import type { PlacedSticker, StickerCategory } from '../../types/planner';
import { StickerArt } from '../StickerArt';
import { StickerCanvas } from '../StickerCanvas';

interface StickersViewProps {
  stickers: PlacedSticker[];
  onAddSticker: (stickerId: string, surface: string, x: number, y: number) => void;
  onUpdateSticker: (id: string, patch: Partial<PlacedSticker>) => void;
  onRemoveSticker: (id: string) => void;
}

export function StickersView({
  stickers,
  onAddSticker,
  onUpdateSticker,
  onRemoveSticker,
}: StickersViewProps) {
  const [category, setCategory] = useState<'All' | StickerCategory>('All');
  const filtered = category === 'All' ? STICKERS : STICKERS.filter((s) => s.category === category);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-[var(--text-muted)]">Stationery drawer & scrapbook</p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-[var(--text-primary)]">
          Sticker collection
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Drag stickers onto the board below, or click any sticker to drop it in. Click a placed sticker to resize, rotate, or remove it.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {(['All', ...STICKER_CATEGORIES] as const).map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Tray */}
      <div className="grid grid-cols-3 gap-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9">
        {filtered.map((st) => (
          <button
            key={st.id}
            type="button"
            draggable
            onDragStart={(e) => e.dataTransfer.setData('text/sticker-id', st.id)}
            onClick={() => onAddSticker(st.id, 'scrapbook', 12 + Math.random() * 68, 12 + Math.random() * 60)}
            className="flex flex-col items-center gap-1.5 rounded-2xl p-2 transition-transform hover:-translate-y-0.5 hover:bg-[var(--bg-surface-muted)]/60"
          >
            <StickerArt stickerId={st.id} size={52} />
            <span className="truncate text-[10px] text-[var(--text-secondary)]">{st.label}</span>
          </button>
        ))}
      </div>

      {/* Interactive Scrapbook Board */}
      <StickerCanvas
        surface="scrapbook"
        stickers={stickers}
        onAddSticker={onAddSticker}
        onUpdateSticker={onUpdateSticker}
        onRemoveSticker={onRemoveSticker}
      />

      {/* Washi Tape Collection */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)]">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">Washi tape palette</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {WASHI_TAPES.map((wt) => (
            <div key={wt.id} className="space-y-2">
              <div className="washi-tape h-7 w-full rounded-sm" style={{ background: wt.bg }} />
              <p className="text-xs text-[var(--text-secondary)]">{wt.label}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
