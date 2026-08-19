import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="mb-6 font-mono text-[11px] uppercase tracking-[0.3em] text-brass">
        Propostas comerciais inteligentes
      </div>
      <h1 className="max-w-2xl font-display text-5xl font-semibold leading-tight text-ink md:text-6xl">
        Cada orçamento,
        <br />
        um documento com peso.
      </h1>
      <p className="mt-6 max-w-md text-base text-slate">
        Monte propostas em minutos, envie um link rastreável e receba a resposta do cliente sem
        planilha, sem PDF perdido no WhatsApp.
      </p>
      <div className="mt-10 flex gap-4">
        <Link
          href="/login"
          className="focus-ring rounded-sm bg-ink px-6 py-3 text-sm font-semibold uppercase tracking-wider text-paper transition hover:bg-teal"
        >
          Entrar
        </Link>
        <Link
          href="/login?mode=register"
          className="focus-ring rounded-sm border border-ink px-6 py-3 text-sm font-semibold uppercase tracking-wider text-ink transition hover:border-brass hover:text-brass"
        >
          Criar conta
        </Link>
      </div>
    </main>
  );
}
