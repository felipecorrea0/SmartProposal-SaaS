"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api, saveToken } from "@/lib/api";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<"login" | "register">(
    searchParams.get("mode") === "register" ? "register" : "login"
  );
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("demo@orcapro.com");
  const [password, setPassword] = useState("123456");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result =
        mode === "login" ? await api.login(email, password) : await api.register({ companyName, email, password });
      saveToken(result.token);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível entrar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-sm border border-line bg-white/60 p-8">
        <div className="mb-1 font-mono text-[11px] uppercase tracking-[0.3em] text-brass">OrçaPro</div>
        <h1 className="mb-6 font-display text-2xl font-semibold">
          {mode === "login" ? "Acessar painel" : "Criar conta"}
        </h1>

        {mode === "register" && (
          <label className="mb-4 block text-sm">
            <span className="mb-1 block text-[11px] uppercase tracking-wider text-slate">Empresa</span>
            <input
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="focus-ring w-full border-b border-ink bg-transparent py-2"
            />
          </label>
        )}

        <label className="mb-4 block text-sm">
          <span className="mb-1 block text-[11px] uppercase tracking-wider text-slate">E-mail</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="focus-ring w-full border-b border-ink bg-transparent py-2"
          />
        </label>

        <label className="mb-6 block text-sm">
          <span className="mb-1 block text-[11px] uppercase tracking-wider text-slate">Senha</span>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="focus-ring w-full border-b border-ink bg-transparent py-2"
          />
        </label>

        {error && <p className="mb-4 text-sm text-alert">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="focus-ring w-full rounded-sm bg-ink py-3 text-sm font-semibold uppercase tracking-wider text-paper transition hover:bg-teal disabled:opacity-50"
        >
          {loading ? "Enviando…" : mode === "login" ? "Entrar" : "Criar conta"}
        </button>

        <button
          type="button"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
          className="focus-ring mt-4 w-full text-center text-xs text-slate underline-offset-2 hover:underline"
        >
          {mode === "login" ? "Ainda não tem conta? Cadastre-se" : "Já tem conta? Entrar"}
        </button>
      </form>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
