import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, questionsTable, optionsTable } from "@workspace/db";
import {
  ListQuestionsParams,
  CreateQuestionParams,
  CreateQuestionBody,
  UpdateQuestionParams,
  UpdateQuestionBody,
  DeleteQuestionParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/chapters/:id/questions", async (req, res): Promise<void> => {
  const params = ListQuestionsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const questions = await db
    .select()
    .from(questionsTable)
    .where(eq(questionsTable.chapterId, params.data.id))
    .orderBy(questionsTable.createdAt);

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

  res.json(questionsWithOptions);
});

router.post("/chapters/:id/questions", async (req, res): Promise<void> => {
  const params = CreateQuestionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = CreateQuestionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [question] = await db
    .insert(questionsTable)
    .values({ chapterId: params.data.id, questionText: parsed.data.questionText })
    .returning();

  const optionValues = parsed.data.options.map((opt) => ({
    questionId: question.id,
    optionText: opt.optionText,
    isCorrect: opt.isCorrect,
  }));

  const options = await db.insert(optionsTable).values(optionValues).returning();

  res.status(201).json({
    id: question.id,
    chapterId: question.chapterId,
    questionText: question.questionText,
    createdAt: question.createdAt.toISOString(),
    options: options.map((o) => ({
      id: o.id,
      questionId: o.questionId,
      optionText: o.optionText,
      isCorrect: o.isCorrect,
    })),
  });
});

router.patch("/questions/:id", async (req, res): Promise<void> => {
  const params = UpdateQuestionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateQuestionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [question] = await db.select().from(questionsTable).where(eq(questionsTable.id, params.data.id));
  if (!question) {
    res.status(404).json({ error: "Question not found" });
    return;
  }

  if (parsed.data.questionText !== undefined) {
    await db.update(questionsTable).set({ questionText: parsed.data.questionText }).where(eq(questionsTable.id, params.data.id));
  }

  if (parsed.data.options !== undefined) {
    await db.delete(optionsTable).where(eq(optionsTable.questionId, params.data.id));
    const optionValues = parsed.data.options.map((opt) => ({
      questionId: params.data.id,
      optionText: opt.optionText,
      isCorrect: opt.isCorrect,
    }));
    await db.insert(optionsTable).values(optionValues);
  }

  const [updatedQuestion] = await db.select().from(questionsTable).where(eq(questionsTable.id, params.data.id));
  const options = await db.select().from(optionsTable).where(eq(optionsTable.questionId, params.data.id));

  res.json({
    id: updatedQuestion.id,
    chapterId: updatedQuestion.chapterId,
    questionText: updatedQuestion.questionText,
    createdAt: updatedQuestion.createdAt.toISOString(),
    options: options.map((o) => ({
      id: o.id,
      questionId: o.questionId,
      optionText: o.optionText,
      isCorrect: o.isCorrect,
    })),
  });
});

router.delete("/questions/:id", async (req, res): Promise<void> => {
  const params = DeleteQuestionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [question] = await db.delete(questionsTable).where(eq(questionsTable.id, params.data.id)).returning();
  if (!question) {
    res.status(404).json({ error: "Question not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
