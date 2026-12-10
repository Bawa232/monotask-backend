
import { Router } from "express";

 const exportImportRouter = Router();

// // GET /api/todos/export
// // Export filtered todos
// exportImportRouter.get("/export", (req, res) => {
//     res.status(200).json({
//         message: "Todo export route reached successfully"
//     });
// });

// // POST /api/todos/import
// // Import todos from JSON or CSV
// exportImportRouter.post("/import", (req, res) => {
//     res.status(200).json({
//         message: "Todo import route reached successfully"
//     });
// });

// export default exportImportRouter;


exportImportRouter.get("/export", (req, res) => {
    const format = req.query.format || "json";

    const todos = [
        {
            id: 1,
            title: "Complete onboarding",
            status: "pending"
        },
        {
            id: 2,
            title: "Review KYC documents",
            status: "completed"
        }
    ];

    if (format !== "json") {
        return res.status(400).json({
            message: "Unsupported export format"
        });
    }

    res.setHeader("Content-Type", "application/json");
    res.setHeader(
        "Content-Disposition",
        "attachment; filename=todos.json"
    );

    return res.status(200).json(todos);
});


exportImportRouter.post("/import", (req, res) => {
    const todos = req.body.todos;

    if (!Array.isArray(todos) || todos.length === 0) {
        return res.status(400).json({
            message: "Please provide a list of todos"
        });
    }

    return res.status(201).json({
        message: "Todos imported successfully",
        totalImported: todos.length,
        todos: todos
    });
});

export default exportImportRouter;