import crypto from "crypto";

export interface QuoteItemInput {
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface QuoteTotals {
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  itemsWithSubtotal: (QuoteItemInput & { subtotal: number })[];
}

export function calculateQuoteTotals(items: QuoteItemInput[], discountPercentage: number): QuoteTotals {
  const itemsWithSubtotal = items.map((item) => ({
    ...item,
    subtotal: Number((item.quantity * item.unitPrice).toFixed(2)),
  }));

  const subtotal = Number(itemsWithSubtotal.reduce((acc, item) => acc + item.subtotal, 0).toFixed(2));
  const discountAmount = Number(((subtotal * discountPercentage) / 100).toFixed(2));
  const totalAmount = Number((subtotal - discountAmount).toFixed(2));

  return { subtotal, discountAmount, totalAmount, itemsWithSubtotal };
}

export function generatePublicHash(): string {
  return crypto.randomBytes(12).toString("hex");
}
