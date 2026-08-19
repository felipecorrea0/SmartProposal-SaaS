import { QuoteStatus } from "@/lib/types";

const STATUS_CONFIG: Record<QuoteStatus, { label: string; className: string }> = {
  DRAFT: { label: "Rascunho", className: "bg-slate/10 text-slate border-slate/30" },
  SENT: { label: "Enviado", className: "bg-brass/10 text-brass border-brass/40" },
  VIEWED: { label: "Visualizado", className: "bg-teal/10 text-teal border-teal/40" },
  ACCEPTED: { label: "Aceito", className: "bg-success/10 text-success border-success/40" },
  REJECTED: { label: "Recusado", className: "bg-alert/10 text-alert border-alert/40" },
  EXPIRED: { label: "Expirado", className: "bg-alert/10 text-alert border-alert/40" },
};

export function StatusBadge({ status }: { status: QuoteStatus }) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${config.className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {config.label}
    </span>
  );
}
