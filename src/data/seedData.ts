import type { PlannerData } from '../types/planner';
import { getDefaultPlannerDateKey } from '../utils/calendar2027';

export function createSeedPlannerData(): PlannerData {
  const defaultDate = getDefaultPlannerDateKey();
  return {
    daily: {
      [defaultDate]: {
        dateKey: defaultDate,
        focus: 'Begin the year gently, with warm tea and clear intentions.',
        priorities: [
          { id: 'p1', title: 'Write my 2027 word of the year', done: false, priority: 'high' },
          { id: 'p2', title: 'Tidy my desk and refresh stationery', done: true, priority: 'medium' },
          { id: 'p3', title: 'Send New Year notes to close friends', done: false, priority: 'medium' },
        ],
        tasks: [
          { id: 't1', title: 'Review January focus & important dates', done: false, priority: 'high' },
          { id: 't2', title: 'Take a 20-minute afternoon walk outside', done: false, priority: 'low' },
          { id: 't3', title: 'Prep reading list for winter evenings', done: false, priority: 'medium' },
        ],
        timeBlocks: [
          { id: 'tb1', hour: 9, title: 'Slow morning coffee & yearly setup', color: '#f3d5dc', done: true },
          { id: 'tb2', hour: 11, title: 'Set Q1 personal & study milestones', color: '#dce8dd', done: false },
          { id: 'tb3', hour: 15, title: 'Afternoon walk & quiet bookstore visit', color: '#dce8f2', done: false },
          { id: 'tb4', hour: 20, title: 'Evening journaling & gratitude list', color: '#e8e0f2', done: false },
        ],
        dailyGoal: 'Start small and leave plenty of margin in the day.',
        mood: 'calm',
        gratitude: [
          'Sunlight coming across the linen notebook',
          'A fresh unhurried year waiting to be filled',
          'Kind messages from people I love',
        ],
        notes: 'Remember: consistency feels softer when it starts tiny.',
        journalText:
          'Opening a brand new 2027 planner feels like stepping into a quiet room right after morning rain. This year I want fewer rushed checklists and more deliberate, memorable afternoons.',
        background: 'dots',
      },
    },
    weekly: {
      '2026-12-28': {
        weekStartKey: '2026-12-28',
        focus: 'Reset, welcome January, and choose three calm priorities.',
        priorities: [
          { id: 'wp1', title: 'Establish a gentle morning routine', done: false, priority: 'high' },
          { id: 'wp2', title: 'Plan January gatherings & birthdays', done: false, priority: 'medium' },
          { id: 'wp3', title: 'Pick a cozy book to finish this month', done: false, priority: 'low' },
        ],
        checklist: [
          { id: 'wc1', title: 'Sync calendar dates for winter quarter', done: true, priority: 'medium' },
          { id: 'wc2', title: 'Order fresh cream gel pens', done: false, priority: 'low' },
          { id: 'wc3', title: 'Set up habit streaks for January', done: false, priority: 'medium' },
        ],
        reflection: 'Looking forward to slower Sundays and keeping promises to myself.',
      },
    },
    monthly: {
      '2027-01': {
        monthKey: '2027-01',
        focus: 'Fresh pages, steady morning habits, and unhurried curiosity.',
        goals: [
          { id: 'mg1', title: 'Keep a 10-minute morning journal streak', done: false, priority: 'high' },
          { id: 'mg2', title: 'Read 2 books cover to cover', done: false, priority: 'medium' },
          { id: 'mg3', title: 'Cook one new cozy winter recipe weekly', done: false, priority: 'low' },
        ],
        tasks: [
          { id: 'mt1', title: 'Organize digital folders & photos from 2026', done: false, priority: 'medium' },
          { id: 'mt2', title: 'Plan spring weekend getaway dates', done: false, priority: 'low' },
        ],
        reflection: 'A quiet foundation for the rest of 2027.',
      },
    },
    events: [
      { id: 'ev1', dateKey: '2027-01-01', title: 'New Year’s Day', category: 'event', notes: 'First page of 2027.' },
      { id: 'ev2', dateKey: '2027-01-18', title: 'January Reset & Check-in', category: 'reminder', notes: 'Review first 2 weeks of habits.' },
      { id: 'ev3', dateKey: '2027-02-14', title: 'Valentine’s Day', category: 'event', notes: 'Bake something sweet.' },
      { id: 'ev4', dateKey: '2027-03-20', title: 'Spring Equinox', category: 'event', notes: 'First day of spring.' },
      { id: 'ev5', dateKey: '2027-04-22', title: 'Earth Day Walk', category: 'event' },
      { id: 'ev6', dateKey: '2027-06-21', title: 'Summer Solstice', category: 'event', notes: 'Golden hour picnic.' },
      { id: 'ev7', dateKey: '2027-09-22', title: 'Autumn Equinox', category: 'event' },
      { id: 'ev8', dateKey: '2027-10-31', title: 'Autumn Tea & Reading Night', category: 'event' },
      { id: 'ev9', dateKey: '2027-12-25', title: 'Holiday Gathering', category: 'event' },
      { id: 'ev10', dateKey: '2027-12-31', title: '2027 Year-in-Review Letter', category: 'reminder', notes: 'Read back through favourite moments.' },
    ],
    habits: [
      {
        id: 'h1',
        name: 'Morning journaling',
        color: '#b86f68',
        targetPerWeek: 7,
        completions: { '2027-01-01': true, '2027-01-02': true, '2027-01-03': true },
        createdAt: '2027-01-01',
      },
      {
        id: 'h2',
        name: 'Read 20 pages',
        color: '#5e8468',
        targetPerWeek: 5,
        completions: { '2027-01-01': true, '2027-01-03': true, '2027-01-04': true },
        createdAt: '2027-01-01',
      },
      {
        id: 'h3',
        name: 'Outdoor walk',
        color: '#6999b5',
        targetPerWeek: 5,
        completions: { '2027-01-02': true, '2027-01-03': true },
        createdAt: '2027-01-01',
      },
      {
        id: 'h4',
        name: 'Hydrate & herbal tea',
        color: '#b58c3f',
        targetPerWeek: 7,
        completions: { '2027-01-01': true, '2027-01-02': true, '2027-01-03': true, '2027-01-04': true },
        createdAt: '2027-01-01',
      },
    ],
    goals: [
      {
        id: 'g1',
        title: 'Fill all 12 monthly reflections in 2027',
        category: 'yearly',
        progress: 12,
        done: false,
        dueDate: '2027-12-31',
        notes: 'Write at least one paragraph at the close of every month.',
      },
      {
        id: 'g2',
        title: 'Visit a coastal town during spring blossoms',
        category: 'travel',
        progress: 35,
        done: false,
        dueDate: '2027-04-20',
        notes: 'Bring a travel sketchbook and film camera.',
      },
      {
        id: 'g3',
        title: 'Read 18 books across fiction & essays',
        category: 'personal',
        progress: 15,
        done: false,
        dueDate: '2027-12-20',
      },
      {
        id: 'g4',
        title: 'Build a calm, distraction-free study schedule',
        category: 'academic',
        progress: 45,
        done: false,
        dueDate: '2027-03-15',
      },
      {
        id: 'g5',
        title: 'Ship one creative passion project',
        category: 'career',
        progress: 25,
        done: false,
        dueDate: '2027-09-30',
      },
      {
        id: 'g6',
        title: 'Watch the sunrise from a hilltop with warm tea',
        category: 'bucket',
        progress: 0,
        done: false,
      },
    ],
    notes: [
      {
        id: 'n1',
        title: '2027 Reading Wishlist',
        category: 'Reading',
        content:
          '# Winter & Spring Reads\n\n- A quiet collection of Japanese essays\n- **One classic novel** saved for rainy Sundays\n- Something bright about botanical sketching\n\n> Read slowly enough to underline favourite lines.',
        dateKey: '2027-01-01',
        pinned: true,
        updatedAt: '2027-01-01T08:00:00.000Z',
      },
      {
        id: 'n2',
        title: 'Spring Kyoto Packing Notes',
        category: 'Travel',
        content:
          '# Little Carry-On List\n\n- Linen cardigan & comfortable walking shoes\n- Small pocket journal & brass pen\n- Film camera & extra roll of ISO 400\n- Refillable water bottle',
        dateKey: '2027-01-02',
        pinned: false,
        updatedAt: '2027-01-02T10:30:00.000Z',
      },
      {
        id: 'n3',
        title: 'Cozy Sunday Routine',
        category: 'Personal',
        content:
          '## Morning\n- Open the window for fresh air\n- Brew matcha or chamomile tea\n- Review the week ahead calmly\n\n## Afternoon\n- Bake something with cinnamon\n- Tidy the desk for Monday morning',
        dateKey: '2027-01-03',
        pinned: false,
        updatedAt: '2027-01-03T15:00:00.000Z',
      },
    ],
    placedStickers: [
      { id: 'ps1', stickerId: 'fl-daisy', surface: 'scrapbook', x: 14, y: 18, scale: 1.1, rotation: -8 },
      { id: 'ps2', stickerId: 'bw-silk', surface: 'scrapbook', x: 72, y: 20, scale: 1.15, rotation: 6 },
      { id: 'ps3', stickerId: 'fd-matcha', surface: 'scrapbook', x: 42, y: 54, scale: 1.2, rotation: -4 },
      { id: 'ps4', stickerId: 'st-gold', surface: 'scrapbook', x: 28, y: 66, scale: 0.9, rotation: 12 },
    ],
    settings: {
      plannerTitle: '2027 — The Little Planner',
      ownerName: '',
      themeId: 'cream',
      fontPair: 'fraunces-dm',
      coverId: 'linen',
      weekStart: 'monday',
      animationsEnabled: true,
      decorationsEnabled: true,
      ambientSound: false,
      dashboardWidgets: {
        quote: true,
        mood: true,
        tasks: true,
        habits: true,
        events: true,
        yearProgress: true,
      },
    },
    updatedAt: new Date().toISOString(),
  };
}
