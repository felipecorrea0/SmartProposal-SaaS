"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, clearToken } from "@/lib/api";
import { Quote } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";

function currency(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).format(
    new Date(value)
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listQuotes()
      .then(setQuotes)
      .catch((e) => setError(e instanceof Error ? e.message : "Erro ao carregar propostas."))
      .finally(() => setLoading(false));
  }, []);

  function handleLogout() {
    clearToken();
    router.push("/login");
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-10 flex items-center justify-between">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-brass">Painel</div>
          <h1 className="font-display text-3xl font-semibold">Propostas</h1>
        </div>
        <div className="flex gap-3">
          <Link
            href="/dashboard/quotes/new"
            className="focus-ring rounded-sm bg-ink px-5 py-2.5 text-sm font-semibold uppercase tracking-wider text-paper transition hover:bg-teal"
          >
            + Nova proposta
          </Link>
          <button
            onClick={handleLogout}
            className="focus-ring rounded-sm border border-line px-5 py-2.5 text-sm text-slate hover:border-alert hover:text-alert"
          >
            Sair
          </button>
        </div>
      </div>

      {loading && <p className="text-sm text-slate">Carregando…</p>}
      {error && <p className="text-sm text-alert">{error}</p>}

      {!loading && quotes.length === 0 && (
        <div className="rounded-sm border border-dashed border-line py-16 text-center">
          <p className="text-slate">Nenhuma proposta ainda. Crie a primeira e envie o link ao cliente.</p>
        </div>
      )}

      <div className="divide-y divide-line rounded-sm border border-line bg-white/60">
        {quotes.map((quote) => (
          <div key={quote.id} className="flex items-center justify-between gap-4 px-5 py-4">
            <div className="min-w-0">
              <div className="truncate font-medium">{quote.client.name}</div>
              <div className="font-mono text-xs text-slate">
                #{quote.publicHash.slice(0, 10)} · válida até {formatDate(quote.expiresAt)}
              </div>
            </div>
            <div className="font-mono text-sm font-semibold tabular">{currency(quote.totalAmount)}</div>
            <StatusBadge status={quote.status} />
            <Link
              href={`/proposta/${quote.publicHash}`}
              target="_blank"
              className="focus-ring shrink-0 text-xs font-semibold uppercase tracking-wider text-teal hover:underline"
            >
              Ver link ↗
            </Link>
          </div>
        ))}
      </div>
    </main>
  );
}
