
import {
    pgTable,
    serial,
    integer,
    text,
    timestamp
} from "drizzle-orm/pg-core";

export const timeEntries = pgTable("time_entries", {
    id: serial("id").primaryKey(),

    todoId: integer("todo_id").notNull(),

    startedAt: timestamp("started_at", {
        withTimezone: true
    }).notNull(),

    endedAt: timestamp("ended_at", {
        withTimezone: true
    }),

    duration: integer("duration"),

    note: text("note"),

    createdAt: timestamp("created_at", {
        withTimezone: true
    }).defaultNow().notNull()
});
