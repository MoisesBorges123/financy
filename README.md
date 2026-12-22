# Financy

Sistema de organização financeira: transações e categorias por usuário.

- `backend/`: API GraphQL (TypeScript, Apollo Server, Prisma, SQLite)
- `frontend/`: React, Vite, Tailwind CSS, React Query, React Hook Form e Zod (mobile first)

## Variáveis de ambiente

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

`backend/.env`:

```env
JWT_SECRET=troque-por-um-segredo-longo-e-aleatorio
DATABASE_URL=file:./dev.db
```

`frontend/.env`:

```env
VITE_BACKEND_URL=http://localhost:4000
```

## Como rodar com Docker

```bash
docker compose up --build
```

- Aplicação: http://localhost:5173
- API: http://localhost:4000/graphql

Depois de mudar dependências, use `docker compose up --build -V` para recriar o `node_modules`.

## Como rodar sem Docker (Node 22.18 ou superior)

```bash
cd backend
npm install
npm run db:generate
npm run db:deploy
npm run dev
```

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

## Testes

```bash
cd backend
npm test
```
