"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { CatalogItem, Client } from "@/lib/types";

interface DraftLine {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

function currency(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value || 0);
}

function defaultExpiry(): string {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  return date.toISOString().slice(0, 10);
}

export function QuoteBuilder() {
  const router = useRouter();
  const [clients, setClients] = useState<Client[]>([]);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [clientId, setClientId] = useState("");
  const [discountPercentage, setDiscountPercentage] = useState(0);
  const [expiresAt, setExpiresAt] = useState(defaultExpiry());
  const [lines, setLines] = useState<DraftLine[]>([
    { id: crypto.randomUUID(), name: "", quantity: 1, unitPrice: 0 },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.listClients().then(setClients).catch(() => setClients([]));
    api.listCatalogItems().then(setCatalog).catch(() => setCatalog([]));
  }, []);

  const subtotal = useMemo(
    () => lines.reduce((acc, line) => acc + line.quantity * line.unitPrice, 0),
    [lines]
  );
  const discountAmount = useMemo(() => (subtotal * discountPercentage) / 100, [subtotal, discountPercentage]);
  const total = subtotal - discountAmount;

  function addLine() {
    setLines((prev) => [...prev, { id: crypto.randomUUID(), name: "", quantity: 1, unitPrice: 0 }]);
  }

  function removeLine(id: string) {
    setLines((prev) => (prev.length > 1 ? prev.filter((line) => line.id !== id) : prev));
  }

  function updateLine(id: string, patch: Partial<DraftLine>) {
    setLines((prev) => prev.map((line) => (line.id === id ? { ...line, ...patch } : line)));
  }

  function applyCatalogItem(lineId: string, catalogItemId: string) {
    const item = catalog.find((c) => c.id === catalogItemId);
    if (!item) return;
    updateLine(lineId, { name: item.name, unitPrice: item.defaultPrice });
  }

  async function handleSubmit() {
    setError(null);

    if (!clientId) {
      setError("Selecione um cliente para esta proposta.");
      return;
    }
    if (lines.some((line) => !line.name.trim())) {
      setError("Preencha o nome de todos os itens antes de enviar.");
      return;
    }

    setIsSubmitting(true);
    try {
      const quote = await api.createQuote({
        clientId,
        discountPercentage,
        expiresAt: new Date(expiresAt).toISOString(),
        items: lines.map(({ name, quantity, unitPrice }) => ({ name, quantity, unitPrice })),
      });
      router.push(`/dashboard?created=${quote.publicHash}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível criar a proposta.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-sm border border-line bg-white/60 p-5">
          <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-slate">
            Cliente
          </label>
          <select
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            className="focus-ring w-full border-b border-ink bg-transparent py-2 font-body text-sm"
          >
            <option value="">Selecione…</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-sm border border-line bg-white/60 p-5">
          <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-slate">
            Validade da proposta
          </label>
          <input
            type="date"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
            className="focus-ring w-full border-b border-ink bg-transparent py-2 font-mono text-sm tabular"
          />
        </div>

        <div className="rounded-sm border border-line bg-white/60 p-5">
          <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-slate">
            Desconto (%)
          </label>
          <input
            type="number"
            min={0}
            max={100}
            value={discountPercentage}
            onChange={(e) => setDiscountPercentage(Number(e.target.value))}
            className="focus-ring w-full border-b border-ink bg-transparent py-2 font-mono text-sm tabular"
          />
        </div>
      </div>

      <div className="mt-8 overflow-hidden rounded-sm border border-line">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-line bg-ink text-paper">
              <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider">Item</th>
              <th className="w-32 px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider">
                Qtd.
              </th>
              <th className="w-40 px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider">
                Valor unit.
              </th>
              <th className="w-40 px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider">
                Subtotal
              </th>
              <th className="w-10 px-2 py-3" />
            </tr>
          </thead>
          <tbody>
            {lines.map((line, index) => (
              <tr key={line.id} className={index % 2 === 0 ? "bg-white/60" : "bg-paper"}>
                <td className="px-4 py-2">
                  <input
                    list="catalog-suggestions"
                    value={line.name}
                    onChange={(e) => {
                      const catalogItem = catalog.find((c) => c.name === e.target.value);
                      if (catalogItem) {
                        applyCatalogItem(line.id, catalogItem.id);
                      } else {
                        updateLine(line.id, { name: e.target.value });
                      }
                    }}
                    placeholder="Descreva o serviço ou produto"
                    className="focus-ring w-full bg-transparent py-1.5 text-sm"
                  />
                </td>
                <td className="px-4 py-2">
                  <input
                    type="number"
                    min={1}
                    value={line.quantity}
                    onChange={(e) => updateLine(line.id, { quantity: Number(e.target.value) })}
                    className="focus-ring w-full bg-transparent py-1.5 text-right font-mono text-sm tabular"
                  />
                </td>
                <td className="px-4 py-2">
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={line.unitPrice}
                    onChange={(e) => updateLine(line.id, { unitPrice: Number(e.target.value) })}
                    className="focus-ring w-full bg-transparent py-1.5 text-right font-mono text-sm tabular"
                  />
                </td>
                <td className="px-4 py-2 text-right font-mono text-sm font-semibold tabular">
                  {currency(line.quantity * line.unitPrice)}
                </td>
                <td className="px-2 py-2 text-center">
                  <button
                    type="button"
                    onClick={() => removeLine(line.id)}
                    aria-label="Remover linha"
                    className="focus-ring text-slate hover:text-alert"
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <datalist id="catalog-suggestions">
          {catalog.map((item) => (
            <option key={item.id} value={item.name} />
          ))}
        </datalist>

        <button
          type="button"
          onClick={addLine}
          className="focus-ring w-full border-t border-line bg-white/60 py-3 text-sm font-medium text-teal hover:bg-teal/5"
        >
          + Adicionar linha
        </button>
      </div>

      <div className="mt-6 flex justify-end">
        <div className="w-full max-w-xs space-y-2 rounded-sm border border-line bg-white/60 p-5">
          <div className="flex justify-between text-sm text-slate">
            <span>Subtotal</span>
            <span className="font-mono tabular">{currency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm text-slate">
            <span>Desconto ({discountPercentage}%)</span>
            <span className="font-mono tabular">- {currency(discountAmount)}</span>
          </div>
          <div className="flex justify-between border-t border-ink pt-2 font-display text-xl font-semibold">
            <span>Total</span>
            <span className="font-mono tabular">{currency(total)}</span>
          </div>
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-sm border border-alert/40 bg-alert/5 px-4 py-3 text-sm text-alert">{error}</p>
      )}

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="focus-ring rounded-sm bg-ink px-6 py-3 text-sm font-semibold uppercase tracking-wider text-paper transition hover:bg-teal disabled:opacity-50"
        >
          {isSubmitting ? "Gerando proposta…" : "Gerar link e enviar proposta"}
        </button>
      </div>
    </div>
  );
}
