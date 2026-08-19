import { Router } from "express";
import authRoutes from "./auth.routes";
import clientRoutes from "./client.routes";
import catalogItemRoutes from "./catalogItem.routes";
import quoteRoutes from "./quote.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/clients", clientRoutes);
router.use("/catalog-items", catalogItemRoutes);
router.use("/quotes", quoteRoutes);

export default router;
