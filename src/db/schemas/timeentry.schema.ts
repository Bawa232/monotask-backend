
import {
    pgTable,
    serial,
    integer,
    text,
    timestamp,
    uuid
} from "drizzle-orm/pg-core";

import { todos } from "./todos.ts";

export const timeEntries = pgTable("time_entries", {
    id: serial("id").primaryKey(),

    todoId: uuid("todo_id")
        .notNull()
        .references(() => todos.id),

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
