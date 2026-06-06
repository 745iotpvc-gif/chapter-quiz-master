import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import teachersRouter from "./teachers";
import chaptersRouter from "./chapters";
import questionsRouter from "./questions";
import quizRouter from "./quiz";
import attemptsRouter from "./attempts";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(teachersRouter);
router.use(chaptersRouter);
router.use(questionsRouter);
router.use(quizRouter);
router.use(attemptsRouter);
router.use(statsRouter);

export default router;
