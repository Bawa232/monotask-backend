
import { Router } from "express";
import { db } from "../db/index.ts";
import { todos } from "../db/schemas/todos.ts";
import { scopedWhere, getScope } from "../middleware/scopeMiddleware.ts";
import { eq, and } from "drizzle-orm";

const exportImportRouter = Router();

function escapeCsv(value: unknown): string {
    const text = value === null || value === undefined
        ? ""
        : Array.isArray(value)
            ? value.join("; ")
            : String(value);

    return `"${text.replace(/"/g, '""')}"`;
}

// GET /api/todos/export
exportImportRouter.get("/export", async (req, res, next) => {
    try {
        getScope(req);

        const format = String(req.query.format || "json").toLowerCase();

        if (!["json", "csv"].includes(format)) {
            return res.status(400).json({
                error: "Format must be json or csv."
            });
        }

        const conditions = [scopedWhere(req, todos.userId)];

        if (req.query.completed === "true") {
            conditions.push(eq(todos.completed, true));
        } else if (req.query.completed === "false") {
            conditions.push(eq(todos.completed, false));
        }

        if (typeof req.query.priority === "string") {
            conditions.push(eq(todos.priority, req.query.priority));
        }

        const userTodos = await db
            .select()
            .from(todos)
            .where(and(...conditions));

        if (format === "csv") {
            const headers = [
                "id",
                "title",
                "description",
                "completed",
                "priority",
                "tags",
                "dueDate",
                "recurrence",
                "createdAt"
            ];

            const rows = userTodos.map(todo => [
                todo.id,
                todo.title,
                todo.description,
                todo.completed,
                todo.priority,
                todo.tags,
                todo.dueDate?.toISOString() ?? "",
                todo.recurrence,
                todo.createdAt.toISOString()
            ]);

            const csv = [
                headers.join(","),
                ...rows.map(row => row.map(escapeCsv).join(","))
            ].join("\n");

            res.setHeader("Content-Type", "text/csv; charset=utf-8");
            res.setHeader(
                "Content-Disposition",
                'attachment; filename="todos-export.csv"'
            );

            return res.status(200).send(csv);
        }

        res.setHeader("Content-Type", "application/json");
        res.setHeader(
            "Content-Disposition",
            'attachment; filename="todos-export.json"'
        );

        return res.status(200).json({
            total: userTodos.length,
            todos: userTodos
        });

    } catch (error) {
        next(error);
        return
    }
}, (req, res) => {
    res.status(500).json({
        error: "An unexpected error occurred during export."
    });
});


// POST /api/todos/import
// Imports JSON records into the authenticated user's Todo list.
exportImportRouter.post("/import", async (req, res, next) => {
    try {
        const { userId } = getScope(req);
        const importedTodos = req.body?.todos;

        if (!Array.isArray(importedTodos) || importedTodos.length === 0) {
            return res.status(400).json({
                error: "Provide a non-empty todos array."
            });
        }

        if (importedTodos.length > 500) {
            return res.status(400).json({
                error: "You can import a maximum of 500 Todos at a time."
            });
        }

        const values = [];

        for (const item of importedTodos) {
            if (
                !item ||
                typeof item.title !== "string" ||
                !item.title.trim() ||
                item.title.trim().length > 255
            ) {
                return res.status(400).json({
                    error: "Every Todo must have a title between 1 and 255 characters."
                });
            }

            if (
                item.completed !== undefined &&
                typeof item.completed !== "boolean"
            ) {
                return res.status(400).json({
                    error: "Todo completed must be true or false."
                });
            }

            if (
                item.tags !== undefined &&
                (!Array.isArray(item.tags) ||
                    !item.tags.every((tag: unknown) => typeof tag === "string"))
            ) {
                return res.status(400).json({
                    error: "Todo tags must be an array of strings."
                });
            }

            let dueDate: Date | null = null;

            if (item.dueDate !== undefined && item.dueDate !== null) {
                dueDate = new Date(item.dueDate);

                if (Number.isNaN(dueDate.getTime())) {
                    return res.status(400).json({
                        error: "One or more Todo due dates are invalid."
                    });
                }
            }

            values.push({
                userId,
                title: item.title.trim(),
                description: item.description ?? null,
                completed: item.completed ?? false,
                priority: item.priority ?? null,
                tags: item.tags ?? [],
                dueDate,
                recurrence: item.recurrence ?? null
            });
        }

        const insertedTodos = await db
            .insert(todos)
            .values(values)
            .returning();

        return res.status(201).json({
            message: "Todos imported successfully.",
            totalImported: insertedTodos.length,
            todos: insertedTodos
        });

    } catch (error) {
        next(error);
    }
});

export default exportImportRouter;
