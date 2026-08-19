import { Router } from "express";
import * as quoteController from "../controllers/quote.controller";
import * as publicQuoteController from "../controllers/publicQuote.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

// Rotas públicas: acessadas diretamente pelo cliente final através do Link Web, sem autenticação.
router.get("/public/:hash", asyncHandler(publicQuoteController.getPublicQuote));
router.post("/public/:hash/respond", asyncHandler(publicQuoteController.respondToPublicQuote));
router.get("/public/:hash/download", asyncHandler(publicQuoteController.downloadPublicQuotePdf));

router.use(authMiddleware);
router.post("/", asyncHandler(quoteController.createQuote));
router.get("/", asyncHandler(quoteController.listQuotes));
router.get("/:id", asyncHandler(quoteController.getQuote));
router.get("/:id/download", asyncHandler(quoteController.downloadQuotePdf));

export default router;
