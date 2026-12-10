
import express from "express";

const listRouter = express.Router();

// GET all lists
listRouter.get("/", (req, res) => {
    return res.status(501).json({
        message: "Get all lists route"
    });
});

// Create a list
listRouter.post("/", (req, res) => {
    return res.status(501).json({
        message: "Create list route"
    });
});

// Get a single list
listRouter.get("/:listId", (req, res) => {
    return res.status(501).json({
        message: "Get single list route",
        listId: req.params.listId
    });
});

// Update a list
listRouter.patch("/:listId", (req, res) => {
    return res.status(501).json({
        message: "Update list route",
        listId: req.params.listId
    });
});

// Delete a list
listRouter.delete("/:listId", (req, res) => {
    return res.status(501).json({
        message: "Delete list route",
        listId: req.params.listId
    });
});

// Get all todos in a specific list
listRouter.get("/:listId/todos", (req, res) => {
    return res.status(501).json({
        message: "Get todos in a list route",
        listId: req.params.listId
    });
});

export { listRouter };
