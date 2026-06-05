import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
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

const router: IRouter = Router();

router.get("/chapters", async (_req, res): Promise<void> => {
  const chapters = await db.select().from(chaptersTable).orderBy(chaptersTable.createdAt);

  const counts = await db
    .select({ chapterId: questionsTable.chapterId, count: sql<number>`count(*)::int` })
    .from(questionsTable)
    .groupBy(questionsTable.chapterId);

  const countMap = new Map(counts.map((c) => [c.chapterId, c.count]));

  const result = chapters.map((ch) => ({
    id: ch.id,
    name: ch.name,
    description: ch.description,
    questionCount: countMap.get(ch.id) ?? 0,
    createdAt: ch.createdAt.toISOString(),
  }));

  res.json(result);
});

router.post("/chapters", async (req, res): Promise<void> => {
  const parsed = CreateChapterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [chapter] = await db
    .insert(chaptersTable)
    .values({ name: parsed.data.name, description: parsed.data.description ?? null })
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

router.patch("/chapters/:id", async (req, res): Promise<void> => {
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

  const updateData: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.description !== undefined) updateData.description = parsed.data.description;

  const [chapter] = await db
    .update(chaptersTable)
    .set(updateData)
    .where(eq(chaptersTable.id, params.data.id))
    .returning();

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

router.delete("/chapters/:id", async (req, res): Promise<void> => {
  const params = DeleteChapterParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [chapter] = await db.delete(chaptersTable).where(eq(chaptersTable.id, params.data.id)).returning();
  if (!chapter) {
    res.status(404).json({ error: "Chapter not found" });
    return;
  }

  res.sendStatus(204);
});

router.post("/chapters/:id/import", async (req, res): Promise<void> => {
  const params = ImportQuestionsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [chapter] = await db.select().from(chaptersTable).where(eq(chaptersTable.id, params.data.id));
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
