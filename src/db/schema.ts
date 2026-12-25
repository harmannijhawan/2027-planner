import { pgTable, serial, text, timestamp, integer, boolean, uniqueIndex } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull().unique(),
  displayName: text('display_name').notNull().default('Planner Friend'),
  authProvider: text('auth_provider').notNull().default('google'),
  passwordHash: text('password_hash'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const plannerSnapshots = pgTable('planner_snapshots', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  dataJson: text('data_json').notNull(),
  version: integer('version').notNull().default(1),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const plannerPreferences = pgTable('planner_preferences', {
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .primaryKey(),
  plannerTitle: text('planner_title').notNull().default('2027 — The Little Planner'),
  themeId: text('theme_id').notNull().default('cream'),
  fontPair: text('font_pair').notNull().default('fraunces-dm'),
  coverId: text('cover_id').notNull().default('linen'),
  weekStart: text('week_start').notNull().default('monday'),
  animationsEnabled: boolean('animations_enabled').notNull().default(true),
  decorationsEnabled: boolean('decorations_enabled').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const journalEntries = pgTable(
  'journal_entries',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    dateKey: text('date_key').notNull(),
    mood: text('mood').notNull().default('calm'),
    gratitudeJson: text('gratitude_json').notNull().default('[]'),
    body: text('body').notNull().default(''),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('journal_user_date_idx').on(table.userId, table.dateKey)],
);
