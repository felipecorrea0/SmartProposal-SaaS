# OrçaPro — Sistema de Propostas Comerciais Inteligentes

SaaS completo para criar, enviar e acompanhar orçamentos (propostas comerciais) em formato
profissional. Cada proposta gera um **Link Web** exclusivo e rastreável, além de poder ser
baixada como **PDF**. O sistema calcula subtotal, desconto e total automaticamente, controla
a validade da proposta e atualiza o status quando o cliente final visualiza o link.

Projeto pensado para servir de "cartão de visitas" técnico: qualquer tipo de empresa (agência,
construtora, prestador de serviço, consultoria) pode usar para montar e enviar orçamentos.

---

## ✨ Funcionalidades

- **Quote Builder**: monte a proposta linha a linha, com cálculo de subtotal, desconto e total em tempo real.
- **Link Web público**: rota `/proposta/[hash]` sem necessidade de login para o cliente final.
- **Exportação em PDF**: geração via Puppeteer, com layout próprio (não é o HTML da tela "impresso").
- **Validade programada**: após a data de expiração, o cliente vê uma tela de "Proposta Expirada" com CTA de WhatsApp.
- **Tracking automático**: status muda de `SENT` → `VIEWED` na primeira abertura do link pelo cliente.
- **Aceitar / Recusar**: o cliente pode responder direto na página pública.
- **Dashboard com badges coloridas**: Aceito (verde), Visualizado (azul/teal), Enviado (dourado), Recusado/Expirado (vermelho).
- **Identidade visual própria**: paleta ink/paper/brass, tipografia serifada (Fraunces) + mono (IBM Plex Mono), selo lateral e marca d'água — sem "cara de template".

---

## 🧱 Stack Técnica

| Camada       | Tecnologia                                              |
|--------------|-----------------------------------------------------------|
| Backend      | Node.js + Express + TypeScript                          |
| Banco        | MySQL + Prisma ORM                                       |
| Geração PDF  | Puppeteer (HTML → PDF)                                  |
| Frontend     | Next.js 14 (App Router) + React + Tailwind CSS           |
| Autenticação | JWT (JSON Web Token) + bcrypt                            |

---

## 📁 Estrutura do projeto

```
orcapro/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Modelagem: User, Client, CatalogItem, Quote, QuoteItem
│   │   └── seed.ts            # Dados de exemplo (empresa, cliente, orçamento)
│   ├── src/
│   │   ├── controllers/       # Auth, Client, CatalogItem, Quote, PublicQuote
│   │   ├── services/          # Regras de negócio (quote.service, pdf.service)
│   │   ├── routes/            # Definição das rotas REST
│   │   ├── middleware/        # Autenticação JWT e tratamento de erros
│   │   ├── templates/         # Template HTML usado pelo Puppeteer
│   │   ├── utils/             # Cálculos, hash, JWT, asyncHandler
│   │   └── server.ts          # Entry point da API
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── app/
    │   ├── page.tsx                    # Landing page
    │   ├── login/page.tsx              # Login / cadastro
    │   ├── dashboard/page.tsx          # Lista de propostas com status
    │   ├── dashboard/quotes/new/page.tsx  # Quote Builder
    │   └── proposta/[hash]/page.tsx    # Página pública (Client View)
    ├── components/             # QuoteBuilder, StatusBadge
    ├── lib/                    # Cliente de API e tipos compartilhados
    ├── package.json
    └── .env.local.example
```

---

## ✅ Pré-requisitos

Antes de rodar o projeto, instale na sua máquina:

1. **Node.js 20+** — [nodejs.org](https://nodejs.org)
2. **MySQL 8+** rodando localmente, ou uma instância gratuita em nuvem (ex: [PlanetScale](https://planetscale.com), [Railway](https://railway.app), [Aiven](https://aiven.io))
3. **Git** (para versionar e subir ao GitHub)

> Se preferir não instalar MySQL localmente, a forma mais rápida é subir um container com
> `docker run --name orcapro-mysql -e MYSQL_ROOT_PASSWORD=senha -e MYSQL_DATABASE=orcapro -p 3306:3306 -d mysql:8`
> ou criar um banco grátis em algum dos serviços em nuvem acima.

---

## 🚀 Passo a passo para rodar localmente

### 1. Extraia o projeto e entre na pasta

```bash
cd orcapro
```

### 2. Configure e rode o Backend

```bash
cd backend
npm install
```

Copie o arquivo de variáveis de ambiente e edite com seus dados reais:

```bash
cp .env.example .env
```

Abra o `.env` e ajuste:

```
DATABASE_URL="mysql://usuario:senha@localhost:3306/orcapro"
JWT_SECRET="gere-uma-string-aleatoria-bem-longa-aqui"
JWT_EXPIRES_IN="7d"
PORT=3333
FRONTEND_PUBLIC_URL="http://localhost:3000"
```

> Se estiver usando o container Docker do passo anterior, o valor fica
> `mysql://root:senha@localhost:3306/orcapro`. Se o seu MySQL local já tiver o banco `orcapro`
> criado, não precisa passar `?schema=` como no Postgres — o nome do banco já é o schema.

Crie as tabelas no banco de dados (isso lê o `prisma/schema.prisma` e cria tudo automaticamente):

```bash
npx prisma migrate dev --name init
```

(Opcional, mas recomendado) Popule o banco com uma empresa, cliente e proposta de exemplo:

```bash
npm run prisma:seed
```

Isso cria o login de teste:
- **E-mail:** `demo@orcapro.com`
- **Senha:** `123456`

Suba a API:

```bash
npm run dev
```

A API vai rodar em `http://localhost:3333`. Teste em `http://localhost:3333/health` — deve
retornar `{"status":"ok"}`.

> ⚠️ Na primeira geração de PDF, o Puppeteer baixa um Chromium headless durante o `npm install`.
> Se isso falhar por proxy/firewall corporativo, veja a seção **Problemas comuns** abaixo.

### 3. Configure e rode o Frontend

Em um **novo terminal**:

```bash
cd frontend
npm install
cp .env.local.example .env.local
```

O `.env.local` já vem apontando para a API local (`http://localhost:3333/api`) — não precisa mudar nada se você seguiu o passo anterior.

Suba o frontend:

```bash
npm run dev
```

Acesse `http://localhost:3000` no navegador.

### 4. Use o sistema

1. Vá em **Entrar** e use o login de teste (`demo@orcapro.com` / `123456`), ou clique em
   **Criar conta** para cadastrar sua própria empresa.
2. No **Painel**, clique em **+ Nova proposta**.
3. Selecione o cliente (o seed já cria um cliente de exemplo), adicione itens, defina desconto
   e validade, e clique em **Gerar link e enviar proposta**.
4. No painel, clique em **Ver link ↗** para abrir a página pública que o cliente final veria.
5. Na página pública, teste **Aceitar proposta**, **Recusar** e **Baixar PDF**.
6. Volte ao painel: o status muda automaticamente para **Visualizado** assim que o link público
   é aberto pela primeira vez.

---

## 🌐 Publicando em produção (visão geral)

- **Backend**: pode ser hospedado em Render, Railway, Fly.io ou uma VM. Se usar Vercel para o
  backend, lembre-se que o `pdf.service.ts` já inicia o Puppeteer com `--no-sandbox`, exigido
  em ambientes serverless.
- **Banco de dados**: Neon, Supabase ou RDS. Basta trocar a `DATABASE_URL` e rodar
  `npx prisma migrate deploy` no ambiente de produção.
- **Frontend**: Vercel é a opção mais direta para Next.js. Configure a variável de ambiente
  `NEXT_PUBLIC_API_URL` apontando para a URL pública da sua API.

---

## 🛠️ Scripts úteis (backend)

| Comando                     | O que faz                                            |
|------------------------------|-------------------------------------------------------|
| `npm run dev`                | Sobe a API com hot-reload                             |
| `npm run build`              | Compila TypeScript para `dist/`                       |
| `npm start`                  | Roda a versão compilada (produção)                    |
| `npm run prisma:studio`      | Abre uma interface visual para ver/editar o banco     |
| `npm run prisma:migrate`     | Cria/aplica novas migrations após alterar o schema    |
| `npm run prisma:seed`        | Popula o banco com dados de exemplo                   |

---

## 🐛 Problemas comuns

**Erro ao instalar o Puppeteer (download do Chromium falha)**
Rode a instalação novamente com mais tempo de timeout, ou defina a variável
`PUPPETEER_SKIP_DOWNLOAD=true` e aponte para um Chromium já instalado no sistema via
`PUPPETEER_EXECUTABLE_PATH`.

**Erro de conexão com o banco (`Can't reach database server`)**
Confirme que o MySQL está rodando e que a `DATABASE_URL` no `.env` está correta
(usuário, senha, porta `3306` e nome do banco). Se estiver usando Docker, rode
`docker ps` para confirmar que o container `orcapro-mysql` está ativo.

**Erro `Access denied for user` ao rodar `prisma migrate dev`**
Confira se o usuário/senha do MySQL na `DATABASE_URL` batem com os que você configurou, e se
esse usuário tem permissão para criar tabelas no banco `orcapro`.

**Frontend não encontra a API (`Failed to fetch`)**
Confirme que o backend está rodando na porta `3333` e que o `.env.local` do frontend aponta
para `http://localhost:3333/api`.

---

## 📤 Subindo para o GitHub

```bash
cd orcapro
git init
git add .
git commit -m "OrçaPro: sistema de propostas comerciais com link web e PDF"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/orcapro.git
git push -u origin main
```

O `.gitignore` já está configurado para não subir `node_modules`, `.env`, `.next` e `dist`.

---

## 📄 Licença

Projeto de demonstração livre para uso e adaptação.
