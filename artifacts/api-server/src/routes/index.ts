import { Router, type IRouter } from "express";
import healthRouter from "./health";
import aiRouter from "./ai";
import charactersRouter from "./characters";
import comicsRouter from "./comics";

const router: IRouter = Router();

router.use(healthRouter);
router.use(aiRouter);
router.use(charactersRouter);
router.use(comicsRouter);

export default router;
