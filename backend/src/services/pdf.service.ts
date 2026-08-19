import puppeteer from "puppeteer";
import { Prisma } from "@prisma/client";
import { renderQuotePdfHtml } from "../templates/quotePdfTemplate";

type QuoteWithRelations = Prisma.QuoteGetPayload<{
  include: { client: true; items: true; user: true };
}>;

export async function generateQuotePdf(quote: QuoteWithRelations): Promise<Buffer> {
  const html = renderQuotePdfHtml(quote);

  // A Vercel e outros ambientes serverless exigem execução sem sandbox para o Chromium headless.
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });
    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "0", bottom: "0", left: "0", right: "0" },
    });
    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}
