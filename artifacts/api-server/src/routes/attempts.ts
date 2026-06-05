import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, chaptersTable, questionsTable, optionsTable, attemptsTable, attemptAnswersTable } from "@workspace/db";
import {
  ListAttemptsQueryParams,
  SubmitAttemptBody,
  GetAttemptParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/attempts", async (req, res): Promise<void> => {
  const params = ListAttemptsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  let query = db.select().from(attemptsTable).$dynamic();
  if (params.data.chapterId !== undefined) {
    query = query.where(eq(attemptsTable.chapterId, params.data.chapterId));
  }

  const attempts = await query.orderBy(attemptsTable.createdAt);

  const chapterIds = [...new Set(attempts.map((a) => a.chapterId))];
  const chapters = await Promise.all(
    chapterIds.map((id) => db.select().from(chaptersTable).where(eq(chaptersTable.id, id)))
  );
  const chapterMap = new Map(chapters.flat().map((c) => [c.id, c.name]));

  res.json(
    attempts.map((a) => ({
      id: a.id,
      chapterId: a.chapterId,
      chapterName: chapterMap.get(a.chapterId) ?? "Unknown",
      studentName: a.studentName,
      score: a.score,
      total: a.total,
      percentage: parseFloat(a.percentage),
      createdAt: a.createdAt.toISOString(),
    }))
  );
});

router.post("/attempts", async (req, res): Promise<void> => {
  const parsed = SubmitAttemptBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [chapter] = await db.select().from(chaptersTable).where(eq(chaptersTable.id, parsed.data.chapterId));
  if (!chapter) {
    res.status(404).json({ error: "Chapter not found" });
    return;
  }

  let score = 0;
  const answerDetails: {
    questionId: number;
    questionText: string;
    selectedOptionId: number;
    selectedOptionText: string;
    correctOptionId: number;
    correctOptionText: string;
    isCorrect: boolean;
  }[] = [];

  for (const answer of parsed.data.answers) {
    const [question] = await db.select().from(questionsTable).where(eq(questionsTable.id, answer.questionId));
    if (!question) continue;

    const options = await db.select().from(optionsTable).where(eq(optionsTable.questionId, answer.questionId));
    const selectedOption = options.find((o) => o.id === answer.selectedOptionId);
    const correctOption = options.find((o) => o.isCorrect);

    if (!selectedOption || !correctOption) continue;

    const isCorrect = selectedOption.isCorrect;
    if (isCorrect) score++;

    answerDetails.push({
      questionId: question.id,
      questionText: question.questionText,
      selectedOptionId: selectedOption.id,
      selectedOptionText: selectedOption.optionText,
      correctOptionId: correctOption.id,
      correctOptionText: correctOption.optionText,
      isCorrect,
    });
  }

  const total = parsed.data.answers.length;
  const percentage = total > 0 ? ((score / total) * 100).toFixed(2) : "0.00";

  const [attempt] = await db
    .insert(attemptsTable)
    .values({
      chapterId: parsed.data.chapterId,
      studentName: parsed.data.studentName,
      score,
      total,
      percentage,
    })
    .returning();

  if (answerDetails.length > 0) {
    await db.insert(attemptAnswersTable).values(
      answerDetails.map((ad) => ({
        attemptId: attempt.id,
        questionId: ad.questionId,
        selectedOptionId: ad.selectedOptionId,
        isCorrect: ad.isCorrect,
      }))
    );
  }

  res.status(201).json({
    id: attempt.id,
    chapterId: attempt.chapterId,
    chapterName: chapter.name,
    studentName: attempt.studentName,
    score: attempt.score,
    total: attempt.total,
    percentage: parseFloat(attempt.percentage),
    createdAt: attempt.createdAt.toISOString(),
    answers: answerDetails,
  });
});

router.get("/attempts/:id", async (req, res): Promise<void> => {
  const params = GetAttemptParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [attempt] = await db.select().from(attemptsTable).where(eq(attemptsTable.id, params.data.id));
  if (!attempt) {
    res.status(404).json({ error: "Attempt not found" });
    return;
  }

  const [chapter] = await db.select().from(chaptersTable).where(eq(chaptersTable.id, attempt.chapterId));
  const answers = await db.select().from(attemptAnswersTable).where(eq(attemptAnswersTable.attemptId, attempt.id));

  const answerDetails = await Promise.all(
    answers.map(async (a) => {
      const [question] = await db.select().from(questionsTable).where(eq(questionsTable.id, a.questionId));
      const [selectedOption] = await db.select().from(optionsTable).where(eq(optionsTable.id, a.selectedOptionId));
      const allOptions = await db.select().from(optionsTable).where(eq(optionsTable.questionId, a.questionId));
      const correctOption = allOptions.find((o) => o.isCorrect);

      return {
        questionId: a.questionId,
        questionText: question?.questionText ?? "",
        selectedOptionId: a.selectedOptionId,
        selectedOptionText: selectedOption?.optionText ?? "",
        correctOptionId: correctOption?.id ?? a.selectedOptionId,
        correctOptionText: correctOption?.optionText ?? "",
        isCorrect: a.isCorrect,
      };
    })
  );

  res.json({
    id: attempt.id,
    chapterId: attempt.chapterId,
    chapterName: chapter?.name ?? "Unknown",
    studentName: attempt.studentName,
    score: attempt.score,
    total: attempt.total,
    percentage: parseFloat(attempt.percentage),
    createdAt: attempt.createdAt.toISOString(),
    answers: answerDetails,
  });
});

export default router;
