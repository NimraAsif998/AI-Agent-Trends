import { Router, type IRouter } from "express";
import healthRouter from "./health";
import statsRouter from "./stats";
import categoriesRouter from "./categories";
import agentsRouter from "./agents";
import compareRouter from "./compare";
import rankingsRouter from "./rankings";
import newsRouter from "./news";
import searchRouter from "./search";

const router: IRouter = Router();

router.use(healthRouter);
router.use(statsRouter);
router.use(categoriesRouter);
router.use(agentsRouter);
router.use(compareRouter);
router.use(rankingsRouter);
router.use(newsRouter);
router.use(searchRouter);

export default router;
