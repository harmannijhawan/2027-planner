import type { GoalItem, Habit, PlannerData } from '../types/planner';
import { addDays, formatDateKey, getDaysInMonth } from './calendar2027';

export function computeHabitStreak(habit: Habit, anchorDateKey: string): number {
  let streak = 0;
  let cursor = anchorDateKey;
  if (!habit.completions[cursor]) {
    const yesterday = addDays(cursor, -1);
    if (!habit.completions[yesterday]) {
      return 0;
    }
    cursor = yesterday;
  }
  while (habit.completions[cursor]) {
    streak += 1;
    cursor = addDays(cursor, -1);
    if (streak > 400) break;
  }
  return streak;
}

export function computeMonthlyHabitRate(
  habit: Habit,
  year: number,
  monthIndex: number,
): { completed: number; total: number; percent: number } {
  const total = getDaysInMonth(year, monthIndex);
  let completed = 0;
  for (let d = 1; d <= total; d += 1) {
    if (habit.completions[formatDateKey(year, monthIndex, d)]) {
      completed += 1;
    }
  }
  return {
    completed,
    total,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}

export function computeOverallGoalProgress(goals: GoalItem[]): number {
  if (goals.length === 0) return 0;
  const total = goals.reduce((sum, g) => sum + (g.done ? 100 : Math.min(100, Math.max(0, g.progress))), 0);
  return Math.round(total / goals.length);
}

export function validateImportedPlannerData(raw: unknown): { ok: true; data: PlannerData } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Backup file must be a valid JSON object.' };
  }
  const obj = raw as Record<string, unknown>;
  if (!obj['settings'] || typeof obj['settings'] !== 'object') {
    return { ok: false, error: 'Backup file is missing planner settings.' };
  }
  if (!Array.isArray(obj['habits']) || !Array.isArray(obj['goals']) || !Array.isArray(obj['notes']) || !Array.isArray(obj['events'])) {
    return { ok: false, error: 'Backup file is missing required planner sections.' };
  }
  return { ok: true, data: obj as unknown as PlannerData };
}

export function safeExternalHref(raw: string): string | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
