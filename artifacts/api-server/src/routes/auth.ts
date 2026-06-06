import { Router, type IRouter } from "express";
import { randomUUID, createHash } from "crypto";
import { eq } from "drizzle-orm";
import { db, teachersTable } from "@workspace/db";

export const router: IRouter = Router();

export interface TeacherSession {
  id: number;
  username: string;
  isAdmin: boolean;
}

const sessions = new Map<string, TeacherSession>();

export function hashPassword(password: string): string {
  return createHash("sha256").update("quizgen_salt_" + password).digest("hex");
}

export function getSession(token: string | undefined): TeacherSession | null {
  if (!token) return null;
  return sessions.get(token) ?? null;
}

export function requireAuth(req: any, res: any, next: any) {
  const auth = req.headers["authorization"] as string | undefined;
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : undefined;
  const session = getSession(token);
  if (!session) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  req.teacher = session;
  next();
}

export function requireAdmin(req: any, res: any, next: any) {
  requireAuth(req, res, () => {
    if (!req.teacher?.isAdmin) {
      res.status(403).json({ error: "Forbidden — admin only" });
      return;
    }
    next();
  });
}

router.post("/auth/login", async (req, res): Promise<void> => {
  const { username, password } = req.body ?? {};
  if (!username || !password) {
    res.status(400).json({ error: "username and password are required" });
    return;
  }

  const [teacher] = await db
    .select()
    .from(teachersTable)
    .where(eq(teachersTable.username, username));

  if (!teacher || teacher.passwordHash !== hashPassword(password)) {
    res.status(401).json({ error: "Invalid username or password" });
    return;
  }

  const token = randomUUID();
  const session: TeacherSession = { id: teacher.id, username: teacher.username, isAdmin: teacher.isAdmin };
  sessions.set(token, session);

  res.json({ token, id: teacher.id, username: teacher.username, isAdmin: teacher.isAdmin });
});

router.post("/auth/logout", (req, res): void => {
  const auth = req.headers["authorization"] as string | undefined;
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : undefined;
  if (token) sessions.delete(token);
  res.sendStatus(204);
});

router.get("/auth/me", requireAuth, (req: any, res): void => {
  res.json(req.teacher);
});

export default router;
