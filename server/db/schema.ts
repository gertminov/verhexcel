import { int, sqliteTable, text, unique } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: int().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  email: text().notNull().unique(),
  password: text().notNull(),
});

export const times = sqliteTable("times", {
  id: int().primaryKey({ autoIncrement: true }),
  userId: int("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  start: text().notNull(),
  end: text().notNull(),
  date: text().notNull(),
});

// Codes match the "Code" column of the Stundenzettel template.
export const absenceTypes = ["U", "UH", "K", "KR", "G"] as const;

export const absences = sqliteTable(
  "absences",
  {
    id: int().primaryKey({ autoIncrement: true }),
    userId: int("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    date: text().notNull(),
    type: text({ enum: absenceTypes }).notNull(),
  },
  (t) => [unique().on(t.userId, t.date)],
);

export const weekdays = ["Mo", "Di", "Mi", "Do", "Fr"] as const;
export type Weekday = typeof weekdays[number]

export const timeTemplates = sqliteTable("time_templates", {
  id: int().primaryKey({ autoIncrement: true }),
  userId: int("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  days: text({ mode: "json" }).$type<Weekday[]>().notNull(),
  times: text({ mode: "json" }).$type<{ start: string; end: string }[]>().notNull(),
});
