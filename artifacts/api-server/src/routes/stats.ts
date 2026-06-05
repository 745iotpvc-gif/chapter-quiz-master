import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, chaptersTable, questionsTable, attemptsTable } from "@workspace/db";
import { GetChapterStatsParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stats/overview", async (_req, res): Promise<void> => {
  const [{ totalChapters }] = await db
    .select({ totalChapters: sql<number>`count(*)::int` })
    .from(chaptersTable);

  const [{ totalQuestions }] = await db
    .select({ totalQuestions: sql<number>`count(*)::int` })
    .from(questionsTable);

  const [{ totalAttempts, avgScore }] = await db
    .select({
      totalAttempts: sql<number>`count(*)::int`,
      avgScore: sql<number>`coalesce(avg(percentage)::numeric(5,2), 0)`,
    })
    .from(attemptsTable);

  res.json({
    totalChapters: totalChapters ?? 0,
    totalQuestions: totalQuestions ?? 0,
    totalAttempts: totalAttempts ?? 0,
    averageScore: parseFloat(String(avgScore ?? 0)),
  });
});

router.get("/chapters/:id/stats", async (req, res): Promise<void> => {
  const params = GetChapterStatsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [chapter] = await db.select().from(chaptersTable).where(eq(chaptersTable.id, params.data.id));
  if (!chapter) {
    res.status(404).json({ error: "Chapter not found" });
    return;
  }

  const [stats] = await db
    .select({
      totalAttempts: sql<number>`count(*)::int`,
      avgScore: sql<number>`coalesce(avg(score)::numeric(5,2), 0)`,
      avgPercentage: sql<number>`coalesce(avg(percentage)::numeric(5,2), 0)`,
      highestScore: sql<number>`coalesce(max(percentage)::numeric(5,2), 0)`,
      lowestScore: sql<number>`coalesce(min(percentage)::numeric(5,2), 0)`,
    })
    .from(attemptsTable)
    .where(eq(attemptsTable.chapterId, params.data.id));

  res.json({
    chapterId: chapter.id,
    chapterName: chapter.name,
    totalAttempts: stats?.totalAttempts ?? 0,
    averageScore: parseFloat(String(stats?.avgScore ?? 0)),
    averagePercentage: parseFloat(String(stats?.avgPercentage ?? 0)),
    highestScore: parseFloat(String(stats?.highestScore ?? 0)),
    lowestScore: parseFloat(String(stats?.lowestScore ?? 0)),
  });
});

export default router;
