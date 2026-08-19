export type QuoteStatus = "DRAFT" | "SENT" | "VIEWED" | "ACCEPTED" | "REJECTED" | "EXPIRED";

export interface Client {
  id: string;
  name: string;
  email?: string | null;
  whatsapp?: string | null;
}

export interface CatalogItem {
  id: string;
  name: string;
  defaultPrice: number;
}

export interface QuoteItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Quote {
  id: string;
  publicHash: string;
  status: QuoteStatus;
  discountPercentage: number;
  totalAmount: number;
  expiresAt: string;
  createdAt: string;
  viewedAt?: string | null;
  client: Client;
  items: QuoteItem[];
}

export interface PublicQuote {
  id: string;
  publicHash: string;
  status: QuoteStatus;
  discountPercentage: number;
  totalAmount: number;
  expiresAt: string;
  createdAt: string;
  items: QuoteItem[];
  client: { name: string };
  company: { name: string; logoUrl: string | null; phone: string | null };
}
