"use client";

import { useEffect, useState } from "react";
import { api, API_URL } from "@/lib/api";
import { PublicQuote } from "@/lib/types";

function currency(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", year: "numeric" }).format(
    new Date(value)
  );
}

function companyInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

export default function PublicProposalPage({ params }: { params: { hash: string } }) {
  const [data, setData] = useState<{ isExpired: boolean; quote: PublicQuote } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [responded, setResponded] = useState<"ACCEPTED" | "REJECTED" | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .getPublicQuote(params.hash)
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "Não foi possível carregar a proposta."));
  }, [params.hash]);

  async function respond(action: "ACCEPTED" | "REJECTED") {
    setSubmitting(true);
    try {
      await api.respondPublicQuote(params.hash, action);
      setResponded(action);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível registrar sua resposta.");
    } finally {
      setSubmitting(false);
    }
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6">
        <p className="text-alert">{error}</p>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6">
        <p className="font-mono text-sm text-slate">Carregando proposta…</p>
      </main>
    );
  }

  if (data.isExpired) {
    return <ExpiredScreen companyName={data.quote.company.name} companyPhone={data.quote.company.phone} />;
  }

  const { quote } = data;
  const subtotal = quote.items.reduce((acc, item) => acc + Number(item.subtotal), 0);
  const discountAmount = (subtotal * Number(quote.discountPercentage)) / 100;
  const status = responded ?? quote.status;
  const whatsappNumber = quote.company.phone?.replace(/\D/g, "");

  return (
    <main className="relative min-h-screen bg-paper bg-ledger">
      <WatermarkPattern />

      <div className="relative mx-auto max-w-3xl px-6 py-14">
        {/* Signature element: a rotated ledger stamp anchoring the document, like an official seal */}
        <div className="absolute -right-2 top-14 hidden md:block">
          <div className="stamp rounded-sm border-2 border-brass/70 px-2 py-4 font-mono text-[10px] font-semibold text-brass/80">
            PROPOSTA Nº {quote.publicHash.slice(0, 8).toUpperCase()}
          </div>
        </div>

        <header className="mb-10 flex items-start justify-between border-b-2 border-ink pb-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-ink font-display text-lg font-semibold">
              {companyInitials(quote.company.name)}
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-brass">
                Proposta Comercial
              </div>
              <div className="font-display text-xl font-semibold">{quote.company.name}</div>
            </div>
          </div>
          <StatusPill status={status} />
        </header>

        <section className="mb-10 grid grid-cols-2 gap-6 md:grid-cols-3">
          <Field label="Preparado para" value={quote.client.name} />
          <Field label="Emitido em" value={formatDate(quote.createdAt)} mono />
          <Field label="Válido até" value={formatDate(quote.expiresAt)} mono accent />
        </section>

        <section className="mb-8 overflow-hidden rounded-sm border border-line bg-white/70">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-line">
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate">
                  Item
                </th>
                <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate">
                  Qtd.
                </th>
                <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate">
                  Valor unit.
                </th>
                <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate">
                  Subtotal
                </th>
              </tr>
            </thead>
            <tbody>
              {quote.items.map((item) => (
                <tr key={item.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 text-sm">{item.name}</td>
                  <td className="px-4 py-3 text-right font-mono text-sm tabular">{item.quantity}</td>
                  <td className="px-4 py-3 text-right font-mono text-sm tabular">{currency(item.unitPrice)}</td>
                  <td className="px-4 py-3 text-right font-mono text-sm font-semibold tabular">
                    {currency(item.subtotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="mb-12 flex justify-end">
          <div className="w-full max-w-xs space-y-2">
            <div className="flex justify-between text-sm text-slate">
              <span>Subtotal</span>
              <span className="font-mono tabular">{currency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm text-slate">
              <span>Desconto ({Number(quote.discountPercentage)}%)</span>
              <span className="font-mono tabular">- {currency(discountAmount)}</span>
            </div>
            <div className="flex justify-between border-t-2 border-ink pt-3 font-display text-2xl font-semibold">
              <span>Total</span>
              <span className="font-mono tabular">{currency(quote.totalAmount)}</span>
            </div>
          </div>
        </section>

        {status === "ACCEPTED" ? (
          <ResponseConfirmed label="Proposta aceita" tone="success" />
        ) : status === "REJECTED" ? (
          <ResponseConfirmed label="Proposta recusada" tone="alert" />
        ) : (
          <div className="flex flex-col gap-3 border-t border-line pt-8 sm:flex-row">
            <button
              onClick={() => respond("ACCEPTED")}
              disabled={submitting}
              className="focus-ring flex-1 rounded-sm bg-ink py-4 text-sm font-semibold uppercase tracking-wider text-paper transition hover:bg-teal disabled:opacity-50"
            >
              Aceitar proposta
            </button>
            {whatsappNumber && (
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="focus-ring flex-1 rounded-sm border-2 border-ink py-4 text-center text-sm font-semibold uppercase tracking-wider text-ink transition hover:border-teal hover:text-teal"
              >
                Falar no WhatsApp
              </a>
            )}
            <button
              onClick={() => respond("REJECTED")}
              disabled={submitting}
              className="focus-ring text-xs uppercase tracking-wider text-slate underline-offset-4 hover:text-alert hover:underline"
            >
              Recusar
            </button>
          </div>
        )}

        <a
          href={`${API_URL}/quotes/public/${quote.publicHash}/download`}
          className="focus-ring mt-8 inline-block text-xs font-semibold uppercase tracking-wider text-slate hover:text-brass"
        >
          Baixar PDF ↓
        </a>
      </div>
    </main>
  );
}

function Field({ label, value, mono, accent }: { label: string; value: string; mono?: boolean; accent?: boolean }) {
  return (
    <div>
      <div className="mb-1 text-[10px] uppercase tracking-[0.15em] text-slate">{label}</div>
      <div className={`text-sm font-semibold ${mono ? "font-mono tabular" : ""} ${accent ? "text-alert" : ""}`}>
        {value}
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    SENT: "border-brass/40 text-brass",
    VIEWED: "border-teal/40 text-teal",
    ACCEPTED: "border-success/40 text-success",
    REJECTED: "border-alert/40 text-alert",
  };
  const labels: Record<string, string> = {
    SENT: "Enviado",
    VIEWED: "Visualizado",
    ACCEPTED: "Aceito",
    REJECTED: "Recusado",
  };
  return (
    <span className={`rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${map[status] ?? "border-line text-slate"}`}>
      {labels[status] ?? status}
    </span>
  );
}

function ResponseConfirmed({ label, tone }: { label: string; tone: "success" | "alert" }) {
  return (
    <div
      className={`border-t border-line pt-8 text-center font-display text-lg font-semibold ${
        tone === "success" ? "text-success" : "text-alert"
      }`}
    >
      {label} — obrigado pelo retorno.
    </div>
  );
}

function ExpiredScreen({ companyName, companyPhone }: { companyName: string; companyPhone: string | null }) {
  const whatsappNumber = companyPhone?.replace(/\D/g, "");
  return (
    <main className="flex min-h-screen items-center justify-center bg-ink px-6 text-paper">
      <div className="max-w-md text-center">
        <div className="mb-4 font-mono text-[11px] uppercase tracking-[0.3em] text-brass-light">
          {companyName}
        </div>
        <h1 className="font-display text-3xl font-semibold">Esta proposta expirou</h1>
        <p className="mt-4 text-sm text-paper/70">
          O prazo de validade deste orçamento já passou. Fale com o vendedor para receber uma proposta
          atualizada.
        </p>
        {whatsappNumber && (
          <a
            href={`https://wa.me/${whatsappNumber}`}
            target="_blank"
            rel="noreferrer"
            className="focus-ring mt-8 inline-block rounded-sm border-2 border-brass-light px-6 py-3 text-sm font-semibold uppercase tracking-wider text-brass-light transition hover:bg-brass-light hover:text-ink"
          >
            Falar no WhatsApp
          </a>
        )}
      </div>
    </main>
  );
}

function WatermarkPattern() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.035]"
      aria-hidden="true"
    >
      <defs>
        <pattern id="guilloche" width="64" height="64" patternUnits="userSpaceOnUse">
          <circle cx="32" cy="32" r="26" fill="none" stroke="#14181C" strokeWidth="1" />
          <circle cx="32" cy="32" r="14" fill="none" stroke="#14181C" strokeWidth="1" />
          <circle cx="0" cy="0" r="26" fill="none" stroke="#14181C" strokeWidth="1" />
          <circle cx="64" cy="64" r="26" fill="none" stroke="#14181C" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#guilloche)" />
    </svg>
  );
}
