const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333/api";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("orcapro_token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: "Erro inesperado." }));
    throw new Error(body.error ?? "Erro inesperado.");
  }

  return response.json();
}

export const api = {
  login: (email: string, password: string) =>
    request<{ token: string; user: { id: string; companyName: string; email: string } }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (data: { companyName: string; email: string; password: string; phone?: string }) =>
    request<{ token: string; user: { id: string; companyName: string; email: string } }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  listClients: () => request<import("./types").Client[]>("/clients"),
  createClient: (data: { name: string; email?: string; whatsapp?: string }) =>
    request<import("./types").Client>("/clients", { method: "POST", body: JSON.stringify(data) }),
  listCatalogItems: () => request<import("./types").CatalogItem[]>("/catalog-items"),
  listQuotes: () => request<import("./types").Quote[]>("/quotes"),
  createQuote: (data: {
    clientId: string;
    discountPercentage: number;
    expiresAt: string;
    items: { name: string; quantity: number; unitPrice: number }[];
  }) => request<import("./types").Quote>("/quotes", { method: "POST", body: JSON.stringify(data) }),
  getPublicQuote: (hash: string) =>
    request<{ isExpired: boolean; quote: import("./types").PublicQuote }>(`/quotes/public/${hash}`),
  respondPublicQuote: (hash: string, action: "ACCEPTED" | "REJECTED") =>
    request<{ status: string }>(`/quotes/public/${hash}/respond`, {
      method: "POST",
      body: JSON.stringify({ action }),
    }),
};

export function saveToken(token: string) {
  window.localStorage.setItem("orcapro_token", token);
}

export function clearToken() {
  window.localStorage.removeItem("orcapro_token");
}

export { API_URL };
