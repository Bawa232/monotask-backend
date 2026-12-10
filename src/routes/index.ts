import express from "express";
import { todoRouter } from "./todo.routes.ts";
import { listRouter } from "./list.routes.ts";


export const router = express.Router();

router.get("/health", (req, res) => {
    return res.json({
        ok: true
    })
});

// Todo routes
router.use("/todos", todoRouter);

// List routes
router.use("/lists", listRouter);