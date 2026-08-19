import Link from "next/link";
import { QuoteBuilder } from "@/components/QuoteBuilder";

export default function NewQuotePage() {
  return (
    <main className="px-6 py-12">
      <div className="mx-auto mb-8 max-w-5xl">
        <Link href="/dashboard" className="focus-ring text-xs font-semibold uppercase tracking-wider text-slate hover:text-teal">
          ← Voltar ao painel
        </Link>
        <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.3em] text-brass">Novo documento</div>
        <h1 className="font-display text-3xl font-semibold">Construtor de proposta</h1>
      </div>
      <QuoteBuilder />
    </main>
  );
}
