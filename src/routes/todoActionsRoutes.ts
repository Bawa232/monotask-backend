import express from "express";

export const todoActionsRouter = express.Router();

todoActionsRouter.get("/archived", (_req, res) => {
  res.status(501).json({ error: "Not implemented yet" });
});

todoActionsRouter.get("/snoozed", (_req, res) => {
  res.status(501).json({ error: "Not implemented yet" });
});


todoActionsRouter.post("/:id/archive", (_req, res) => {
  res.status(501).json({ error: "Not implemented yet" });
});


todoActionsRouter.post("/:id/unarchive", (_req, res) => {
  res.status(501).json({ error: "Not implemented yet" });
});

// Snooze one todo until a date/time (body: { "until": "2026-12-20T09:00:00Z" })
todoActionsRouter.post("/:id/snooze", (_req, res) => {
  res.status(501).json({ error: "Not implemented yet" });
});

// Cancel a snooze
todoActionsRouter.post("/:id/unsnooze", (_req, res) => {
  res.status(501).json({ error: "Not implemented yet" });
});
