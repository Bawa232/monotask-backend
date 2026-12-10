import type { Request, Response, NextFunction } from "express";
import { and, eq } from "drizzle-orm";
import type { SQL } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";

// The "scope" is the slice of data the current request is allowed to touch.
// For now that is simply "everything owned by the logged-in user".
export interface Scope {
  userId: string;
}

declare global {
  namespace Express {
    interface Request {
      scope?: Scope;
    }
  }
}

// Runs AFTER authMiddleware. Attaches req.scope so routes never have to
// remember to read the user id themselves.
export function scopeMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (!req.user) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  req.scope = { userId: req.user.id };
  next();
  return;
}

// Use inside a route to read the scope. Throws if scopeMiddleware was not
// applied, which shows up as a 500 during development instead of silently
// leaking data.
export function getScope(req: Request): Scope {
  if (!req.scope) {
    throw new Error("scopeMiddleware must run before this route");
  }
  return req.scope;
}

// Builds a WHERE condition that is always limited to the current user's rows.
//
//   db.select().from(todos).where(scopedWhere(req, todos.userId))
//   db.select().from(todos).where(scopedWhere(req, todos.userId, eq(todos.id, id)))
//
// A row that belongs to someone else simply does not match, so the route
// should answer 404 ("not found") rather than 403.
export function scopedWhere(
  req: Request,
  ownerColumn: AnyPgColumn,
  ...conditions: (SQL | undefined)[]
): SQL {
  const { userId } = getScope(req);
  return and(eq(ownerColumn, userId), ...conditions) as SQL;
}
