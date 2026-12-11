
import { Router } from "express";

const timerRouter = Router();

// POST /api/todos/:id/timer/start
timerRouter.post("/:id/timer/start", (req, res) => {
    const todoId = req.params.id;
    const note = req.body.note;

    res.status(200).json({
        message: "Timer started successfully",
        todoId: todoId,
        note: note,
        startedAt: new Date()
    });
});

// POST /api/todos/:id/timer/stop
timerRouter.post("/:id/timer/stop", (_req, res) => {
    res.status(200).json({
        message: "Timer stopped successfully"
    });
});

// GET /api/todos/:id/time-entries
timerRouter.get("/:id/time-entries", (_req, res) => {
    res.status(200).json({
        message: "Time entries retrieved successfully"
    });
});

// POST /api/todos/:id/time-entries
timerRouter.post("/:id/time-entries", (_req, res) => {
    res.status(200).json({
        message: "Time entry created successfully"
    });
});

// DELETE /api/todos/:id/time-entries/:entryId
timerRouter.delete("/:id/time-entries/:entryId", (_req, res) => {
    res.status(200).json({
        message: "Time entry deleted successfully"
    });
});

export default timerRouter;





timerRouter.post("/:id/timer/start", (req, res) => {
    const todoId = req.params.id;
    const note = req.body.note || null;

    const startedAt = new Date();

    return res.status(200).json({
        message: "Timer started successfully",
        todoId: todoId,
        note: note,
        startedAt: startedAt
    });
});

timerRouter.post("/:id/timer/stop", (req, res) => {
    const todoId = req.params.id;
    const endedAt = new Date();

    return res.status(200).json({
        message: "Timer stopped successfully",
        todoId: todoId,
        endedAt: endedAt
    });
});


timerRouter.get("/:id/time-entries", (req, res) => {
    const todoId = req.params.id;

    const timeEntries = [
        {
            id: 1,
            todoId: todoId,
            startedAt: "2026-12-10T08:00:00Z",
            endedAt: "2026-12-10T09:30:00Z",
            duration: 5400,
            note: "Working on Todo API"
        }
    ];

    const totalDuration = timeEntries.reduce(
        (total, entry) => total + entry.duration,
        0
    );

    return res.status(200).json({
        message: "Time entries retrieved successfully",
        todoId: todoId,
        totalDuration: totalDuration,
        timeEntries: timeEntries
    });
});


timerRouter.post("/:id/time-entries", (req, res) => {
    const todoId = req.params.id;
    const { startedAt, endedAt, note } = req.body;

    if (!startedAt || !endedAt) {
        return res.status(400).json({
            message: "StartedAt and endedAt are required"
        });
    }

    const duration =
        (new Date(endedAt).getTime() -
        new Date(startedAt).getTime()) / 1000;

    if (duration <= 0) {
        return res.status(400).json({
            message: "End time must be after start time"
        });
    }

    return res.status(201).json({
        message: "Time entry created successfully",
        timeEntry: {
            id: 2,
            todoId: todoId,
            startedAt: startedAt,
            endedAt: endedAt,
            duration: duration,
            note: note || null
        }
    });
});


timerRouter.delete("/:id/time-entries/:entryId", (req, res) => {
    const todoId = req.params.id;
    const entryId = req.params.entryId;

    return res.status(200).json({
        message: "Time entry deleted successfully",
        todoId: todoId,
        entryId: entryId
    });
});
