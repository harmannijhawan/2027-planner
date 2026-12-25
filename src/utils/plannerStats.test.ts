import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeHabitStreak,
  computeMonthlyHabitRate,
  computeOverallGoalProgress,
  safeExternalHref,
  validateImportedPlannerData,
} from './plannerStats';
import type { Habit } from '../types/planner';

test('computeHabitStreak counts consecutive completed days', () => {
  const habit: Habit = {
    id: 'h1',
    name: 'Morning tea',
    color: '#5e8468',
    targetPerWeek: 7,
    completions: {
      '2027-01-01': true,
      '2027-01-02': true,
      '2027-01-03': true,
      '2027-01-05': true,
    },
    createdAt: '2027-01-01',
  };
  assert.equal(computeHabitStreak(habit, '2027-01-03'), 3);
  assert.equal(computeHabitStreak(habit, '2027-01-04'), 3);
  assert.equal(computeHabitStreak(habit, '2027-01-05'), 1);
  assert.equal(computeHabitStreak(habit, '2027-01-07'), 0);
});

test('computeMonthlyHabitRate computes exact percentage', () => {
  const habit: Habit = {
    id: 'h2',
    name: 'Read',
    color: '#b86f68',
    targetPerWeek: 5,
    completions: {
      '2027-02-01': true,
      '2027-02-02': true,
      '2027-02-14': true,
      '2027-02-28': true,
    },
    createdAt: '2027-01-01',
  };
  const rate = computeMonthlyHabitRate(habit, 2027, 1); // Feb 2027 has 28 days
  assert.equal(rate.completed, 4);
  assert.equal(rate.total, 28);
  assert.equal(rate.percent, 14);
});

test('computeOverallGoalProgress averages done and partial goals', () => {
  assert.equal(computeOverallGoalProgress([]), 0);
  const avg = computeOverallGoalProgress([
    { id: '1', title: 'A', category: 'yearly', progress: 20, done: true },
    { id: '2', title: 'B', category: 'personal', progress: 50, done: false },
  ]);
  assert.equal(avg, 75);
});

test('validateImportedPlannerData rejects malformed backups', () => {
  assert.equal(validateImportedPlannerData(null).ok, false);
  assert.equal(validateImportedPlannerData({ settings: {} }).ok, false);
  assert.equal(
    validateImportedPlannerData({
      settings: {},
      habits: [],
      goals: [],
      notes: [],
      events: [],
    }).ok,
    true,
  );
});

test('safeExternalHref blocks javascript and data schemes', () => {
  assert.equal(safeExternalHref('javascript:alert(1)'), null);
  assert.equal(safeExternalHref('data:text/html,hi'), null);
  assert.equal(safeExternalHref('https://example.com/path'), 'https://example.com/path');
});
