import { Router } from "express";
import * as clientController from "../controllers/client.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.use(authMiddleware);
router.get("/", asyncHandler(clientController.listClients));
router.post("/", asyncHandler(clientController.createClient));

export default router;
