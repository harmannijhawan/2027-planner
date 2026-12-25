import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Loader2, Lock, Mail, User } from 'lucide-react';
import { signInWithGoogle } from '../lib/firebase';
import { COVERS } from '../data/themes';
import { getCountdownTo2027, pad2 } from '../utils/calendar2027';
import type { AuthUser, CoverId } from '../types/planner';
import { StickerArt } from './StickerArt';

interface AuthGateProps {
  coverId: CoverId;
  onAuthenticated: (user: AuthUser, sessionToken?: string) => void;
}

export function AuthGate({ coverId, onAuthenticated }: AuthGateProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState<'google' | 'email' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(() => getCountdownTo2027());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getCountdownTo2027());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const cover =
    COVERS.find((c) => c.id === coverId && c.imageUrl) ??
    COVERS.find((c) => c.imageUrl) ??
    COVERS[0];

  const handleGoogle = async () => {
    setError(null);
    setLoading('google');
    try {
      const cred = await signInWithGoogle();
      const u = cred.user;
      onAuthenticated({
        uid: u.uid,
        email: u.email ?? '',
        displayName: u.displayName ?? u.email?.split('@')[0] ?? 'Planner Friend',
        provider: 'google',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in was cancelled.';
      setError(
        msg.includes('popup-closed')
          ? 'Sign-in window closed before completing.'
          : 'Unable to sign in with Google right now. Please try email sign-in or try again.',
      );
    } finally {
      setLoading(null);
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please enter both your email address and password.');
      return;
    }
    if (mode === 'register' && password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    setLoading('email');
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: trimmedEmail,
          password,
          displayName: mode === 'register' ? displayName.trim() : undefined,
        }),
      });
      const json = (await resp.json()) as { error?: string; token?: string; user?: AuthUser };
      if (!resp.ok || !json.user || !json.token) {
        setError(json.error || 'Could not complete sign-in. Please check your details.');
        return;
      }
      onAuthenticated(json.user, json.token);
      setEmail('');
      setPassword('');
      setDisplayName('');
    } catch {
      setError('Network error while connecting. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[var(--bg-canvas)] px-4 py-8 text-[var(--text-primary)] sm:px-6 lg:px-10">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-soft)] lg:grid-cols-12"
      >
        {/* Left Stationery Cover Panel */}
        <div
          className="relative flex flex-col justify-between overflow-hidden p-8 sm:p-10 lg:col-span-6"
          style={{ background: cover.gradient }}
        >
          {cover.imageUrl && (
            <img
              src={cover.imageUrl}
              alt={cover.name}
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-90"
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#241c17]/85 via-[#241c17]/50 to-[#241c17]/30"
          />

          <div className="relative z-10 flex items-center justify-between gap-3">
            <span className="font-display text-lg font-semibold tracking-tight text-white">
              2027 — The Little Planner
            </span>
            <StickerArt stickerId="fl-daisy" size={32} />
          </div>

          <div className="relative z-10 mt-12 lg:mt-0">
            <p className="text-xs font-medium tracking-wide text-white/85">
              Personal stationery · January – December 2027
            </p>
            <h1 className="font-display mt-3 text-balance text-[clamp(1.9rem,3.2vw,2.75rem)] leading-[1.08] font-semibold text-white">
              A little space for everything 2027.
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/85">
              Sign in to open your linen journal, save daily plans and habit streaks, and keep all twelve months synced across devices.
            </p>

            {!countdown.isPast && (
              <div className="mt-6 flex flex-wrap items-baseline gap-5 border-t border-white/25 pt-4 text-white tabular-nums">
                <span className="text-xs text-white/80">Until Jan 1, 2027</span>
                <div className="flex items-baseline gap-4">
                  <span>
                    <strong className="font-display text-xl font-semibold">{countdown.days}</strong>
                    <span className="ml-1 text-xs text-white/80">d</span>
                  </span>
                  <span>
                    <strong className="font-display text-xl font-semibold">{pad2(countdown.hours)}</strong>
                    <span className="ml-1 text-xs text-white/80">h</span>
                  </span>
                  <span>
                    <strong className="font-display text-xl font-semibold">{pad2(countdown.minutes)}</strong>
                    <span className="ml-1 text-xs text-white/80">m</span>
                  </span>
                  <span>
                    <strong className="font-display text-xl font-semibold">{pad2(countdown.seconds)}</strong>
                    <span className="ml-1 text-xs text-white/80">s</span>
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sign-In Form Panel */}
        <main className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-6 lg:p-12">
          <div className="mx-auto w-full max-w-sm">
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
              {mode === 'login' ? 'Sign in to continue' : 'Create your planner'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {mode === 'login'
                ? 'Welcome back to your desk. Sign in to unlock your 2027 pages.'
                : 'Start a private account to keep your tasks, notes, and goals safe.'}
            </p>

            <button
              type="button"
              onClick={handleGoogle}
              disabled={loading !== null}
              className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-xl border border-[var(--border-strong)] bg-white px-4 py-3 text-sm font-medium text-[#2c2420] shadow-xs transition-colors hover:bg-[#faf8f5] disabled:opacity-60"
            >
              {loading === 'google' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.07.72-2.44 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.1A12 12 0 0 0 12 24z" />
                  <path fill="#FBBC05" d="M5.27 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.37-2.29v-3.1H1.26A12 12 0 0 0 0 12c0 1.94.46 3.77 1.26 5.39l4.01-3.1z" />
                  <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.26 6.61l4.01 3.1C6.22 6.86 8.87 4.75 12 4.75z" />
                </svg>
              )}
              Continue with Google
            </button>

            <div className="my-5 flex items-center gap-3 text-xs text-[var(--text-muted)]">
              <div className="h-px flex-1 bg-[var(--border-subtle)]" />
              <span>or with email</span>
              <div className="h-px flex-1 bg-[var(--border-subtle)]" />
            </div>

            <div className="mb-4 flex rounded-xl bg-[var(--bg-surface-muted)] p-1" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`flex-1 rounded-lg py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className={`flex-1 rounded-lg py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Create account
              </button>
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-3.5">
              {mode === 'register' && (
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Your name</span>
                  <div className="relative">
                    <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Clara"
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-2.5 pr-3 pl-9 text-sm text-[var(--text-primary)] outline-none transition-colors focus:border-[var(--accent)]"
                    />
                  </div>
                </label>
              )}

              <label className="block">
                <span className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Email address</span>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-2.5 pr-3 pl-9 text-sm text-[var(--text-primary)] outline-none transition-colors focus:border-[var(--accent)]"
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Password</span>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type="password"
                    required
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    minLength={mode === 'register' ? 8 : 1}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'register' ? 'At least 8 characters' : 'Your password'}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-2.5 pr-3 pl-9 text-sm text-[var(--text-primary)] outline-none transition-colors focus:border-[var(--accent)]"
                  />
                </div>
              </label>

              {error && (
                <p role="alert" className="rounded-xl bg-[#fceeee] px-3 py-2 text-xs text-[#913939]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading !== null}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
              >
                {loading === 'email' && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === 'login' ? 'Sign in with email' : 'Create account & open planner'}
              </button>
            </form>
          </div>
        </main>
      </motion.div>
    </div>
  );
}
