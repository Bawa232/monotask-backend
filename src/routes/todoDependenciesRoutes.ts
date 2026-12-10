import express from "express";
 
export const todoDependenciesRouter = express.Router();

// List what this todo is waiting on
todoDependenciesRouter.get("/:id/dependencies", (_req, res) => {
  res.status(501).json({ error: "Not implemented yet" });
});

// Make this todo wait on another (body: { "dependsOnId": "<todo id>" })
todoDependenciesRouter.post("/:id/dependencies", (_req, res) => {
  res.status(501).json({ error: "Not implemented yet" });
});

// Remove one dependency
todoDependenciesRouter.delete("/:id/dependencies/:dependsOnId", (_req, res) => {
  res.status(501).json({ error: "Not implemented yet" });
});
