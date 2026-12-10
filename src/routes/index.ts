import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.ts";
import { scopeMiddleware } from "../middleware/scopeMiddleware.ts";
import { authRouter } from "./authRoutes.ts";
import { todoActionsRouter } from "./todoActionsRoutes.ts";
import { todoDependenciesRouter } from "./todoDependenciesRoutes.ts";

export const router = express.Router();


router.use("/auth", authRouter);

// ---- Everything below requires a logged-in user ----
// authMiddleware checks the token, scopeMiddleware attaches req.scope.
router.use(authMiddleware, scopeMiddleware);

router.get("/protected", (req, res) => {
  res.json({ message: "Authenticated!", user: req.user, scope: req.scope });
});

router.use("/todos", todoActionsRouter);
router.use("/todos", todoDependenciesRouter);

// Todo, list, subtask and other routes get mounted here, e.g.
// router.use("/todos", todoRouter);
