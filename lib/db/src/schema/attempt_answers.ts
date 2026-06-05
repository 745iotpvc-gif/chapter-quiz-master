import { pgTable, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { attemptsTable } from "./attempts";
import { questionsTable } from "./questions";
import { optionsTable } from "./options";

export const attemptAnswersTable = pgTable("attempt_answers", {
  id: serial("id").primaryKey(),
  attemptId: integer("attempt_id").notNull().references(() => attemptsTable.id, { onDelete: "cascade" }),
  questionId: integer("question_id").notNull().references(() => questionsTable.id, { onDelete: "cascade" }),
  selectedOptionId: integer("selected_option_id").notNull().references(() => optionsTable.id, { onDelete: "cascade" }),
  isCorrect: boolean("is_correct").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAttemptAnswerSchema = createInsertSchema(attemptAnswersTable).omit({ id: true, createdAt: true });
export type InsertAttemptAnswer = z.infer<typeof insertAttemptAnswerSchema>;
export type AttemptAnswer = typeof attemptAnswersTable.$inferSelect;
