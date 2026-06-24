import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import productsRouter from "./products";
import categoriesRouter from "./categories";
import wishlistRouter from "./wishlist";
import cartRouter from "./cart";
import summaryRouter from "./summary";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(productsRouter);
router.use(categoriesRouter);
router.use(wishlistRouter);
router.use(cartRouter);
router.use(summaryRouter);

export default router;
