import { Router, type IRouter } from "express";
import { eq, sql, and, or, isNull } from "drizzle-orm";
import { db, chaptersTable, questionsTable, optionsTable } from "@workspace/db";
import {
  CreateChapterBody,
  UpdateChapterBody,
  GetChapterParams,
  UpdateChapterParams,
  DeleteChapterParams,
  ImportQuestionsParams,
  ImportQuestionsBody,
} from "@workspace/api-zod";
import { requireAuth } from "./auth";

const router: IRouter = Router();

function chaptersForTeacher(teacherId: number, isAdmin: boolean) {
  if (isAdmin) return undefined;
  return eq(chaptersTable.teacherId, teacherId);
}

router.get("/chapters", async (req, res): Promise<void> => {
  const auth = (req.headers["authorization"] as string | undefined);
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : undefined;
  const { getSession } = await import("./auth");
  const session = getSession(token);

  let chapters;
  if (session?.isAdmin) {
    chapters = await db.select().from(chaptersTable).orderBy(chaptersTable.createdAt);
  } else if (session) {
    chapters = await db.select().from(chaptersTable)
      .where(eq(chaptersTable.teacherId, session.id))
      .orderBy(chaptersTable.createdAt);
  } else {
    // Public: show all (for student quiz picker)
    chapters = await db.select().from(chaptersTable).orderBy(chaptersTable.createdAt);
  }

  const counts = await db
    .select({ chapterId: questionsTable.chapterId, count: sql<number>`count(*)::int` })
    .from(questionsTable)
    .groupBy(questionsTable.chapterId);

  const countMap = new Map(counts.map((c) => [c.chapterId, c.count]));

  res.json(chapters.map((ch) => ({
    id: ch.id,
    name: ch.name,
    description: ch.description,
    questionCount: countMap.get(ch.id) ?? 0,
    createdAt: ch.createdAt.toISOString(),
  })));
});

router.post("/chapters", requireAuth, async (req: any, res): Promise<void> => {
  const parsed = CreateChapterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [chapter] = await db
    .insert(chaptersTable)
    .values({ name: parsed.data.name, description: parsed.data.description ?? null, teacherId: req.teacher.id })
    .returning();

  res.status(201).json({
    id: chapter.id,
    name: chapter.name,
    description: chapter.description,
    questionCount: 0,
    createdAt: chapter.createdAt.toISOString(),
  });
});

router.get("/chapters/:id", async (req, res): Promise<void> => {
  const params = GetChapterParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [chapter] = await db.select().from(chaptersTable).where(eq(chaptersTable.id, params.data.id));
  if (!chapter) {
    res.status(404).json({ error: "Chapter not found" });
    return;
  }

  const questions = await db.select().from(questionsTable).where(eq(questionsTable.chapterId, chapter.id)).orderBy(questionsTable.createdAt);

  const questionsWithOptions = await Promise.all(
    questions.map(async (q) => {
      const options = await db.select().from(optionsTable).where(eq(optionsTable.questionId, q.id));
      return {
        id: q.id,
        chapterId: q.chapterId,
        questionText: q.questionText,
        createdAt: q.createdAt.toISOString(),
        options: options.map((o) => ({
          id: o.id,
          questionId: o.questionId,
          optionText: o.optionText,
          isCorrect: o.isCorrect,
        })),
      };
    })
  );

  res.json({
    id: chapter.id,
    name: chapter.name,
    description: chapter.description,
    questionCount: questions.length,
    createdAt: chapter.createdAt.toISOString(),
    questions: questionsWithOptions,
  });
});

router.patch("/chapters/:id", requireAuth, async (req: any, res): Promise<void> => {
  const params = UpdateChapterParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateChapterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const where = req.teacher.isAdmin
    ? eq(chaptersTable.id, params.data.id)
    : and(eq(chaptersTable.id, params.data.id), eq(chaptersTable.teacherId, req.teacher.id));

  const updateData: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.description !== undefined) updateData.description = parsed.data.description;

  const [chapter] = await db.update(chaptersTable).set(updateData).where(where).returning();

  if (!chapter) {
    res.status(404).json({ error: "Chapter not found" });
    return;
  }

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(questionsTable)
    .where(eq(questionsTable.chapterId, chapter.id));

  res.json({
    id: chapter.id,
    name: chapter.name,
    description: chapter.description,
    questionCount: count ?? 0,
    createdAt: chapter.createdAt.toISOString(),
  });
});

router.delete("/chapters/:id", requireAuth, async (req: any, res): Promise<void> => {
  const params = DeleteChapterParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const where = req.teacher.isAdmin
    ? eq(chaptersTable.id, params.data.id)
    : and(eq(chaptersTable.id, params.data.id), eq(chaptersTable.teacherId, req.teacher.id));

  const [chapter] = await db.delete(chaptersTable).where(where).returning();
  if (!chapter) {
    res.status(404).json({ error: "Chapter not found" });
    return;
  }

  res.sendStatus(204);
});

router.post("/chapters/:id/import", requireAuth, async (req: any, res): Promise<void> => {
  const params = ImportQuestionsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const where = req.teacher.isAdmin
    ? eq(chaptersTable.id, params.data.id)
    : and(eq(chaptersTable.id, params.data.id), eq(chaptersTable.teacherId, req.teacher.id));

  const [chapter] = await db.select().from(chaptersTable).where(where);
  if (!chapter) {
    res.status(404).json({ error: "Chapter not found" });
    return;
  }

  const parsed = ImportQuestionsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  let imported = 0;
  for (const item of parsed.data.questions) {
    const [question] = await db
      .insert(questionsTable)
      .values({ chapterId: params.data.id, questionText: item.question })
      .returning();

    const optionValues = item.options.map((opt) => ({
      questionId: question.id,
      optionText: opt,
      isCorrect: opt === item.answer,
    }));

    await db.insert(optionsTable).values(optionValues);
    imported++;
  }

  res.status(201).json({ imported, chapterId: params.data.id });
});

export default router;
