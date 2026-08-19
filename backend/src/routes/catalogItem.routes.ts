import { Router } from "express";
import * as catalogItemController from "../controllers/catalogItem.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.use(authMiddleware);
router.get("/", asyncHandler(catalogItemController.listCatalogItems));
router.post("/", asyncHandler(catalogItemController.createCatalogItem));

export default router;
