# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev           # Start dev server at localhost:3000
npm run build         # Production build
npm run lint          # ESLint

# Database
npm run db:migrate    # Run Prisma migrations (requires DATABASE_URL)
npm run db:push       # Push schema to DB without migration history
npm run db:seed       # Seed test users (see prisma/seed.ts)
npm run db:generate   # Regenerate Prisma client after schema changes (auto-runs via hook)
npm run db:reset      # Wipe DB, re-run all migrations, re-seed
npm run db:studio     # Open Prisma Studio
npm run typecheck     # Type-check without building
```

## Environment setup

Copy `.env.example` — put `DATABASE_URL` in `.env` (read by Prisma) and `NEXTAUTH_SECRET` + `NEXTAUTH_URL` in `.env.local` (read by Next.js). Both are gitignored.

Seed creates 4 users with password `Password123!`:
- `alice@example.com` — employee
- `bob@example.com` — approver
- `carol@example.com` — finance_admin
- `dave@example.com` — super_admin

## Key patterns

**Auth in server components/routes:** use `getAuth()` from `@/lib/auth` (wraps `getServerSession`). Never import `authOptions` directly in pages — always go through `getAuth()`.

**Role access control:** enforced in two layers — `src/middleware.ts` (route-level) and individual page/API handler checks. The middleware handles navigation; handlers re-check for API security.

**Audit log:** every status transition must create an `AuditLog` record in the same DB operation. The `action` enum maps directly to `RequestStatus` transitions.

**File uploads:** stored locally under `./uploads/{userId}/{uuid}.ext`. The `/api/upload/[userId]/[filename]` route serves files with auth checks. Replace with S3 in Phase 6.

**Next.js config:** uses `next.config.mjs` (not `.ts` — that's Next.js 15 only).

**Prisma 6 note:** uses `prisma.config.ts` (not `package.json#prisma`). After editing `schema.prisma`, always run `npm run db:generate`.

## Request lifecycle

```
draft → submitted → approved → paid
                 ↘ rejected
```

Transitions are POST actions on `/api/requests/[id]/{submit,approve,reject,pay}` (approve/reject/pay not yet implemented — Phase 3/4).

## Docs

- [Architecture](docs/architecture.md) — stack, file structure, patterns
- [Requirements](docs/requirements.md) — business rules, roles, permissions matrix, UI pages
- [API Reference](docs/api.md) — all routes, methods, role requirements
- [Project Plan](docs/project-plan.md) — phase progress and definitions
