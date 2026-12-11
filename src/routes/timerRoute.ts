
import { Router } from "express";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "../db/index.ts";
import { todos } from "../db/schemas/todos.ts";
import { timeEntries } from "../db/schemas/timeentry.schema.ts";
import { getScope } from "../middleware/scopeMiddleware.ts";

const timerRouter = Router();

// Helper: check that the Todo belongs to the logged-in user.
async function getOwnedTodo(req: any, todoId: string) {
    const { userId } = getScope(req);

    const [todo] = await db
        .select({ id: todos.id })
        .from(todos)
        .where(
            and(
                eq(todos.id, todoId),
                eq(todos.userId, userId)
            )
        )
        .limit(1);

    return todo;
}


// POST /api/todos/:id/timer/start
timerRouter.post("/:id/timer/start", async (req, res, next) => {
    try {
        const todoId = req.params.id;

        const todo = await getOwnedTodo(req, todoId);

        if (!todo) {
            return res.status(404).json({
                error: "Todo not found."
            });
        }

        const [activeEntry] = await db
            .select()
            .from(timeEntries)
            .where(
                and(
                    eq(timeEntries.todoId, todoId),
                    isNull(timeEntries.endedAt)
                )
            )
            .limit(1);

        if (activeEntry) {
            return res.status(409).json({
                error: "A timer is already running for this Todo."
            });
        }

        const [newEntry] = await db
            .insert(timeEntries)
            .values({
                todoId,
                startedAt: new Date(),
                note: req.body?.note ?? null
            })
            .returning();

        return res.status(201).json({
            message: "Timer started successfully.",
            timeEntry: newEntry
        });

    } catch (error) {
        next(error);
    }
});


// POST /api/todos/:id/timer/stop
timerRouter.post("/:id/timer/stop", async (req, res, next) => {
    try {
        const todoId = req.params.id;

        const todo = await getOwnedTodo(req, todoId);

        if (!todo) {
            return res.status(404).json({
                error: "Todo not found."
            });
        }

        const [activeEntry] = await db
            .select()
            .from(timeEntries)
            .where(
                and(
                    eq(timeEntries.todoId, todoId),
                    isNull(timeEntries.endedAt)
                )
            )
            .limit(1);

        if (!activeEntry) {
            return res.status(404).json({
                error: "No active timer found for this Todo."
            });
        }

        const endedAt = new Date();

        const duration = Math.max(
            0,
            Math.floor(
                (endedAt.getTime() - activeEntry.startedAt.getTime()) / 1000
            )
        );

        const [updatedEntry] = await db
            .update(timeEntries)
            .set({
                endedAt,
                duration
            })
            .where(eq(timeEntries.id, activeEntry.id))
            .returning();

        return res.status(200).json({
            message: "Timer stopped successfully.",
            timeEntry: updatedEntry,
            durationSeconds: duration
        });

    } catch (error) {
        next(error);
    }
});


// GET /api/todos/:id/time-entries
timerRouter.get("/:id/time-entries", async (req, res, next) => {
    try {
        const todoId = req.params.id;

        const todo = await getOwnedTodo(req, todoId);

        if (!todo) {
            return res.status(404).json({
                error: "Todo not found."
            });
        }

        const entries = await db
            .select()
            .from(timeEntries)
            .where(eq(timeEntries.todoId, todoId));

        const totalDuration = entries.reduce(
            (total, entry) => total + (entry.duration ?? 0),
            0
        );

        return res.status(200).json({
            message: "Time entries retrieved successfully.",
            totalEntries: entries.length,
            totalDurationSeconds: totalDuration,
            timeEntries: entries
        });

    } catch (error) {
        next(error);
    }
});


// POST /api/todos/:id/time-entries
// Create a manual time entry.
timerRouter.post("/:id/time-entries", async (req, res, next) => {
    try {
        const todoId = req.params.id;

        const todo = await getOwnedTodo(req, todoId);

        if (!todo) {
            return res.status(404).json({
                error: "Todo not found."
            });
        }

        const { startedAt, endedAt, note } = req.body;

        if (!startedAt || !endedAt) {
            return res.status(400).json({
                error: "startedAt and endedAt are required."
            });
        }

        const start = new Date(startedAt);
        const end = new Date(endedAt);

        if (
            Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime()) ||
            end.getTime() <= start.getTime()
        ) {
            return res.status(400).json({
                error: "Provide valid dates. endedAt must be after startedAt."
            });
        }

        const duration = Math.floor(
            (end.getTime() - start.getTime()) / 1000
        );

        const [newEntry] = await db
            .insert(timeEntries)
            .values({
                todoId,
                startedAt: start,
                endedAt: end,
                duration,
                note: note ?? null
            })
            .returning();

        return res.status(201).json({
            message: "Manual time entry created successfully.",
            timeEntry: newEntry
        });

    } catch (error) {
        next(error);
    }
});


// DELETE /api/todos/:id/time-entries/:entryId
timerRouter.delete(
    "/:id/time-entries/:entryId",
    async (req, res, next) => {
        try {
            const todoId = req.params.id;
            const entryId = Number(req.params.entryId);

            if (!Number.isSafeInteger(entryId) || entryId <= 0) {
                return res.status(400).json({
                    error: "Invalid time entry ID."
                });
            }

            const todo = await getOwnedTodo(req, todoId);

            if (!todo) {
                return res.status(404).json({
                    error: "Todo not found."
                });
            }

            const [deletedEntry] = await db
                .delete(timeEntries)
                .where(
                    and(
                        eq(timeEntries.id, entryId),
                        eq(timeEntries.todoId, todoId)
                    )
                )
                .returning();

            if (!deletedEntry) {
                return res.status(404).json({
                    error: "Time entry not found."
                });
            }

            return res.status(200).json({
                message: "Time entry deleted successfully.",
                deletedEntry
            });

        } catch (error) {
            next(error);
        }
    }
);

export default timerRouter;
