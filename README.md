# SAR Felinos

Sistema de gestão e adoção/apadrinhamento de gatos. Aplicação full-stack com
Nuxt 4, PostgreSQL, Drizzle ORM, Tailwind CSS e autenticação por sessão.

A especificação completa do projeto está em [`documentacao.md`](./documentacao.md).

## Stack

- **Nuxt 4** (frontend + server-side)
- **PostgreSQL** (container `postgres-server`)
- **Drizzle ORM** + `drizzle-kit`
- **Tailwind CSS v4**
- **nuxt-auth-utils** (sessões em cookie selado) + **argon2**
- **Zod** para validação

## Pré-requisitos

- **Docker** (recomendado) **ou** Node.js 20+ e pnpm para rodar localmente
- PostgreSQL (o Docker Compose já sobe um container `postgres-server`)

## Docker (recomendado)

Sobe banco, aplica as migrations e inicia a aplicação automaticamente:

```bash
cp .env.example .env          # ajuste NUXT_APP_SECRET
docker compose up -d --build
```

Acesse `http://localhost:3000`.

- O serviço `postgres-server` cria o database/usuário definidos em `POSTGRES_*`
  (padrão: `sar_felinos` / `sar_felinos_user`).
- O serviço `migrator` aplica as migrations e executa o seed do administrador
  inicial antes do app iniciar.
- Os dados do banco ficam no volume `pgdata`.
- As fotos enviadas ficam no volume `uploads` (montado em `/data/uploads`).
- Para derrubar tudo (mantendo os dados): `docker compose down`.
- Para derrubar e apagar os dados e as fotos: `docker compose down -v`.

Variáveis opcionais no `.env` para o Compose:

| Variável            | Padrão              |
| ------------------- | ------------------- |
| `APP_PORT`          | `3000`              |
| `POSTGRES_USER`     | `sar_felinos_user`  |
| `POSTGRES_PASSWORD` | `sar_felinos_pass`  |
| `POSTGRES_DB`       | `sar_felinos`       |
| `ADMIN_EMAIL`       | `admin@sarfelinos.local` |
| `ADMIN_PASSWORD`    | (vazio — seed é pulado)  |

> O Compose expõe o banco apenas na rede interna. O `DATABASE_URL` usado pelos
> containers é montado automaticamente.

## Setup local (sem Docker)

1. Instale as dependências:

   ```bash
   pnpm install
   ```

2. Configure as variáveis de ambiente (copie de `.env.example`):

   ```bash
   cp .env.example .env
   ```

   - `DATABASE_URL`: string de conexão do PostgreSQL.
   - `NUXT_APP_SECRET`: chave base64 (ex.: openssl rand -base64 32) usada para selar a sessão.
   - `UPLOAD_DIR` (opcional): diretório das fotos enviadas. Padrão: `.data/uploads`.

3. Banco de dados no container `postgres-server`:

   ```bash
   docker start postgres-server
   docker exec -it postgres-server psql -U postgres -c \
     "CREATE ROLE sar_felinos_user LOGIN PASSWORD 'sar_felinos_pass';"
   docker exec -it postgres-server psql -U postgres -c \
     "CREATE DATABASE sar_felinos OWNER sar_felinos_user ENCODING 'UTF8';"
   ```

4. Gere e aplique as migrations:

   ```bash
   pnpm db:generate
   pnpm db:migrate
   ```

5. Suba o servidor de desenvolvimento em `http://localhost:3000`:

   ```bash
   pnpm dev
   ```

## Scripts

| Script             | Descrição                              |
| ------------------ | -------------------------------------- |
| `pnpm dev`         | Servidor de desenvolvimento            |
| `pnpm build`       | Build de produção                      |
| `pnpm preview`     | Preview do build                       |
| `pnpm typecheck`   | Checagem de tipos                      |
| `pnpm db:generate` | Gera arquivos de migration             |
| `pnpm db:migrate`  | Aplica migrations no banco             |
| `pnpm db:seed`     | Cria/garante o administrador inicial   |
| `pnpm db:push`     | Sincroniza schema sem migration        |
| `pnpm db:studio`   | Abre o Drizzle Studio                  |

## Administrador inicial

O seed cria (ou garante) um funcionário administrador de forma **idempotente**.
Configure as variáveis e execute:

```bash
# .env
ADMIN_EMAIL=admin@sarfelinos.local
ADMIN_PASSWORD=uma-senha-forte

pnpm db:seed
```

- `ADMIN_PASSWORD` é obrigatória (mínimo de 8 caracteres). Sem ela, o seed apenas
  avisa e não cria nada.
- `ADMIN_EMAIL` é opcional (padrão `admin@sarfelinos.local`); o nome é sempre
  `Administrador`.
- Se o e-mail já existir como funcionário, a senha **não é alterada**; apenas
  `admin = true` e o nome são garantidos.
- Se o e-mail já pertencer a um cliente, o seed falha para não promover a conta.

No Docker, o serviço `migrator` roda `db:migrate` e `db:seed` automaticamente.

## Estrutura

```
app/                 # Frontend Nuxt (páginas, layouts, middleware)
  pages/             # Rotas (listagem, auth, painel administrativo)
  layouts/           # Layout padrão e layout do painel
  middleware/        # Middleware de autenticação/autorização
server/
  api/               # Endpoints server-side
  database/          # Schema Drizzle e migrations
  routes/            # Rotas públicas (ex.: /uploads/:arquivo)
  utils/             # Banco, senha, autorização e uploads
shared/types/        # Tipagem da sessão e metadados de rota
Dockerfile           # Build multi-stage (build, migrator, runtime)
compose.yaml         # Postgres + migrator + app
```

## Docker (detalhes)

- `Dockerfile` — estágios `deps`, `build`, `migrator` e `runtime` (imagem final
  enxuta só com o output do Nitro).
- `compose.yaml` — sobe `postgres-server` (healthcheck), roda `migrator`
  (`drizzle-kit migrate` + `db:seed`) e só então inicia o `app`.

## Autenticação

- `POST /api/auth/register` — cadastro de cliente
- `POST /api/auth/login` — login
- `POST /api/auth/logout` — logout
- `GET /api/auth/me` — dados do usuário autenticado (401 sem sessão)
- Sessão disponível via `useUserSession()` no cliente.
- Rotas protegidas usam o middleware `auth` com `definePageMeta({ role })`.

## Autorização (RBAC)

As verificações de perfil são feitas **no servidor** e revalidam o usuário no
banco a cada request protegido (tipo e flag `admin` atuais).

- Sem sessão ou usuário removido → **401**.
- Sessão válida com perfil insuficiente → **403**.

Helpers em `server/utils/autorizacao.ts`:

```ts
export default defineAuthorizedHandler(['FUNCIONARIO'], async (event, user) => {
  // user já autorizado e atualizado pelo banco
})

// Rotas exclusivas de administradores:
export default defineAuthorizedHandler(
  ['FUNCIONARIO'],
  async (event, user) => {},
  { somenteAdmin: true }
)
```

Também disponíveis: `requireAuth`, `requireCliente`, `requireFuncionario`,
`requireAdmin` e `requireRole`.

### Endpoints protegidos

| Perfil | Endpoints |
| --- | --- |
| Cliente | `GET /api/applications/mine`, `POST /api/applications` |
| Funcionário | `GET/POST /api/admin/cats`, `PATCH/DELETE /api/admin/cats/:id`, `POST /api/admin/uploads`, `GET /api/admin/metrics`, `GET /api/admin/applications`, `PATCH /api/admin/applications/:id` |
| Administrador | `GET/POST /api/admin/funcionarios`, `PATCH/DELETE /api/admin/funcionarios/:id` |

### Upload de fotos

- `POST /api/admin/uploads` (funcionário) recebe `multipart/form-data` no campo
  `file` e retorna `{ "caminho": "/uploads/<uuid>.<ext>" }`.
- Formatos aceitos: **JPG, PNG e WebP**, com limite de **2 MB**. O tipo é
  validado pela assinatura do arquivo (magic bytes), não só pelo nome.
- `cats.foto` armazena o caminho retornado. As imagens são servidas
  publicamente em `GET /uploads/:arquivo` com cache imutável.
- Ao trocar a foto ou excluir um gato, o arquivo local antigo é removido se
  nenhum outro gato referenciar o mesmo caminho.
- Uploads feitos e não salvos no gato podem deixar arquivos órfãos; uma rotina
  de limpeza periódica não faz parte do escopo atual.

### Visão geral (métricas)

- `GET /api/admin/metrics` (funcionário) retorna os totais de gatos e clientes,
  além da contagem de solicitações por status.
- Todos os status são sempre retornados; quando não há solicitações, o valor é
  `0`.
- A página `/admin` consome esse endpoint e exibe os cards e o resumo por
  status, com opção de atualizar.

### Fluxo de solicitações

- Cliente solicita adoção ou apadrinhamento de um gato `DISPONIVEL`.
- Não é permitida mais de uma solicitação ativa do mesmo cliente/gato/tipo.
- Funcionário altera o status (`PENDENTE`, `EM_ANALISE`, `APROVADA`, `RECUSADA`).
- Para adoções, o gato é atualizado automaticamente:
  - `EM_ANALISE` → `EM_PROCESSO_ADOCAO`
  - `APROVADA` → `ADOTADO`
  - `RECUSADA`/`PENDENTE` → `DISPONIVEL` se não houver outra solicitação ativa.

### Travas de administrador

- Não é possível excluir a própria conta nem remover o próprio acesso de admin.
- O sistema impede excluir/rebaixar o último administrador.
