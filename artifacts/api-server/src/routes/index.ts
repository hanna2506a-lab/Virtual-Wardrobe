import { Router, type IRouter } from "express";
import healthRouter from "./health";
import categoriesRouter from "./categories";
import itemsRouter from "./items";
import tryonRouter from "./tryon";
import wishlistRouter from "./wishlist";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(categoriesRouter);
router.use(itemsRouter);
router.use(tryonRouter);
router.use(wishlistRouter);
router.use(statsRouter);

export default router;
