import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, teachersTable } from "@workspace/db";
import { requireAdmin, hashPassword } from "./auth";

const router: IRouter = Router();

router.get("/teachers", requireAdmin, async (_req, res): Promise<void> => {
  const teachers = await db
    .select({ id: teachersTable.id, username: teachersTable.username, isAdmin: teachersTable.isAdmin, createdAt: teachersTable.createdAt })
    .from(teachersTable)
    .orderBy(teachersTable.createdAt);

  res.json(teachers.map(t => ({ ...t, createdAt: t.createdAt.toISOString() })));
});

router.post("/teachers", requireAdmin, async (req, res): Promise<void> => {
  const { username, password } = req.body ?? {};
  if (!username || !password) {
    res.status(400).json({ error: "username and password are required" });
    return;
  }
  if (typeof username !== "string" || username.trim().length < 3) {
    res.status(400).json({ error: "username must be at least 3 characters" });
    return;
  }
  if (typeof password !== "string" || password.length < 6) {
    res.status(400).json({ error: "password must be at least 6 characters" });
    return;
  }

  const existing = await db.select().from(teachersTable).where(eq(teachersTable.username, username.trim()));
  if (existing.length > 0) {
    res.status(409).json({ error: "Username already taken" });
    return;
  }

  const [teacher] = await db
    .insert(teachersTable)
    .values({ username: username.trim(), passwordHash: hashPassword(password), isAdmin: false })
    .returning({ id: teachersTable.id, username: teachersTable.username, isAdmin: teachersTable.isAdmin, createdAt: teachersTable.createdAt });

  res.status(201).json({ ...teacher, createdAt: teacher.createdAt.toISOString() });
});

router.delete("/teachers/:id", requireAdmin, async (req: any, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  if (id === req.teacher.id) {
    res.status(400).json({ error: "Cannot delete your own account" });
    return;
  }

  const [deleted] = await db.delete(teachersTable).where(eq(teachersTable.id, id)).returning();
  if (!deleted) { res.status(404).json({ error: "Teacher not found" }); return; }

  res.sendStatus(204);
});

export default router;
