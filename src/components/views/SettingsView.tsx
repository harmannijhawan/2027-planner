import { useRef, useState } from 'react';
import { Cloud, Download, LogOut, RotateCcw, Upload, Volume2, VolumeX } from 'lucide-react';
import { COVERS, FONT_PAIRS, THEMES } from '../../data/themes';
import type { AuthUser, PlannerData, PlannerSettings } from '../../types/planner';
import { validateImportedPlannerData } from '../../utils/plannerStats';

interface SettingsViewProps {
  data: PlannerData;
  user: AuthUser | null;
  syncState: 'idle' | 'saving' | 'saved' | 'error';
  onUpdateSettings: (patch: Partial<PlannerSettings>) => void;
  onImportData: (data: PlannerData) => void;
  onResetAll: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onSyncNow: () => void;
}

export function SettingsView({
  data,
  user,
  syncState,
  onUpdateSettings,
  onImportData,
  onResetAll,
  onOpenAuth,
  onSignOut,
  onSyncNow,
}: SettingsViewProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const s = data.settings;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `little-planner-2027-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice({ kind: 'ok', text: 'Backup downloaded cleanly.' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const result = validateImportedPlannerData(parsed);
      if (!result.ok) {
        setNotice({ kind: 'err', text: result.error });
        return;
      }
      onImportData(result.data);
      setNotice({ kind: 'ok', text: 'Planner backup restored.' });
    } catch {
      setNotice({ kind: 'err', text: 'Could not read that JSON file.' });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-[var(--text-muted)]">Personalisation & backup</p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-[var(--text-primary)]">Settings</h1>
      </div>

      {notice && (
        <div
          role="status"
          className={`rounded-2xl px-4 py-3 text-sm ${
            notice.kind === 'ok' ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]' : 'bg-[#fdf2f2] text-[#8d3838]'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Account & Cloud Sync */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Account & sync
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {user
                ? `Signed in as ${user.displayName} (${user.email}) · via ${user.provider === 'google' ? 'Google' : 'Email'}`
                : 'Currently saving locally in your browser. Sign in with Google or email to sync across devices.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={onSyncNow}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
                >
                  <Cloud className="h-3.5 w-3.5" />
                  {syncState === 'saving' ? 'Syncing...' : syncState === 'saved' ? 'Synced' : 'Sync now'}
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
              >
                Sign in or create account
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Personal Details */}
      <section className="grid gap-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-medium text-[var(--text-muted)]">Planner title</span>
          <input
            type="text"
            value={s.plannerTitle}
            onChange={(e) => onUpdateSettings({ plannerTitle: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm outline-none focus:border-[var(--accent)]"
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-[var(--text-muted)]">Your name (optional)</span>
          <input
            type="text"
            value={s.ownerName}
            onChange={(e) => onUpdateSettings({ ownerName: e.target.value })}
            placeholder="Shown in your morning greeting"
            className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm outline-none focus:border-[var(--accent)]"
          />
        </label>
      </section>

      {/* 5 Journal Themes */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)]">
        <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">Journal theme</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {THEMES.map((t) => {
            const active = s.themeId === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onUpdateSettings({ themeId: t.id })}
                className={`rounded-2xl border p-3.5 text-left transition-all ${
                  active ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/30' : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex gap-1">
                  {t.swatches.map((hex) => (
                    <span key={hex} className="h-5 flex-1 rounded-md border border-black/5" style={{ backgroundColor: hex }} />
                  ))}
                </div>
                <p className="font-display mt-2.5 text-sm font-semibold text-[var(--text-primary)]">{t.name}</p>
                <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{t.description}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Cover Selection */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)]">
        <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">Planner cover</h2>
        <div className="mt-4 grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
          {COVERS.map((c) => {
            const active = s.coverId === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onUpdateSettings({ coverId: c.id })}
                className={`overflow-hidden rounded-2xl border text-left transition-all ${
                  active ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/30' : 'border-[var(--border-subtle)]'
                }`}
              >
                <div className="aspect-[3/4] w-full overflow-hidden" style={{ background: c.gradient }}>
                  {c.imageUrl && (
                    <img src={c.imageUrl} alt={c.name} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                  )}
                </div>
                <p className="p-2.5 text-xs font-medium text-[var(--text-primary)]">{c.name}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Typography & Preferences */}
      <section className="grid gap-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] md:grid-cols-2">
        <div className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">Typography & calendar</h2>
          <div className="space-y-2">
            {FONT_PAIRS.map((fp) => (
              <button
                key={fp.id}
                type="button"
                onClick={() => onUpdateSettings({ fontPair: fp.id })}
                className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs ${
                  s.fontPair === fp.id ? 'border-[var(--accent)] bg-[var(--accent-soft)]/50 font-medium' : 'border-[var(--border-subtle)]'
                }`}
              >
                <span>{fp.name}</span>
                <span className="text-[var(--text-muted)]">{fp.sample}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-sm text-[var(--text-primary)]">Calendar week start</span>
            <div className="flex rounded-xl bg-[var(--bg-surface-muted)] p-1 text-xs">
              <button
                type="button"
                onClick={() => onUpdateSettings({ weekStart: 'monday' })}
                className={`rounded-lg px-3 py-1 font-medium ${s.weekStart === 'monday' ? 'bg-[var(--bg-surface)] shadow-xs' : 'text-[var(--text-muted)]'}`}
              >
                Monday
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ weekStart: 'sunday' })}
                className={`rounded-lg px-3 py-1 font-medium ${s.weekStart === 'sunday' ? 'bg-[var(--bg-surface)] shadow-xs' : 'text-[var(--text-muted)]'}`}
              >
                Sunday
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">Atmosphere & widgets</h2>
          <label className="flex items-center justify-between py-1 text-sm">
            <span>Gentle page animations</span>
            <input
              type="checkbox"
              checked={s.animationsEnabled}
              onChange={(e) => onUpdateSettings({ animationsEnabled: e.target.checked })}
              className="h-4 w-4 accent-[var(--accent)]"
            />
          </label>
          <label className="flex items-center justify-between py-1 text-sm">
            <span>Decorative stationery accents</span>
            <input
              type="checkbox"
              checked={s.decorationsEnabled}
              onChange={(e) => onUpdateSettings({ decorationsEnabled: e.target.checked })}
              className="h-4 w-4 accent-[var(--accent)]"
            />
          </label>
          <button
            type="button"
            onClick={() => onUpdateSettings({ ambientSound: !s.ambientSound })}
            className="flex w-full items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm"
          >
            <span className="inline-flex items-center gap-2">
              {s.ambientSound ? <Volume2 className="h-4 w-4 text-[var(--accent)]" /> : <VolumeX className="h-4 w-4 text-[var(--text-muted)]" />}
              Soft rain ambience
            </span>
            <span className="text-xs text-[var(--text-muted)]">{s.ambientSound ? 'On' : 'Off'}</span>
          </button>

          <div className="border-t border-[var(--border-subtle)] pt-3">
            <p className="mb-2 text-xs font-medium text-[var(--text-muted)]">Home dashboard widgets</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {(
                [
                  ['quote', 'Daily quote'],
                  ['mood', 'Mood check-in'],
                  ['tasks', 'Today checklist'],
                  ['habits', 'Habit rings'],
                  ['events', 'Upcoming dates'],
                  ['yearProgress', 'Cover & progress'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={s.dashboardWidgets[key]}
                    onChange={(e) =>
                      onUpdateSettings({
                        dashboardWidgets: { ...s.dashboardWidgets, [key]: e.target.checked },
                      })
                    }
                    className="h-3.5 w-3.5 accent-[var(--accent)]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Export / Import / Reset */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON backup
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
          >
            <Upload className="h-3.5 w-3.5" />
            Import backup
          </button>
          <input ref={fileRef} type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
        </div>

        <button
          type="button"
          onClick={onResetAll}
          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-[#9f4141] hover:bg-[#fbeeee]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset starter data
        </button>
      </section>
    </div>
  );
}
