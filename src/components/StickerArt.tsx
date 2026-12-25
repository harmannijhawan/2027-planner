import { STICKERS } from '../data/stickers';

interface StickerArtProps {
  stickerId: string;
  size?: number;
  className?: string;
}

export function StickerArt({ stickerId, size = 56, className = '' }: StickerArtProps) {
  const def = STICKERS.find((s) => s.id === stickerId) ?? STICKERS[0];
  const a = def.accent;

  return (
    <div
      className={`inline-flex select-none items-center justify-center rounded-2xl border-2 border-[#fffdf9] shadow-[0_3px_10px_rgba(52,38,30,0.12)] ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: def.bg,
      }}
      title={def.label}
      aria-label={def.label}
    >
      <svg
        width={size * 0.68}
        height={size * 0.68}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {stickerId === 'fl-daisy' && (
          <g>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <ellipse
                key={deg}
                cx="24"
                cy="12"
                rx="4.2"
                ry="8.5"
                fill="#fffdf8"
                stroke="#d6cbb8"
                strokeWidth="1.2"
                transform={`rotate(${deg} 24 24)`}
              />
            ))}
            <circle cx="24" cy="24" r="6" fill={a} />
            <circle cx="22.5" cy="22.5" r="1.5" fill="#f7e2a8" opacity="0.8" />
          </g>
        )}
        {stickerId === 'fl-sakura' && (
          <g>
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                d="M24 22 C18 14, 17 6, 24 8 C31 6, 30 14, 24 22 Z"
                fill="#f8d4de"
                stroke={a}
                strokeWidth="1.2"
                transform={`rotate(${deg} 24 24)`}
              />
            ))}
            <circle cx="24" cy="24" r="3.5" fill="#e6b05c" />
          </g>
        )}
        {stickerId === 'fl-tulip' && (
          <g>
            <path d="M24 28 V42" stroke="#6d8d6f" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M24 38 C17 37 14 31 15 26 C19 29 22 33 24 38 Z" fill="#b7cfb8" stroke="#6d8d6f" strokeWidth="1.1" />
            <path d="M16 14 C16 24 20 29 24 29 C28 29 32 24 32 14 L28 19 L24 10 L20 19 Z" fill="#f0bcc5" stroke={a} strokeWidth="1.4" strokeLinejoin="round" />
          </g>
        )}
        {stickerId === 'st-gold' && (
          <path
            d="M24 7 L28.8 18.2 L41 19.3 L31.7 27.3 L34.5 39.2 L24 32.8 L13.5 39.2 L16.3 27.3 L7 19.3 L19.2 18.2 Z"
            fill="#f7e2ad"
            stroke={a}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        )}
        {stickerId === 'st-twinkle' && (
          <g>
            <path
              d="M24 6 C25.5 18 30 22.5 42 24 C30 25.5 25.5 30 24 42 C22.5 30 18 25.5 6 24 C18 22.5 22.5 18 24 6 Z"
              fill="#e4dcf5"
              stroke={a}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <circle cx="36" cy="11" r="2.2" fill={a} opacity="0.6" />
          </g>
        )}
        {stickerId === 'st-moon' && (
          <path
            d="M30 8 C19 10 13 20 16 30 C19 39 29 43 38 38 C28 38 22 31 22 22 C22 16 25 11 30 8 Z"
            fill="#d9e5f2"
            stroke={a}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        )}
        {stickerId === 'ht-blush' && (
          <path
            d="M24 39 C12 31 8 23 11 16 C14 10 21 11 24 17 C27 11 34 10 37 16 C40 23 36 31 24 39 Z"
            fill="#f4c7d1"
            stroke={a}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        )}
        {stickerId === 'ht-outline' && (
          <path
            d="M24 38 C13 30 9 23 12 16 C15 11 21 12 24 17 C27 12 33 11 36 16 C39 23 35 30 24 38 Z"
            stroke={a}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {stickerId === 'ht-double' && (
          <g>
            <path d="M19 35 C10 29 8 23 10 18 C12 14 17 15 19 19 C21 15 26 14 28 18 C30 23 28 29 19 35 Z" fill="#ebd0df" stroke={a} strokeWidth="1.4" />
            <path d="M31 28 C25 24 24 20 25.5 16.5 C27 14 30 14.5 31 17 C32 14.5 35 14 36.5 16.5 C38 20 37 24 31 28 Z" fill="#f7e2ec" stroke={a} strokeWidth="1.3" />
          </g>
        )}
        {(stickerId === 'bw-silk' || stickerId === 'bw-sage' || stickerId === 'bw-sky') && (
          <g>
            <path
              d="M24 23 C14 12 6 15 8 23 C10 29 18 27 24 23 Z"
              fill={stickerId === 'bw-sage' ? '#d4e5d7' : stickerId === 'bw-sky' ? '#d6e7f4' : '#f7d5dc'}
              stroke={a}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M24 23 C34 12 42 15 40 23 C38 29 30 27 24 23 Z"
              fill={stickerId === 'bw-sage' ? '#d4e5d7' : stickerId === 'bw-sky' ? '#d6e7f4' : '#f7d5dc'}
              stroke={a}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M22 25 L14 40" stroke={a} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M26 25 L34 40" stroke={a} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="24" cy="23" r="4.2" fill="#fffdf9" stroke={a} strokeWidth="1.5" />
          </g>
        )}
        {stickerId === 'fd-matcha' && (
          <g>
            <ellipse cx="24" cy="36" rx="14" ry="3.5" fill="#e8e0d5" stroke="#a69a8d" strokeWidth="1.2" />
            <path d="M14 20 H34 L31.5 34 C31 35.5 17 35.5 16.5 34 Z" fill="#fffdf8" stroke={a} strokeWidth="1.5" />
            <path d="M34 22 C39 22 39 30 33 30" stroke={a} strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <ellipse cx="24" cy="20" rx="10" ry="2.6" fill="#9bb88e" stroke={a} strokeWidth="1" />
            <path d="M20 14 Q21 10 20 8 M27 14 Q28 10 27 8" stroke="#a69a8d" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        )}
        {stickerId === 'fd-croissant' && (
          <path
            d="M8 29 C10 17 17 12 24 12 C31 12 38 17 40 29 C35 31 31 28 29 25 C27 27 21 27 19 25 C17 28 13 31 8 29 Z"
            fill="#f2d6b0"
            stroke={a}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        )}
        {stickerId === 'fd-berry' && (
          <g>
            <path d="M24 14 C14 14 12 25 16 33 C19 38 22 40 24 40 C26 40 29 38 32 33 C36 25 34 14 24 14 Z" fill="#f0b6bc" stroke={a} strokeWidth="1.5" />
            <path d="M18 14 C20 10 23 11 24 14 C25 11 28 10 30 14" stroke="#628666" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <circle cx="20" cy="23" r="1.2" fill="#fffdf8" />
            <circle cx="27" cy="22" r="1.2" fill="#fffdf8" />
            <circle cx="24" cy="29" r="1.2" fill="#fffdf8" />
            <circle cx="20" cy="32" r="1" fill="#fffdf8" />
          </g>
        )}
        {stickerId === 'sd-book' && (
          <g>
            <path d="M8 14 C14 12 20 13 24 17 V37 C20 33 14 32 8 34 Z" fill="#e6edf5" stroke={a} strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M40 14 C34 12 28 13 24 17 V37 C28 33 34 32 40 34 Z" fill="#f4f7fa" stroke={a} strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M12 20 H20 M12 25 H19 M28 20 H36 M28 25 H35" stroke={a} strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
          </g>
        )}
        {stickerId === 'sd-pencil' && (
          <g transform="rotate(-40 24 24)">
            <rect x="20" y="9" width="8" height="22" rx="2" fill="#e7d9c4" stroke={a} strokeWidth="1.5" />
            <path d="M20 31 L24 41 L28 31 Z" fill="#d9c392" stroke={a} strokeWidth="1.4" />
            <line x1="24" y1="31" x2="24" y2="39" stroke={a} strokeWidth="1" />
          </g>
        )}
        {stickerId === 'sd-clip' && (
          <path
            d="M30 16 V32 C30 36 27 39 23.5 39 C20 39 17 36 17 32 V14 C17 10.5 19.5 8 23 8 C26.5 8 29 10.5 29 14 V30 C29 32.2 27.2 34 25 34 C22.8 34 21 32.2 21 30 V16"
            stroke={a}
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
        )}
        {stickerId === 'tr-stamp' && (
          <g>
            <rect x="9" y="11" width="30" height="26" rx="2" fill="#e6f0f7" stroke={a} strokeWidth="1.5" strokeDasharray="3 2" />
            <path d="M15 28 L23 22 L33 17 L27 29 L24 25 Z" fill="#fffdf9" stroke={a} strokeWidth="1.3" strokeLinejoin="round" />
          </g>
        )}
        {stickerId === 'tr-compass' && (
          <g>
            <circle cx="24" cy="24" r="14" fill="#f6efe7" stroke={a} strokeWidth="1.8" />
            <path d="M24 14 L28 24 L24 34 L20 24 Z" fill="#d48c7d" stroke={a} strokeWidth="1.2" />
            <circle cx="24" cy="24" r="2.2" fill="#fffdf9" stroke={a} strokeWidth="1.2" />
          </g>
        )}
        {stickerId === 'tr-ticket' && (
          <g>
            <path d="M8 16 H40 V21 C37 21 37 27 40 27 V32 H8 V27 C11 27 11 21 8 21 Z" fill="#ebe5f5" stroke={a} strokeWidth="1.5" strokeLinejoin="round" />
            <line x1="16" y1="20" x2="16" y2="28" stroke={a} strokeWidth="1.2" strokeDasharray="2 2" />
            <text x="27" y="27" textAnchor="middle" fontSize="8" fill={a} fontFamily="Georgia, serif" fontWeight="600">2027</text>
          </g>
        )}
        {stickerId === 'nt-cloud' && (
          <path
            d="M14 33 H35 C39 33 41 30 41 26.5 C41 23 38.5 20.5 35 20.5 C34.2 15.5 30 12 24.8 12 C19.8 12 15.8 15.4 14.8 20 C11 20.4 8 23.2 8 26.8 C8 30.2 10.6 33 14 33 Z"
            fill="#e4f0f8"
            stroke={a}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        )}
        {stickerId === 'nt-leaf' && (
          <g>
            <path d="M13 36 C12 21 23 11 37 11 C37 25 27 36 13 36 Z" fill="#d9e8db" stroke={a} strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M11 38 L32 16" stroke={a} strokeWidth="1.4" strokeLinecap="round" />
          </g>
        )}
        {stickerId === 'nt-sun' && (
          <g>
            <circle cx="24" cy="24" r="8.5" fill="#f9e6b3" stroke={a} strokeWidth="1.6" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="24"
                y1="7"
                x2="24"
                y2="11"
                stroke={a}
                strokeWidth="2"
                strokeLinecap="round"
                transform={`rotate(${deg} 24 24)`}
              />
            ))}
          </g>
        )}
        {stickerId === 'ob-wax' && (
          <g>
            <path
              d="M24 9 C30 9 32 13 36 15 C40 18 39 24 37 29 C35 34 31 38 25 39 C19 39 14 36 11 31 C8 25 9 19 13 15 C17 11 19 9 24 9 Z"
              fill="#e7b6b6"
              stroke={a}
              strokeWidth="1.5"
            />
            <circle cx="24" cy="24" r="8" stroke={a} strokeWidth="1.3" opacity="0.7" />
          </g>
        )}
        {stickerId === 'ob-candle' && (
          <g>
            <ellipse cx="24" cy="39" rx="10" ry="2.6" fill="#e6dccf" stroke="#a69a8d" strokeWidth="1.2" />
            <rect x="19" y="19" width="10" height="20" rx="2" fill="#fbf3e4" stroke={a} strokeWidth="1.5" />
            <path d="M24 7 C27.5 11.5 27.5 15.5 24 16.5 C20.5 15.5 20.5 11.5 24 7 Z" fill="#f5c97a" stroke={a} strokeWidth="1.2" />
          </g>
        )}
        {stickerId === 'ob-envelope' && (
          <g>
            <rect x="8" y="13" width="32" height="22" rx="3" fill="#fffaf9" stroke={a} strokeWidth="1.5" />
            <path d="M9 15 L24 26 L39 15" stroke={a} strokeWidth="1.4" fill="none" strokeLinejoin="round" />
            <circle cx="24" cy="26" r="3" fill="#eabcc5" stroke={a} strokeWidth="1" />
          </g>
        )}
      </svg>
    </div>
  );
}
