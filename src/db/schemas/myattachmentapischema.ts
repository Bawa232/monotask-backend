
import {
    pgTable,
    serial,
    integer,
    varchar,
    timestamp,
    uuid
} from "drizzle-orm/pg-core";

import { todos } from "./todos.ts";

export const attachments = pgTable("attachments", {
    id: serial("id").primaryKey(),

    todoId: uuid("todo_id")
        .notNull()
        .references(() => todos.id),

    fileName: varchar("file_name", { length: 255 }).notNull(),

    fileType: varchar("file_type", { length: 100 }).notNull(),

    fileSize: integer("file_size").notNull(),

    filePath: varchar("file_path", { length: 500 }).notNull(),

    createdAt: timestamp("created_at").defaultNow().notNull()
});
