import { Request, Response } from "express";
import { z } from "zod";
import * as quoteService from "../services/quote.service";
import { generateQuotePdf } from "../services/pdf.service";

export async function getPublicQuote(req: Request, res: Response) {
  const { hash } = req.params;
  const { quote, isExpired } = await quoteService.getQuoteByPublicHash(hash);

  return res.json({
    isExpired,
    quote: {
      id: quote.id,
      publicHash: quote.publicHash,
      status: quote.status,
      discountPercentage: quote.discountPercentage,
      totalAmount: quote.totalAmount,
      expiresAt: quote.expiresAt,
      createdAt: quote.createdAt,
      items: quote.items,
      client: { name: quote.client.name },
      company: { name: quote.user.companyName, logoUrl: quote.user.logoUrl, phone: quote.user.phone },
    },
  });
}

const respondSchema = z.object({
  action: z.enum(["ACCEPTED", "REJECTED"]),
});

export async function respondToPublicQuote(req: Request, res: Response) {
  const { hash } = req.params;
  const { action } = respondSchema.parse(req.body);
  const quote = await quoteService.updateQuoteStatus(hash, action);
  return res.json({ status: quote.status });
}

export async function downloadPublicQuotePdf(req: Request, res: Response) {
  const { hash } = req.params;
  const { quote, isExpired } = await quoteService.getQuoteByPublicHash(hash);

  if (isExpired) {
    return res.status(410).json({ error: "Esta proposta está expirada." });
  }

  const pdfBuffer = await generateQuotePdf(quote);
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="proposta-${quote.publicHash}.pdf"`);
  return res.send(pdfBuffer);
}
