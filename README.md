# Financy

Sistema de organização financeira: transações e categorias por usuário.

- `backend/`: API GraphQL (TypeScript, Apollo Server, Prisma, SQLite)
- `frontend/`: aplicação React com Vite (em desenvolvimento)

## Como rodar o back-end

Crie o arquivo de ambiente:

```bash
cp backend/.env.example backend/.env
```

Preencha em `backend/.env`:

```env
JWT_SECRET=troque-por-um-segredo-longo-e-aleatorio
DATABASE_URL=file:./dev.db
```

### Com Docker

```bash
docker compose up --build
```

### Com Node 22.18 ou superior

```bash
cd backend
npm install
npm run db:generate
npm run db:deploy
npm run dev
```

A API fica em http://localhost:4000/graphql.

Rotas autenticadas exigem o cabeçalho `Authorization: Bearer <token>`, obtido em `signUp` ou `signIn`.

## Testes

```bash
cd backend
npm test
```
