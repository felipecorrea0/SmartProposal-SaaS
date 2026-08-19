# SmartProposal SaaS (OrçaPro)

**Sistema de Propostas Comerciais Inteligentes e Gerador B2B**

SaaS completo para arquitetar, enviar e acompanhar propostas comerciais de alto padrão. Projetado para substituir orçamentos amadores via texto, o sistema gera um **Link Web** rastreável exclusivo para o cliente final e permite a exportação em **PDF**.

---

## ✨ Funcionalidades

*   **Quote Builder Dinâmico:** Montagem de proposta linha a linha com cálculo instantâneo de subtotais, descontos aplicados e valor final.
*   **Entregável Omnichannel:** Geração de Link Web público responsivo (`/proposta/[hash]`) e exportação direta para arquivo PDF compilado pelo servidor.
*   **Rastreamento de Abertura:** O status do orçamento no painel muda automaticamente de `Enviado` para `Visualizado` no instante em que o cliente abre o link.
*   **Gatilho de Escassez:** Controle de validade rigoroso. Links expirados bloqueiam a proposta e exibem uma chamada para ação (WhatsApp).
*   **Dashboard Executivo:** Visualização de propostas baseada em tags visuais de status (Aceito, Visualizado, Enviado, Recusado, Expirado).

---

## 🛡️ Segurança & Arquitetura

*   **Geração Segura de Documentos:** Utilização do Puppeteer rodando de forma isolada (`--no-sandbox`) para a compilação segura de templates HTML em arquivos binários PDF.
*   **Rotas Hash:** Acesso ao orçamento público é protegido por strings criptográficas exclusivas, garantindo que clientes não acessem propostas de terceiros iterando IDs.
*   **Proteção de Validade:** Validação server-side que impede a leitura de dados de propostas que ultrapassaram a data limite imposta pela empresa.

---

## 🧱 Stack Tecnológica

| Camada       | Tecnologia                                                |
|--------------|-----------------------------------------------------------|
| **Back-end** | Node.js + Express + TypeScript                            |
| **Banco**    | MySQL + Prisma ORM                                        |
| **Motor PDF**| Puppeteer (Conversão HTML → PDF no lado do servidor)      |
| **Front-end**| Next.js 14 (App Router) + React + Tailwind CSS            |

---

## 📁 Estrutura do Projeto

```text
smartproposal/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma        # Modelagem: User, Client, CatalogItem, Quote, QuoteItem
│   │   └── seed.ts              # Empresa e proposta de demonstração
│   └── src/
│       ├── templates/           # Templates HTML puros utilizados pelo motor Puppeteer
│       └── services/            # Serviços de cálculo e compilação de PDF
└── frontend/
    └── app/                     # Builder de Orçamentos, Dashboard e View do Cliente
```

---

## 🚀 Como Rodar Localmente

**Pré-requisitos:** Node.js 20+ e MySQL 8+.

### 1. Configurando o Back-end
```bash
cd backend
npm install
cp .env.example .env
```
Preencha o `.env` (`DATABASE_URL`, `JWT_SECRET`, e defina `FRONTEND_PUBLIC_URL="http://localhost:3000"`). Em seguida:
```bash
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

> **Aviso Técnico:** Na primeira inicialização, o Puppeteer fará o download do Chromium local. Caso você esteja em uma rede corporativa bloqueada, ajuste a variável `PUPPETEER_SKIP_DOWNLOAD`.

### 2. Configurando o Front-end
Em um novo terminal:
```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```
Acesse `http://localhost:3000`. Utilize a conta de demonstração (Email: `demo@orcapro.com` / Senha: `123456`) criada pelo seed.

---

## 📄 Licença
Projeto de demonstração (Prova de Conceito). Código aberto, disponível para análise corporativa e adaptação técnica.

---

https://github.com/user-attachments/assets/68dcc925-d5b0-4098-84f5-e6f413b12a07




