import { useRef, useState } from 'react';
import { RotateCw, Trash2, ZoomIn, ZoomOut } from 'lucide-react';
import type { PlacedSticker } from '../types/planner';
import { StickerArt } from './StickerArt';
import { WASHI_TAPES } from '../data/stickers';

interface StickerCanvasProps {
  surface: string;
  stickers: PlacedSticker[];
  onAddSticker: (stickerId: string, surface: string, x: number, y: number) => void;
  onUpdateSticker: (id: string, patch: Partial<PlacedSticker>) => void;
  onRemoveSticker: (id: string) => void;
  compact?: boolean;
  showWashi?: boolean;
}

export function StickerCanvas({
  surface,
  stickers,
  onAddSticker,
  onUpdateSticker,
  onRemoveSticker,
  compact = false,
  showWashi = true,
}: StickerCanvasProps) {
  const boardRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const draggingRef = useRef<{ id: string; startX: number; startY: number; origX: number; origY: number } | null>(null);

  const surfaceStickers = stickers.filter((s) => s.surface === surface);

  const handlePointerDown = (e: React.PointerEvent, s: PlacedSticker) => {
    e.stopPropagation();
    setSelectedId(s.id);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    draggingRef.current = {
      id: s.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: s.x,
      origY: s.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = draggingRef.current;
    const rect = boardRef.current?.getBoundingClientRect();
    if (!drag || !rect) return;
    const dx = ((e.clientX - drag.startX) / rect.width) * 100;
    const dy = ((e.clientY - drag.startY) / rect.height) * 100;
    const nx = Math.min(90, Math.max(2, drag.origX + dx));
    const ny = Math.min(84, Math.max(4, drag.origY + dy));
    onUpdateSticker(drag.id, { x: nx, y: ny });
  };

  const handlePointerUp = () => {
    draggingRef.current = null;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const stickerId = e.dataTransfer.getData('text/sticker-id');
    const rect = boardRef.current?.getBoundingClientRect();
    if (!stickerId || !rect) return;
    const x = Math.min(88, Math.max(4, ((e.clientX - rect.left) / rect.width) * 100 - 4));
    const y = Math.min(80, Math.max(6, ((e.clientY - rect.top) / rect.height) * 100 - 6));
    onAddSticker(stickerId, surface, x, y);
  };

  return (
    <div
      ref={boardRef}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onClick={() => setSelectedId(null)}
      className={`relative w-full overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] paper-dots select-none ${
        compact ? 'min-h-[210px]' : 'min-h-[420px]'
      }`}
    >
      {showWashi && (
        <>
          <div
            aria-hidden="true"
            className="washi-tape pointer-events-none absolute -top-2 left-8 h-5 w-28 -rotate-6 rounded-[2px]"
            style={{ background: WASHI_TAPES[0].bg }}
          />
          <div
            aria-hidden="true"
            className="washi-tape pointer-events-none absolute -top-2 right-10 h-5 w-24 rotate-6 rounded-[2px]"
            style={{ background: WASHI_TAPES[1].bg }}
          />
        </>
      )}

      {surfaceStickers.length === 0 && (
        <div className="pointer-events-none flex h-full min-h-[210px] items-center justify-center px-6 text-center text-sm text-[var(--text-muted)]">
          Drag a sticker from the tray or click any sticker to place it on this page.
        </div>
      )}

      {surfaceStickers.map((s) => {
        const selected = selectedId === s.id;
        return (
          <div
            key={s.id}
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              transform: `rotate(${s.rotation}deg) scale(${s.scale})`,
            }}
            onPointerDown={(e) => handlePointerDown(e, s)}
            onClick={(e) => e.stopPropagation()}
            className={`absolute cursor-grab touch-none active:cursor-grabbing ${
              selected ? 'z-20 rounded-2xl ring-2 ring-[var(--accent)] ring-offset-2' : 'z-10'
            }`}
          >
            <StickerArt stickerId={s.stickerId} size={compact ? 48 : 62} />
            {selected && (
              <div
                className="absolute -bottom-9 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 shadow-md"
                onPointerDown={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => onUpdateSticker(s.id, { scale: Math.max(0.6, +(s.scale - 0.15).toFixed(2)) })}
                  aria-label="Shrink sticker"
                  className="rounded-full p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
                >
                  <ZoomOut className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSticker(s.id, { scale: Math.min(2, +(s.scale + 0.15).toFixed(2)) })}
                  aria-label="Enlarge sticker"
                  className="rounded-full p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
                >
                  <ZoomIn className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSticker(s.id, { rotation: (s.rotation + 15) % 360 })}
                  aria-label="Rotate sticker"
                  className="rounded-full p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
                >
                  <RotateCw className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveSticker(s.id)}
                  aria-label="Remove sticker"
                  className="rounded-full p-1 text-[#b14c4c] hover:bg-[#fbeeee]"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
