import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, chaptersTable, questionsTable, optionsTable } from "@workspace/db";
import { GetQuizParams } from "@workspace/api-zod";

const router: IRouter = Router();

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

router.get("/chapters/:id/quiz", async (req, res): Promise<void> => {
  const params = GetQuizParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [chapter] = await db.select().from(chaptersTable).where(eq(chaptersTable.id, params.data.id));
  if (!chapter) {
    res.status(404).json({ error: "Chapter not found" });
    return;
  }

  const questions = await db.select().from(questionsTable).where(eq(questionsTable.chapterId, chapter.id));

  const questionsWithOptions = await Promise.all(
    questions.map(async (q) => {
      const options = await db.select().from(optionsTable).where(eq(optionsTable.questionId, q.id));
      return {
        id: q.id,
        questionText: q.questionText,
        options: shuffle(
          options.map((o) => ({
            id: o.id,
            optionText: o.optionText,
          }))
        ),
      };
    })
  );

  res.json({
    chapterId: chapter.id,
    chapterName: chapter.name,
    questions: shuffle(questionsWithOptions),
  });
});

export default router;
