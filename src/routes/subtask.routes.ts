import express from "express";

const subtaskRouter = express.Router({
    mergeParams: true
});
const getTodoId = (req: express.Request): string => {
    return (req.params as unknown as { id: string }).id;
};

// GET all subtasks for a todo
subtaskRouter.get("/", (req, res) => {
    return res.status(501).json({
        message: "Get all subtasks route",
        todoId: getTodoId(req)
    });
});

// Create a subtask
subtaskRouter.post("/", (req, res) => {
    return res.status(501).json({
        message: "Create subtask route",
        todoId: getTodoId(req)
    });
});

// Update a subtask
subtaskRouter.patch("/:subtaskId", (req, res) => {
    return res.status(501).json({
        message: "Update subtask route",
        todoId: getTodoId(req),
        subtaskId: req.params.subtaskId
    });
});

// Delete a subtask
subtaskRouter.delete("/:subtaskId", (req, res) => {
    return res.status(501).json({
        message: "Delete subtask route",
        todoId: getTodoId(req),
        subtaskId: req.params.subtaskId
    });
});

export { subtaskRouter };
    