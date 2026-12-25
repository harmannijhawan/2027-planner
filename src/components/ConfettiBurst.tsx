import { motion, AnimatePresence } from 'framer-motion';

interface ConfettiBurstProps {
  triggerKey: number;
  enabled?: boolean;
}

const PIECES = [
  { x: -110, y: -90, r: -140, c: '#d8899f', s: 9 },
  { x: -75, y: -125, r: 90, c: '#d9b566', s: 7 },
  { x: -40, y: -105, r: -80, c: '#7fa484', s: 8 },
  { x: 0, y: -135, r: 160, c: '#9b8ec2', s: 9 },
  { x: 42, y: -112, r: -110, c: '#86aec9', s: 8 },
  { x: 78, y: -126, r: 120, c: '#d8899f', s: 7 },
  { x: 112, y: -88, r: -155, c: '#e0b36a', s: 9 },
  { x: -95, y: -45, r: 75, c: '#9b8ec2', s: 6 },
  { x: -55, y: -62, r: -60, c: '#86aec9', s: 7 },
  { x: 55, y: -58, r: 100, c: '#7fa484', s: 7 },
  { x: 96, y: -42, r: -90, c: '#d8899f', s: 6 },
  { x: -18, y: -76, r: 130, c: '#e8c474', s: 6 },
  { x: 22, y: -82, r: -120, c: '#a2bfa6', s: 6 },
];

export function ConfettiBurst({ triggerKey, enabled = true }: ConfettiBurstProps) {
  if (!enabled || triggerKey === 0) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center overflow-hidden"
      aria-hidden="true"
    >
      <AnimatePresence>
        <div key={triggerKey} className="relative">
          {PIECES.map((p, idx) => (
            <motion.span
              key={idx}
              initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 0 }}
              animate={{
                opacity: [1, 1, 0],
                x: p.x,
                y: [0, p.y, p.y + 85],
                scale: [0.5, 1.15, 0.7],
                rotate: p.r,
              }}
              transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
              style={{
                position: 'absolute',
                width: p.s,
                height: p.s * 0.65,
                borderRadius: 2,
                backgroundColor: p.c,
              }}
            />
          ))}
        </div>
      </AnimatePresence>
    </div>
  );
}
