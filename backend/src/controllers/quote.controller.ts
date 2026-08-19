import { Request, Response } from "express";
import { z } from "zod";
import * as quoteService from "../services/quote.service";
import { generateQuotePdf } from "../services/pdf.service";

const quoteItemSchema = z.object({
  name: z.string().min(1),
  quantity: z.number().int().positive(),
  unitPrice: z.number().nonnegative(),
});

const createQuoteSchema = z.object({
  clientId: z.string().uuid(),
  discountPercentage: z.number().min(0).max(100).default(0),
  expiresAt: z.coerce.date(),
  items: z.array(quoteItemSchema).min(1),
});

export async function createQuote(req: Request, res: Response) {
  const data = createQuoteSchema.parse(req.body);
  const quote = await quoteService.createQuote({
    userId: req.userId as string,
    clientId: data.clientId,
    discountPercentage: data.discountPercentage,
    expiresAt: data.expiresAt,
    items: data.items,
  });
  return res.status(201).json(quote);
}

export async function listQuotes(req: Request, res: Response) {
  const quotes = await quoteService.listQuotesForUser(req.userId as string);
  return res.json(quotes);
}

export async function getQuote(req: Request, res: Response) {
  const quote = await quoteService.getQuoteForOwner(req.userId as string, req.params.id);
  return res.json(quote);
}

export async function downloadQuotePdf(req: Request, res: Response) {
  const quote = await quoteService.getQuoteForOwner(req.userId as string, req.params.id);
  const pdfBuffer = await generateQuotePdf(quote);

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="proposta-${quote.publicHash}.pdf"`);
  return res.send(pdfBuffer);
}
