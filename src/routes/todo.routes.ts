import express from "express";
import { subtaskRouter } from "./subtask.routes.ts";

const todoRouter = express.Router();

// Subtask routes
todoRouter.use("/:id/subtasks", subtaskRouter);

// GET all todos
todoRouter.get("/", (req, res) => {
    return res.status(501).json({
        message: "Get all todos route"
    });
});

// Create a todo
todoRouter.post("/", (req, res) => {
    return res.status(501).json({
        message: "Create todo route"
    });
});

// Get a single todo
todoRouter.get("/:id", (req, res) => {
    return res.status(501).json({
        message: "Get single todo route",
        id: req.params.id
    });
});

// Update a todo
todoRouter.patch("/:id", (req, res) => {
    return res.status(501).json({
        message: "Update todo route",
        id: req.params.id
    });
});

// Toggle todo completion
todoRouter.patch("/:id/toggle", (req, res) => {
    return res.status(501).json({
        message: "Toggle todo route",
        id: req.params.id
    });
});

// Delete a todo
todoRouter.delete("/:id", (req, res) => {
    return res.status(501).json({
        message: "Delete todo route",
        id: req.params.id
    });
});

export { todoRouter };