import { prisma } from "../lib/prisma";
import { calculateQuoteTotals, generatePublicHash, QuoteItemInput } from "../utils/calculations";
import { AppError } from "../middleware/error.middleware";

export interface CreateQuoteInput {
  userId: string;
  clientId: string;
  discountPercentage: number;
  expiresAt: Date;
  items: QuoteItemInput[];
}

export async function createQuote(input: CreateQuoteInput) {
  if (input.items.length === 0) {
    throw new AppError("O orçamento precisa de ao menos um item.");
  }

  const { totalAmount, itemsWithSubtotal } = calculateQuoteTotals(input.items, input.discountPercentage);

  return prisma.quote.create({
    data: {
      publicHash: generatePublicHash(),
      status: "SENT",
      discountPercentage: input.discountPercentage,
      totalAmount,
      expiresAt: input.expiresAt,
      userId: input.userId,
      clientId: input.clientId,
      items: {
        create: itemsWithSubtotal.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.subtotal,
        })),
      },
    },
    include: { items: true, client: true },
  });
}

export async function listQuotesForUser(userId: string) {
  return prisma.quote.findMany({
    where: { userId },
    include: { client: true, items: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getQuoteForOwner(userId: string, quoteId: string) {
  const quote = await prisma.quote.findFirst({
    where: { id: quoteId, userId },
    include: { client: true, items: true, user: true },
  });

  if (!quote) {
    throw new AppError("Orçamento não encontrado.", 404);
  }

  return quote;
}

// Rota pública: verifica a validade e registra a primeira visualização do cliente final.
export async function getQuoteByPublicHash(hash: string) {
  const quote = await prisma.quote.findUnique({
    where: { publicHash: hash },
    include: { client: true, items: true, user: true },
  });

  if (!quote) {
    throw new AppError("Proposta não encontrada.", 404);
  }

  const isExpired = quote.expiresAt.getTime() < Date.now();

  if (isExpired) {
    return { quote, isExpired: true };
  }

  if (quote.status === "SENT") {
    const updated = await prisma.quote.update({
      where: { id: quote.id },
      data: { status: "VIEWED", viewedAt: new Date() },
      include: { client: true, items: true, user: true },
    });
    return { quote: updated, isExpired: false };
  }

  return { quote, isExpired: false };
}

export async function updateQuoteStatus(hash: string, status: "ACCEPTED" | "REJECTED") {
  const quote = await prisma.quote.findUnique({ where: { publicHash: hash } });

  if (!quote) {
    throw new AppError("Proposta não encontrada.", 404);
  }

  if (quote.expiresAt.getTime() < Date.now()) {
    throw new AppError("Esta proposta está expirada e não pode mais ser respondida.", 410);
  }

  return prisma.quote.update({
    where: { publicHash: hash },
    data: { status },
    include: { client: true, items: true, user: true },
  });
}
