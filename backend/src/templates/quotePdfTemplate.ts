import { Prisma } from "@prisma/client";

type QuoteWithRelations = Prisma.QuoteGetPayload<{
  include: { client: true; items: true; user: true };
}>;

function formatCurrency(value: Prisma.Decimal | number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(value));
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", year: "numeric" }).format(date);
}

export function renderQuotePdfHtml(quote: QuoteWithRelations): string {
  const subtotal = quote.items.reduce((acc, item) => acc + Number(item.subtotal), 0);
  const discountAmount = (subtotal * Number(quote.discountPercentage)) / 100;

  const rows = quote.items
    .map(
      (item) => `
        <tr>
          <td class="cell-name">${item.name}</td>
          <td class="cell-num">${item.quantity}</td>
          <td class="cell-num">${formatCurrency(item.unitPrice)}</td>
          <td class="cell-num cell-strong">${formatCurrency(item.subtotal)}</td>
        </tr>`
    )
    .join("");

  return `
  <!DOCTYPE html>
  <html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <style>
      @page { margin: 0; }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: 'Helvetica Neue', Arial, sans-serif;
        color: #14181C;
        background: #F7F5F0;
      }
      .sheet { padding: 56px 64px; }
      .header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        border-bottom: 2px solid #14181C;
        padding-bottom: 24px;
        margin-bottom: 32px;
      }
      .company-name { font-size: 22px; font-weight: 700; letter-spacing: 0.02em; }
      .doc-label {
        font-size: 11px;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: #B8863B;
        font-weight: 700;
        margin-bottom: 6px;
      }
      .doc-hash { font-family: 'Courier New', monospace; font-size: 11px; color: #5B6570; }
      .meta-grid { display: flex; gap: 48px; margin-bottom: 32px; }
      .meta-block .label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.12em; color: #5B6570; margin-bottom: 4px; }
      .meta-block .value { font-size: 14px; font-weight: 600; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
      thead th {
        text-align: left;
        font-size: 10px;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: #5B6570;
        border-bottom: 1px solid #D8D3C7;
        padding: 8px 4px;
      }
      td { padding: 12px 4px; border-bottom: 1px solid #EAE6DB; font-size: 13px; }
      .cell-num { text-align: right; font-variant-numeric: tabular-nums; }
      .cell-strong { font-weight: 700; }
      .totals { display: flex; justify-content: flex-end; }
      .totals-box { width: 280px; }
      .totals-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 13px; }
      .totals-row.total { border-top: 2px solid #14181C; margin-top: 8px; padding-top: 12px; font-size: 18px; font-weight: 700; }
      .footer { margin-top: 48px; font-size: 11px; color: #5B6570; border-top: 1px solid #D8D3C7; padding-top: 16px; }
      .expires { color: #B23A34; font-weight: 700; }
    </style>
  </head>
  <body>
    <div class="sheet">
      <div class="header">
        <div>
          <div class="doc-label">Proposta Comercial</div>
          <div class="company-name">${quote.user.companyName}</div>
        </div>
        <div style="text-align:right">
          <div class="doc-hash">#${quote.publicHash.toUpperCase()}</div>
          <div class="doc-hash">Emitida em ${formatDate(quote.createdAt)}</div>
        </div>
      </div>

      <div class="meta-grid">
        <div class="meta-block">
          <div class="label">Cliente</div>
          <div class="value">${quote.client.name}</div>
        </div>
        <div class="meta-block">
          <div class="label">Validade da proposta</div>
          <div class="value expires">${formatDate(quote.expiresAt)}</div>
        </div>
        <div class="meta-block">
          <div class="label">Status</div>
          <div class="value">${quote.status}</div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th class="cell-num">Qtd.</th>
            <th class="cell-num">Valor unit.</th>
            <th class="cell-num">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>

      <div class="totals">
        <div class="totals-box">
          <div class="totals-row"><span>Subtotal</span><span>${formatCurrency(subtotal)}</span></div>
          <div class="totals-row"><span>Desconto (${Number(quote.discountPercentage)}%)</span><span>- ${formatCurrency(discountAmount)}</span></div>
          <div class="totals-row total"><span>Total</span><span>${formatCurrency(quote.totalAmount)}</span></div>
        </div>
      </div>

      <div class="footer">
        Proposta gerada por ${quote.user.companyName}. Válida até ${formatDate(quote.expiresAt)}, após esta data solicite uma nova proposta ao vendedor.
      </div>
    </div>
  </body>
  </html>`;
}
