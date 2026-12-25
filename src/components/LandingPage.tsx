import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, Sparkles } from 'lucide-react';
import { COVERS, MONTH_THEMES } from '../data/themes';
import { getCountdownTo2027, pad2 } from '../utils/calendar2027';
import type { CoverId, NavSection } from '../types/planner';
import { StationeryDesk3D } from './StationeryDesk3D';
import { StickerArt } from './StickerArt';

interface LandingPageProps {
  coverId: CoverId;
  animationsEnabled: boolean;
  onChangeCover: (id: CoverId) => void;
  onOpenPlanner: (targetSection?: NavSection, monthIndex?: number) => void;
  onOpenAuth: () => void;
}

export function LandingPage({
  coverId,
  animationsEnabled,
  onChangeCover,
  onOpenPlanner,
  onOpenAuth,
}: LandingPageProps) {
  const [countdown, setCountdown] = useState(() => getCountdownTo2027());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getCountdownTo2027());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const coverCards = COVERS.filter((c) => c.imageUrl);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/92 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:gap-8 sm:px-6">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="font-display truncate text-base font-semibold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 sm:text-lg"
          >
            2027 — The Little Planner
          </button>

          <nav className="hidden items-center gap-7 text-sm text-[var(--text-secondary)] md:flex">
            <a href="#year-palette" className="transition-colors hover:text-[var(--text-primary)] whitespace-nowrap shrink-0">
              Months
            </a>
            <a href="#covers" className="transition-colors hover:text-[var(--text-primary)] whitespace-nowrap shrink-0">
              Covers
            </a>
            <button
              type="button"
              onClick={() => onOpenPlanner('stickers')}
              className="transition-colors hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
            >
              Stickers
            </button>
            <button
              type="button"
              onClick={onOpenAuth}
              className="transition-colors hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
            >
              Sign in
            </button>
          </nav>

          <button
            type="button"
            onClick={() => onOpenPlanner('home')}
            className="rounded-xl bg-[var(--accent)] px-3 py-2 text-xs font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0 sm:px-4"
          >
            <span className="hidden sm:inline">Open my planner</span>
            <span className="sm:hidden">Open</span>
          </button>
        </div>
      </header>

      {/* Hero Split */}
      <main>
        <section className="mx-auto grid max-w-6xl items-stretch gap-10 px-6 pt-12 pb-16 lg:grid-cols-12 lg:pt-16 lg:pb-20">
          <div className="relative flex flex-col justify-center lg:col-span-5">
            {animationsEnabled && (
              <>
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-6 -left-8 hidden lg:block"
                  animate={{ y: [0, -8, 0], rotate: [-12, -8, -12] }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <StickerArt stickerId="fl-daisy" size={44} />
                </motion.div>
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2 -bottom-4 hidden lg:block"
                  animate={{ y: [0, 7, 0], rotate: [10, 6, 10] }}
                  transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <StickerArt stickerId="bw-silk" size={42} />
                </motion.div>
              </>
            )}

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="text-xs font-medium tracking-wide text-[var(--accent)]"
            >
              Digital stationery · January – December 2027
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.05 }}
              className="font-display mt-4 text-balance text-[clamp(2.4rem,4.5vw,3.9rem)] leading-[1.06] font-semibold tracking-tight text-[var(--text-primary)]"
            >
              A little space for everything 2027.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12 }}
              className="mt-5 max-w-md text-base leading-relaxed text-[var(--text-secondary)]"
            >
              Plan your days, collect your thoughts, and make room for the little things. All twelve months of 2027 crafted like a warm linen notebook you can carry everywhere.
            </motion.p>

            {/* Countdown to January 1, 2027 */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18 }}
              className="mt-7 border-y border-[var(--border-subtle)] py-4"
            >
              {countdown.isPast ? (
                <p className="text-sm text-[var(--text-secondary)]">
                  Welcome to 2027 — your fresh pages are ready.
                </p>
              ) : (
                <div className="flex flex-wrap items-baseline gap-6 tabular-nums">
                  <span className="text-xs font-medium text-[var(--text-muted)]">Until Jan 1, 2027</span>
                  <div className="flex items-baseline gap-5">
                    <div>
                      <span className="font-display text-2xl font-semibold text-[var(--text-primary)]">{countdown.days}</span>
                      <span className="ml-1 text-xs text-[var(--text-muted)]">days</span>
                    </div>
                    <div>
                      <span className="font-display text-2xl font-semibold text-[var(--text-primary)]">{pad2(countdown.hours)}</span>
                      <span className="ml-1 text-xs text-[var(--text-muted)]">hrs</span>
                    </div>
                    <div>
                      <span className="font-display text-2xl font-semibold text-[var(--text-primary)]">{pad2(countdown.minutes)}</span>
                      <span className="ml-1 text-xs text-[var(--text-muted)]">min</span>
                    </div>
                    <div>
                      <span className="font-display text-2xl font-semibold text-[var(--text-primary)]">{pad2(countdown.seconds)}</span>
                      <span className="ml-1 text-xs text-[var(--text-muted)]">sec</span>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24 }}
              className="mt-7 flex flex-wrap items-center gap-3.5"
            >
              <button
                type="button"
                onClick={() => onOpenPlanner('home')}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-medium text-[var(--accent-ink)] shadow-[var(--shadow-card)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap"
              >
                Open my planner
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenPlanner('year')}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-muted)] whitespace-nowrap"
              >
                <Calendar className="h-4 w-4 text-[var(--accent)]" />
                Explore the year
              </button>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="h-[420px] sm:h-[480px] lg:col-span-7 lg:h-[540px]"
          >
            <StationeryDesk3D coverId={coverId} onChangeCover={onChangeCover} />
          </motion.div>
        </section>

        {/* Twelve Months Ribbon */}
        <section id="year-palette" className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 py-16">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-semibold text-[var(--text-primary)]">
                  Twelve chapters, one gentle rhythm.
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
                  Each month carries its own muted paper tint, seasonal focus, and calendar view. Select any chapter to step directly inside.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenPlanner('year')}
                className="text-sm font-medium text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-4 hover:decoration-[var(--accent)] whitespace-nowrap"
              >
                See full 2027 grid
              </button>
            </div>

            <div className="mt-9 grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {MONTH_THEMES.map((m) => (
                <button
                  key={m.name}
                  type="button"
                  onClick={() => onOpenPlanner('calendar', m.monthIndex)}
                  className="group rounded-2xl border p-4 text-left transition-transform duration-200 hover:-translate-y-0.5"
                  style={{
                    backgroundColor: m.tint,
                    borderColor: m.border,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs tabular-nums" style={{ color: m.accent }}>
                      {pad2(m.monthIndex + 1)}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">{m.season}</span>
                  </div>
                  <p className="font-display mt-3 text-lg font-semibold text-[var(--text-primary)]">
                    {m.name}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-snug text-[var(--text-secondary)]">
                    {m.phrase}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Cover Collection Showcase */}
        <section id="covers" className="mx-auto max-w-6xl px-6 py-20">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-semibold text-[var(--text-primary)]">
              Choose the cover you love opening.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Switch effortlessly between linen, sakura washi, and botanical meadow editions — plus five coordinated color palettes and three editorial typography pairings.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {coverCards.map((cover) => {
              const selected = coverId === cover.id;
              return (
                <button
                  key={cover.id}
                  type="button"
                  onClick={() => {
                    onChangeCover(cover.id);
                    onOpenPlanner('home');
                  }}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-left shadow-[var(--shadow-card)] transition-transform duration-200 hover:-translate-y-1"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden" style={{ background: cover.gradient }}>
                    {cover.imageUrl && (
                      <img
                        src={cover.imageUrl}
                        alt={cover.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                        {cover.name}
                      </h3>
                      <span className="text-xs font-medium text-[var(--accent)]">
                        {selected ? 'Active cover' : 'Use cover'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {cover.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quiet Capabilities Row */}
          <div className="mt-16 grid gap-8 border-t border-[var(--border-subtle)] pt-12 md:grid-cols-3">
            <div>
              <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                01. Daily, weekly & monthly rhythm
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                Time-block your mornings, set weekly priorities, reflect at month’s end, and toggle seamlessly between Monday and Sunday calendar starts.
              </p>
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                02. Stickers, notes & quiet habits
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                Decorate scrapbook pages with pastel stickers and washi tape, write Markdown notes, track habit streaks, and celebrate completed goals.
              </p>
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                03. Local-first & synced to the cloud
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                Everything saves instantly in your browser and exports as JSON anytime. Sign in with Google or email to keep your planner synced across devices.
              </p>
            </div>
          </div>

          {/* Quiet final call to action */}
          <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-8 py-10 paper-dots sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                Ready for page one?
              </h2>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                Your 2027 planner opens straight away — no account required to begin.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenPlanner('assistant')}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] whitespace-nowrap"
              >
                <Sparkles className="h-4 w-4 text-[var(--accent)]" />
                Plan 2027 ideas
              </button>
              <button
                type="button"
                onClick={() => onOpenPlanner('home')}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-2.5 text-sm font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] whitespace-nowrap"
              >
                Open my planner
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-subtle)] py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 text-xs text-[var(--text-muted)]">
          <span className="font-display text-sm text-[var(--text-secondary)]">2027 — The Little Planner</span>
          <span>Made for quiet mornings, thoughtful days, and gentle progress.</span>
        </div>
      </footer>
    </div>
  );
}
