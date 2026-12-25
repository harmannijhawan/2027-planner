import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  Bell,
  BookOpen,
  Calendar,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  FileText,
  Grid2x2,
  Home,
  LayoutGrid,
  Menu,
  Palette,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sticker,
  Target,
  User,
  X,
} from 'lucide-react';
import { auth, getGoogleIdToken, logOutFirebase } from './lib/firebase';
import { clearLocalPlannerData, loadLocalPlannerData, saveLocalPlannerData } from './lib/storage';
import { playSoftChime, setAmbientSoundEnabled } from './lib/ambientAudio';
import { createSeedPlannerData } from './data/seedData';
import { THEMES } from './data/themes';
import { getDefaultPlannerDateKey, getStartOfWeek, pad2, parseDateKey } from './utils/calendar2027';
import type {
  AuthUser,
  DailyEntry,
  GoalItem,
  Habit,
  ImportantDate,
  MonthlyEntry,
  NavSection,
  NoteItem,
  PlacedSticker,
  PlannerData,
  PlannerSettings,
  TaskItem,
  TimeBlock,
  WeeklyEntry,
} from './types/planner';
import { LandingPage } from './components/LandingPage';
import { AuthGate } from './components/AuthGate';
import { AuthModal } from './components/AuthModal';
import { ConfettiBurst } from './components/ConfettiBurst';
import { HomeView } from './components/views/HomeView';
import { YearView } from './components/views/YearView';
import { CalendarView } from './components/views/CalendarView';
import { DailyView } from './components/views/DailyView';
import { WeeklyView } from './components/views/WeeklyView';
import { MonthlyView } from './components/views/MonthlyView';
import { GoalsView } from './components/views/GoalsView';
import { HabitsView } from './components/views/HabitsView';
import { NotesView } from './components/views/NotesView';
import { JournalView } from './components/views/JournalView';
import { StickersView } from './components/views/StickersView';
import { AssistantView } from './components/views/AssistantView';
import { SettingsView } from './components/views/SettingsView';

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'year', label: 'Year overview', icon: Grid2x2 },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'daily', label: 'Daily planner', icon: CalendarDays },
  { id: 'weekly', label: 'Weekly planner', icon: CalendarRange },
  { id: 'monthly', label: 'Monthly planner', icon: LayoutGrid },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'habits', label: 'Habits', icon: CheckCircle2 },
  { id: 'notes', label: 'Notes', icon: FileText },
  { id: 'journal', label: 'Journal', icon: BookOpen },
  { id: 'stickers', label: 'Stickers', icon: Sticker },
  { id: 'assistant', label: '2027 ideas', icon: Sparkles },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function emptyDailyEntry(dateKey: string): DailyEntry {
  return {
    dateKey,
    focus: '',
    priorities: [],
    tasks: [],
    timeBlocks: [],
    dailyGoal: '',
    mood: null,
    gratitude: ['', '', ''],
    notes: '',
    journalText: '',
    background: 'dots',
  };
}

function emptyWeeklyEntry(weekStartKey: string): WeeklyEntry {
  return { weekStartKey, focus: '', priorities: [], checklist: [], reflection: '' };
}

function emptyMonthlyEntry(monthKey: string): MonthlyEntry {
  return { monthKey, focus: '', goals: [], tasks: [], reflection: '' };
}

export default function App() {
  const initialAutostart = useMemo(() => {
    try {
      return new URLSearchParams(window.location.search).get('autostart') === '1';
    } catch {
      return false;
    }
  }, []);

  const [entered, setEntered] = useState(initialAutostart);
  const [section, setSection] = useState<NavSection>('home');
  const [data, setData] = useState<PlannerData>(() => createSeedPlannerData());
  const [hydrated, setHydrated] = useState(false);

  const [selectedDateKey, setSelectedDateKey] = useState<string>(() => getDefaultPlannerDateKey());
  const [activeYear, setActiveYear] = useState(2027);
  const [activeMonth, setActiveMonth] = useState(0);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddType, setQuickAddType] = useState<'task' | 'event' | 'goal' | 'note'>('task');
  const [quickAddTitle, setQuickAddTitle] = useState('');
  const [quickAddDate, setQuickAddDate] = useState(() => getDefaultPlannerDateKey());
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);

  // Auth state (custom session token strictly held in React memory ref, never localStorage)
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const sessionTokenRef = useRef<string | null>(null);
  const [syncState, setSyncState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const syncTimerRef = useRef<number | null>(null);

  // Hydrate local-first IndexedDB store on boot
  useEffect(() => {
    let alive = true;
    void loadLocalPlannerData().then((loaded) => {
      if (!alive) return;
      setData(loaded);
      setHydrated(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Save to IndexedDB / localStorage whenever data changes (after hydration)
  useEffect(() => {
    if (!hydrated) return;
    const t = window.setTimeout(() => {
      void saveLocalPlannerData(data);
    }, 220);
    return () => window.clearTimeout(t);
  }, [data, hydrated]);

  // Apply theme, fonts, and reduced-motion attributes on document root
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', data.settings.themeId);
    root.setAttribute('data-fonts', data.settings.fontPair);
    if (!data.settings.animationsEnabled) {
      root.classList.add('reduced-motion');
    } else {
      root.classList.remove('reduced-motion');
    }
  }, [data.settings.themeId, data.settings.fontPair, data.settings.animationsEnabled]);

  // Ambient sound toggle
  useEffect(() => {
    if (!hydrated) return;
    setAmbientSoundEnabled(data.settings.ambientSound);
    return () => {
      setAmbientSoundEnabled(false);
    };
  }, [data.settings.ambientSound, hydrated]);

  const getBearerToken = useCallback(async (): Promise<string | null> => {
    if (sessionTokenRef.current) return sessionTokenRef.current;
    try {
      return await getGoogleIdToken();
    } catch {
      return null;
    }
  }, []);

  const pushCloudSnapshot = useCallback(
    async (payload: PlannerData) => {
      const token = await getBearerToken();
      if (!token) return;
      setSyncState('saving');
      try {
        const resp = await fetch('/api/planner', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ data: payload }),
        });
        setSyncState(resp.ok ? 'saved' : 'error');
      } catch {
        setSyncState('error');
      }
    },
    [getBearerToken],
  );

  const pullCloudSnapshot = useCallback(
    async (explicitToken?: string) => {
      const token = explicitToken ?? (await getBearerToken());
      if (!token) return;
      try {
        const resp = await fetch('/api/planner', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!resp.ok) return;
        const json = (await resp.json()) as { snapshot: { data: PlannerData } | null };
        if (json.snapshot?.data?.settings) {
          setData(json.snapshot.data);
          setSyncState('saved');
        }
      } catch {
        // Keep local copy cleanly
      }
    },
    [getBearerToken],
  );

  // Listen to Firebase Google Auth session
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser && !sessionTokenRef.current) {
        const authUser: AuthUser = {
          uid: fbUser.uid,
          email: fbUser.email ?? '',
          displayName: fbUser.displayName ?? fbUser.email?.split('@')[0] ?? 'Planner Friend',
          provider: 'google',
        };
        setUser(authUser);
        setEntered(true);
        void pullCloudSnapshot();
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [pullCloudSnapshot]);

  // Debounced cloud sync when signed in
  useEffect(() => {
    if (!hydrated || !user) return;
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(() => {
      void pushCloudSnapshot(data);
    }, 1500);
    return () => {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    };
  }, [data, hydrated, user, pushCloudSnapshot]);

  const mutateData = useCallback((updater: (prev: PlannerData) => PlannerData) => {
    setData((prev) => ({
      ...updater(prev),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const triggerCelebration = useCallback(() => {
    setConfettiKey((k) => k + 1);
    if (data.settings.ambientSound) {
      playSoftChime();
    }
  }, [data.settings.ambientSound]);

  const handleOpenPlanner = (target?: NavSection, monthIdx?: number) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    if (typeof monthIdx === 'number') {
      setActiveYear(2027);
      setActiveMonth(monthIdx);
      setSelectedDateKey(`2027-${pad2(monthIdx + 1)}-01`);
    }
    if (target) setSection(target);
    setEntered(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectDate = (dateKey: string, openDaily = false) => {
    const p = parseDateKey(dateKey);
    setSelectedDateKey(dateKey);
    setActiveYear(p.year);
    setActiveMonth(p.monthIndex);
    if (openDaily) setSection('daily');
  };

  const handleUpdateDaily = (dateKey: string, patch: Partial<DailyEntry>) => {
    mutateData((prev) => {
      const cur = prev.daily[dateKey] ?? emptyDailyEntry(dateKey);
      return { ...prev, daily: { ...prev.daily, [dateKey]: { ...cur, ...patch } } };
    });
  };

  const handleToggleDailyTask = (dateKey: string, list: 'priorities' | 'tasks', id: string) => {
    mutateData((prev) => {
      const cur = prev.daily[dateKey] ?? emptyDailyEntry(dateKey);
      const nextList = cur[list].map((item) => (item.id === id ? { ...item, done: !item.done } : item));
      return { ...prev, daily: { ...prev.daily, [dateKey]: { ...cur, [list]: nextList } } };
    });
  };

  const handleAddDailyTask = (
    dateKey: string,
    list: 'priorities' | 'tasks',
    title: string,
    priority: TaskItem['priority'] = 'medium',
  ) => {
    const newItem: TaskItem = {
      id: `tk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      done: false,
      priority,
    };
    mutateData((prev) => {
      const cur = prev.daily[dateKey] ?? emptyDailyEntry(dateKey);
      return { ...prev, daily: { ...prev.daily, [dateKey]: { ...cur, [list]: [newItem, ...cur[list]] } } };
    });
  };

  const handleDeleteDailyTask = (dateKey: string, list: 'priorities' | 'tasks', id: string) => {
    mutateData((prev) => {
      const cur = prev.daily[dateKey] ?? emptyDailyEntry(dateKey);
      return {
        ...prev,
        daily: { ...prev.daily, [dateKey]: { ...cur, [list]: cur[list].filter((t) => t.id !== id) } },
      };
    });
  };

  const handleAddTimeBlock = (dateKey: string, block: Omit<TimeBlock, 'id'>) => {
    const nb: TimeBlock = { ...block, id: `tb-${Date.now()}-${Math.random().toString(36).slice(2, 5)}` };
    mutateData((prev) => {
      const cur = prev.daily[dateKey] ?? emptyDailyEntry(dateKey);
      return { ...prev, daily: { ...prev.daily, [dateKey]: { ...cur, timeBlocks: [...cur.timeBlocks, nb] } } };
    });
  };

  const handleToggleTimeBlock = (dateKey: string, id: string) => {
    mutateData((prev) => {
      const cur = prev.daily[dateKey] ?? emptyDailyEntry(dateKey);
      return {
        ...prev,
        daily: {
          ...prev.daily,
          [dateKey]: {
            ...cur,
            timeBlocks: cur.timeBlocks.map((b) => (b.id === id ? { ...b, done: !b.done } : b)),
          },
        },
      };
    });
  };

  const handleDeleteTimeBlock = (dateKey: string, id: string) => {
    mutateData((prev) => {
      const cur = prev.daily[dateKey] ?? emptyDailyEntry(dateKey);
      return {
        ...prev,
        daily: {
          ...prev.daily,
          [dateKey]: { ...cur, timeBlocks: cur.timeBlocks.filter((b) => b.id !== id) },
        },
      };
    });
  };

  const handleToggleHabit = (habitId: string, dateKey: string) => {
    mutateData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const next = { ...h.completions };
        if (next[dateKey]) delete next[dateKey];
        else next[dateKey] = true;
        return { ...h, completions: next };
      }),
    }));
  };

  const handleAddHabit = (habit: Omit<Habit, 'id' | 'completions' | 'createdAt'>) => {
    const nh: Habit = {
      ...habit,
      id: `hb-${Date.now()}`,
      completions: {},
      createdAt: selectedDateKey,
    };
    mutateData((prev) => ({ ...prev, habits: [...prev.habits, nh] }));
  };

  const handleDeleteHabit = (id: string) => {
    mutateData((prev) => ({ ...prev, habits: prev.habits.filter((h) => h.id !== id) }));
  };

  const handleAddGoal = (goal: Omit<GoalItem, 'id'>) => {
    const ng: GoalItem = { ...goal, id: `gl-${Date.now()}-${Math.random().toString(36).slice(2, 5)}` };
    mutateData((prev) => ({ ...prev, goals: [ng, ...prev.goals] }));
  };

  const handleUpdateGoal = (id: string, patch: Partial<GoalItem>) => {
    mutateData((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
  };

  const handleDeleteGoal = (id: string) => {
    mutateData((prev) => ({ ...prev, goals: prev.goals.filter((g) => g.id !== id) }));
  };

  const handleAddEvent = (ev: Omit<ImportantDate, 'id'>) => {
    const ne: ImportantDate = { ...ev, id: `ev-${Date.now()}` };
    mutateData((prev) => ({ ...prev, events: [...prev.events, ne] }));
  };

  const handleDeleteEvent = (id: string) => {
    mutateData((prev) => ({ ...prev, events: prev.events.filter((e) => e.id !== id) }));
  };

  const handleAddNote = (note: Omit<NoteItem, 'id' | 'updatedAt'>): string => {
    const id = `nt-${Date.now()}`;
    const nn: NoteItem = { ...note, id, updatedAt: new Date().toISOString() };
    mutateData((prev) => ({ ...prev, notes: [nn, ...prev.notes] }));
    return id;
  };

  const handleUpdateNote = (id: string, patch: Partial<NoteItem>) => {
    mutateData((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n)),
    }));
  };

  const handleDeleteNote = (id: string) => {
    mutateData((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== id) }));
  };

  const handleAddSticker = (stickerId: string, surface: string, x: number, y: number) => {
    const ps: PlacedSticker = {
      id: `ps-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      stickerId,
      surface,
      x,
      y,
      scale: 1,
      rotation: Math.round((Math.random() - 0.5) * 18),
    };
    mutateData((prev) => ({ ...prev, placedStickers: [...prev.placedStickers, ps] }));
  };

  const handleUpdateSticker = (id: string, patch: Partial<PlacedSticker>) => {
    mutateData((prev) => ({
      ...prev,
      placedStickers: prev.placedStickers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const handleRemoveSticker = (id: string) => {
    mutateData((prev) => ({ ...prev, placedStickers: prev.placedStickers.filter((s) => s.id !== id) }));
  };

  const handleUpdateSettings = (patch: Partial<PlannerSettings>) => {
    mutateData((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  };

  const handleUpdateWeekly = (weekStartKey: string, patch: Partial<WeeklyEntry>) => {
    mutateData((prev) => {
      const cur = prev.weekly[weekStartKey] ?? emptyWeeklyEntry(weekStartKey);
      return { ...prev, weekly: { ...prev.weekly, [weekStartKey]: { ...cur, ...patch } } };
    });
  };

  const handleUpdateMonthly = (monthKey: string, patch: Partial<MonthlyEntry>) => {
    mutateData((prev) => {
      const cur = prev.monthly[monthKey] ?? emptyMonthlyEntry(monthKey);
      return { ...prev, monthly: { ...prev.monthly, [monthKey]: { ...cur, ...patch } } };
    });
  };

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const title = quickAddTitle.trim();
    if (!title) return;
    if (quickAddType === 'task') {
      handleAddDailyTask(quickAddDate, 'tasks', title, 'medium');
      handleSelectDate(quickAddDate, true);
    } else if (quickAddType === 'event') {
      handleAddEvent({ title, dateKey: quickAddDate, category: 'event' });
      setSection('calendar');
    } else if (quickAddType === 'goal') {
      handleAddGoal({ title, category: 'personal', progress: 0, done: false, dueDate: quickAddDate });
      setSection('goals');
    } else {
      handleAddNote({
        title,
        category: 'Quick note',
        content: `# ${title}\n\n`,
        dateKey: quickAddDate,
        pinned: false,
      });
      setSection('notes');
    }
    setQuickAddTitle('');
    setQuickAddOpen(false);
  };

  const handleAuthenticated = (authUser: AuthUser, sessionToken?: string) => {
    if (sessionToken) {
      sessionTokenRef.current = sessionToken;
    } else {
      sessionTokenRef.current = null;
    }
    setUser(authUser);
    setEntered(true);
    void pullCloudSnapshot(sessionToken);
  };

  const handleSignOut = async () => {
    sessionTokenRef.current = null;
    setUser(null);
    setEntered(false);
    setSyncState('idle');
    try {
      await logOutFirebase();
    } catch {
      // Ignore if password user
    }
  };

  const weekStartKey = getStartOfWeek(selectedDateKey, data.settings.weekStart);
  const monthKey = `${activeYear}-${pad2(activeMonth + 1)}`;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{ label: string; sub: string; onSelect: () => void }> = [];
    for (const n of data.notes) {
      if (n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)) {
        results.push({ label: n.title, sub: `Note · ${n.category}`, onSelect: () => setSection('notes') });
      }
    }
    for (const g of data.goals) {
      if (g.title.toLowerCase().includes(q)) {
        results.push({ label: g.title, sub: `Goal · ${g.category}`, onSelect: () => setSection('goals') });
      }
    }
    for (const ev of data.events) {
      if (ev.title.toLowerCase().includes(q)) {
        results.push({
          label: ev.title,
          sub: `Date · ${ev.dateKey}`,
          onSelect: () => handleSelectDate(ev.dateKey, true),
        });
      }
    }
    for (const h of data.habits) {
      if (h.name.toLowerCase().includes(q)) {
        results.push({ label: h.name, sub: 'Habit', onSelect: () => setSection('habits') });
      }
    }
    return results.slice(0, 8);
  }, [searchQuery, data.notes, data.goals, data.events, data.habits]);

  const upcomingReminders = useMemo(
    () =>
      [...data.events]
        .filter((e) => e.dateKey >= selectedDateKey)
        .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
        .slice(0, 5),
    [data.events, selectedDateKey],
  );

  return (
    <MotionConfig reducedMotion={data.settings.animationsEnabled ? 'user' : 'always'}>
      <ConfettiBurst triggerKey={confettiKey} enabled={data.settings.animationsEnabled} />
      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
      />

      {!authReady ? (
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] text-sm text-[var(--text-secondary)]">
          Opening your 2027 planner...
        </div>
      ) : !user ? (
        <AuthGate coverId={data.settings.coverId} onAuthenticated={handleAuthenticated} />
      ) : !entered ? (
        <LandingPage
          coverId={data.settings.coverId}
          animationsEnabled={data.settings.animationsEnabled}
          onChangeCover={(coverId) => handleUpdateSettings({ coverId })}
          onOpenPlanner={handleOpenPlanner}
          onOpenAuth={() => setAuthModalOpen(true)}
        />
      ) : (
        <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
          {/* Desktop Sidebar */}
          <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] lg:flex">
            <div className="flex h-16 items-center border-b border-[var(--border-subtle)] px-5">
              <button
                type="button"
                onClick={() => setEntered(false)}
                className="font-display truncate text-left text-base font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                title="Back to cover"
              >
                {data.settings.plannerTitle || '2027 — The Little Planner'}
              </button>
            </div>

            <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4" aria-label="Planner sections">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSection(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                      active
                        ? 'bg-[var(--bg-surface)] font-medium text-[var(--accent)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]/60 hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="border-t border-[var(--border-subtle)] p-4">
              <button
                type="button"
                onClick={() => (user ? setSection('settings') : setAuthModalOpen(true))}
                className="flex w-full items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-left text-xs transition-colors hover:border-[var(--accent)]"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                  <User className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-[var(--text-primary)]">
                    {user ? user.displayName : 'Sign in to sync'}
                  </span>
                  <span className="block truncate text-[10px] text-[var(--text-muted)]">
                    {user ? (syncState === 'saving' ? 'Saving...' : 'Synced account') : 'Google or email'}
                  </span>
                </span>
              </button>
            </div>
          </aside>

          {/* Mobile Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <div className="fixed inset-0 z-50 flex lg:hidden">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setMobileMenuOpen(false)}
                  className="fixed inset-0 bg-black/30"
                />
                <motion.aside
                  initial={{ x: -260 }}
                  animate={{ x: 0 }}
                  exit={{ x: -260 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="relative z-10 flex w-64 flex-col bg-[var(--bg-sidebar)] shadow-xl"
                >
                  <div className="flex h-16 items-center justify-between border-b border-[var(--border-subtle)] px-5">
                    <span className="font-display text-base font-semibold">2027 Planner</span>
                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen(false)}
                      aria-label="Close navigation"
                      className="rounded-lg p-1.5 text-[var(--text-secondary)]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
                    {NAV_ITEMS.map((item) => {
                      const Icon = item.icon;
                      const active = section === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSection(item.id);
                            setMobileMenuOpen(false);
                          }}
                          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm ${
                            active ? 'bg-[var(--bg-surface)] font-medium text-[var(--accent)]' : 'text-[var(--text-secondary)]'
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </nav>
                </motion.aside>
              </div>
            )}
          </AnimatePresence>

          {/* Main Workspace Column */}
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/92 px-4 backdrop-blur-sm sm:px-7">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open navigation menu"
                  className="rounded-xl p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] lg:hidden"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <span className="truncate text-sm font-medium text-[var(--text-secondary)]">
                  {NAV_ITEMS.find((n) => n.id === section)?.label}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  aria-label="Search planner"
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <Search className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Search</span>
                </button>

                {/* Theme quick switcher */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setThemeMenuOpen((v) => !v);
                      setRemindersOpen(false);
                    }}
                    aria-label="Switch journal theme"
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <Palette className="h-3.5 w-3.5" />
                  </button>
                  {themeMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 shadow-lg">
                      {THEMES.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            handleUpdateSettings({ themeId: t.id });
                            setThemeMenuOpen(false);
                          }}
                          className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs hover:bg-[var(--bg-surface-muted)]"
                        >
                          <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: t.swatches[2] }} />
                          <span className="flex-1 text-[var(--text-primary)]">{t.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Reminders popover */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setRemindersOpen((v) => !v);
                      setThemeMenuOpen(false);
                    }}
                    aria-label="Upcoming reminders"
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <Bell className="h-3.5 w-3.5" />
                  </button>
                  {remindersOpen && (
                    <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-lg">
                      <p className="px-1 text-xs font-medium text-[var(--text-muted)]">Upcoming 2027 dates</p>
                      <ul className="mt-2 space-y-1">
                        {upcomingReminders.map((ev) => (
                          <li key={ev.id}>
                            <button
                              type="button"
                              onClick={() => {
                                handleSelectDate(ev.dateKey, true);
                                setRemindersOpen(false);
                              }}
                              className="flex w-full items-baseline justify-between gap-2 rounded-xl px-2 py-1.5 text-left text-xs hover:bg-[var(--bg-surface-muted)]"
                            >
                              <span className="truncate text-[var(--text-primary)]">{ev.title}</span>
                              <span className="shrink-0 font-mono text-[10px] text-[var(--text-muted)] tabular-nums">
                                {ev.dateKey}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setQuickAddDate(selectedDateKey);
                    setQuickAddOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-1.5 text-xs font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Quick add</span>
                </button>
              </div>
            </header>

            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-7 sm:py-9">
              <AnimatePresence mode="wait">
                <motion.div
                  key={section}
                  initial={data.settings.animationsEnabled ? { opacity: 0, y: 8 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  exit={data.settings.animationsEnabled ? { opacity: 0, y: -6 } : undefined}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                >
                  {section === 'home' && (
                    <HomeView
                      data={data}
                      selectedDateKey={selectedDateKey}
                      onNavigate={setSection}
                      onSelectDate={(dk) => handleSelectDate(dk)}
                      onToggleTask={handleToggleDailyTask}
                      onAddQuickTask={(dk, title) => handleAddDailyTask(dk, 'tasks', title, 'medium')}
                      onSetMood={(dk, mood) => handleUpdateDaily(dk, { mood })}
                      onToggleHabit={handleToggleHabit}
                    />
                  )}
                  {section === 'year' && (
                    <YearView
                      year={activeYear}
                      weekStart={data.settings.weekStart}
                      events={data.events}
                      selectedDateKey={selectedDateKey}
                      onChangeYear={setActiveYear}
                      onOpenMonth={(mi) => {
                        setActiveMonth(mi);
                        setSection('calendar');
                      }}
                      onOpenDate={(dk) => handleSelectDate(dk, true)}
                    />
                  )}
                  {section === 'calendar' && (
                    <CalendarView
                      year={activeYear}
                      monthIndex={activeMonth}
                      weekStart={data.settings.weekStart}
                      selectedDateKey={selectedDateKey}
                      events={data.events}
                      onChangeMonth={(y, m) => {
                        setActiveYear(y);
                        setActiveMonth(m);
                      }}
                      onChangeWeekStart={(ws) => handleUpdateSettings({ weekStart: ws })}
                      onSelectDate={(dk) => handleSelectDate(dk, true)}
                      onAddEvent={handleAddEvent}
                      onDeleteEvent={handleDeleteEvent}
                    />
                  )}
                  {section === 'daily' && (
                    <DailyView
                      dateKey={selectedDateKey}
                      entry={data.daily[selectedDateKey] ?? emptyDailyEntry(selectedDateKey)}
                      habits={data.habits}
                      placedStickers={data.placedStickers}
                      onChangeDate={(dk) => handleSelectDate(dk)}
                      onUpdateEntry={handleUpdateDaily}
                      onToggleTask={handleToggleDailyTask}
                      onAddTask={handleAddDailyTask}
                      onDeleteTask={handleDeleteDailyTask}
                      onAddTimeBlock={handleAddTimeBlock}
                      onToggleTimeBlock={handleToggleTimeBlock}
                      onDeleteTimeBlock={handleDeleteTimeBlock}
                      onToggleHabit={handleToggleHabit}
                      onAddSticker={handleAddSticker}
                      onUpdateSticker={handleUpdateSticker}
                      onRemoveSticker={handleRemoveSticker}
                    />
                  )}
                  {section === 'weekly' && (
                    <WeeklyView
                      weekStartKey={weekStartKey}
                      weekStart={data.settings.weekStart}
                      weeklyEntry={data.weekly[weekStartKey] ?? emptyWeeklyEntry(weekStartKey)}
                      dailyEntries={data.daily}
                      onChangeWeek={(wk) => handleSelectDate(wk)}
                      onUpdateWeekly={handleUpdateWeekly}
                      onOpenDate={(dk) => handleSelectDate(dk, true)}
                    />
                  )}
                  {section === 'monthly' && (
                    <MonthlyView
                      year={activeYear}
                      monthIndex={activeMonth}
                      monthlyEntry={data.monthly[monthKey] ?? emptyMonthlyEntry(monthKey)}
                      habits={data.habits}
                      events={data.events}
                      onChangeMonth={(y, m) => {
                        setActiveYear(y);
                        setActiveMonth(m);
                      }}
                      onUpdateMonthly={handleUpdateMonthly}
                      onCelebrate={triggerCelebration}
                    />
                  )}
                  {section === 'goals' && (
                    <GoalsView
                      goals={data.goals}
                      onAddGoal={handleAddGoal}
                      onUpdateGoal={handleUpdateGoal}
                      onDeleteGoal={handleDeleteGoal}
                      onCelebrate={triggerCelebration}
                    />
                  )}
                  {section === 'habits' && (
                    <HabitsView
                      habits={data.habits}
                      year={activeYear}
                      monthIndex={activeMonth}
                      anchorDateKey={selectedDateKey}
                      weekStart={data.settings.weekStart}
                      onChangeMonth={(y, m) => {
                        setActiveYear(y);
                        setActiveMonth(m);
                      }}
                      onAddHabit={handleAddHabit}
                      onToggleHabit={handleToggleHabit}
                      onDeleteHabit={handleDeleteHabit}
                    />
                  )}
                  {section === 'notes' && (
                    <NotesView
                      notes={data.notes}
                      defaultDateKey={selectedDateKey}
                      onAddNote={handleAddNote}
                      onUpdateNote={handleUpdateNote}
                      onDeleteNote={handleDeleteNote}
                    />
                  )}
                  {section === 'journal' && (
                    <JournalView
                      dailyEntries={data.daily}
                      selectedDateKey={selectedDateKey}
                      onSelectDate={(dk) => handleSelectDate(dk)}
                      onUpdateEntry={handleUpdateDaily}
                    />
                  )}
                  {section === 'stickers' && (
                    <StickersView
                      stickers={data.placedStickers}
                      onAddSticker={handleAddSticker}
                      onUpdateSticker={handleUpdateSticker}
                      onRemoveSticker={handleRemoveSticker}
                    />
                  )}
                  {section === 'assistant' && (
                    <AssistantView
                      monthIndex={activeMonth}
                      onSaveGoal={(title) => handleAddGoal({ title, category: 'bucket', progress: 0, done: false })}
                    />
                  )}
                  {section === 'settings' && (
                    <SettingsView
                      data={data}
                      user={user}
                      syncState={syncState}
                      onUpdateSettings={handleUpdateSettings}
                      onImportData={(imported) => setData(imported)}
                      onResetAll={() => {
                        clearLocalPlannerData();
                        setData(createSeedPlannerData());
                      }}
                      onOpenAuth={() => setAuthModalOpen(true)}
                      onSignOut={handleSignOut}
                      onSyncNow={() => void pushCloudSnapshot(data)}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
        </div>
      )}

      {/* Global Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <div
            className="fixed inset-0 z-[75] flex items-start justify-center bg-black/25 p-4 pt-20"
            role="dialog"
            aria-modal="true"
            aria-label="Search planner"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xl"
            >
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--text-muted)]" />
                <input
                  autoFocus
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notes, goals, habits, or 2027 dates..."
                  className="w-full rounded-xl bg-[var(--bg-canvas)] py-2.5 pr-3 pl-9 text-sm outline-none"
                />
              </div>
              <ul className="mt-3 max-h-64 divide-y divide-[var(--border-subtle)] overflow-y-auto">
                {searchQuery.trim() && searchResults.length === 0 && (
                  <li className="py-6 text-center text-xs text-[var(--text-muted)]">No matching items found.</li>
                )}
                {searchResults.map((res, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => {
                        res.onSelect();
                        setSearchOpen(false);
                        setSearchQuery('');
                      }}
                      className="flex w-full items-baseline justify-between gap-3 px-2 py-2.5 text-left hover:bg-[var(--bg-surface-muted)]/60"
                    >
                      <span className="truncate text-sm text-[var(--text-primary)]">{res.label}</span>
                      <span className="shrink-0 text-[11px] text-[var(--text-muted)]">{res.sub}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Quick Add Modal */}
      <AnimatePresence>
        {quickAddOpen && (
          <div
            className="fixed inset-0 z-[75] flex items-center justify-center bg-black/25 p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Quick add item"
            onClick={() => setQuickAddOpen(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 6 }}
              onSubmit={handleQuickAddSubmit}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md space-y-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">Quick add</h2>
                <button
                  type="button"
                  onClick={() => setQuickAddOpen(false)}
                  aria-label="Close quick add"
                  className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex rounded-xl bg-[var(--bg-surface-muted)] p-1 text-xs">
                {(['task', 'event', 'goal', 'note'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setQuickAddType(t)}
                    className={`flex-1 rounded-lg py-1.5 font-medium capitalize ${
                      quickAddType === t ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <input
                autoFocus
                type="text"
                required
                value={quickAddTitle}
                onChange={(e) => setQuickAddTitle(e.target.value)}
                placeholder={`New ${quickAddType} title...`}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
              />
              <input
                type="date"
                value={quickAddDate}
                onChange={(e) => setQuickAddDate(e.target.value)}
                aria-label="Item date"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 font-mono text-xs outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setQuickAddOpen(false)}
                  className="rounded-xl px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[var(--accent)] px-5 py-2 text-xs font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
                >
                  Save {quickAddType}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
