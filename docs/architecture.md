# Architecture

## Stack

- **Frontend/Backend:** Next.js 14 App Router (fullstack, no separate API server)
- **Database:** PostgreSQL via Prisma 6 ORM
- **Auth:** NextAuth.js v4 — credentials provider, JWT sessions
- **File Storage:** Local filesystem (dev) → S3-compatible (Phase 6)
- **Validation:** Zod schemas shared between client forms and API routes
- **UI:** shadcn-style components built on Radix UI primitives + Tailwind CSS

## File Structure

```
src/
  app/
    (auth)/login/               # Public login page
    (dashboard)/                # Protected pages — shared sidebar+header layout
      dashboard/                # Request list (scoped by role)
      requests/new/             # Submit new request (employee only)
      requests/[id]/            # Request detail + audit trail
    api/
      auth/[...nextauth]/       # NextAuth route handler
      requests/                 # GET list, POST create
      requests/[id]/            # GET single
      upload/                   # POST upload receipt
      upload/[userId]/[filename]# GET serve file (auth-gated)
  components/
    layout/                     # Sidebar, Header (client components — use useSession)
    ui/                         # Primitive UI components (Button, Input, Card, etc.)
  lib/
    auth.ts                     # NextAuth config + getAuth() helper
    db.ts                       # Prisma singleton (prevents hot-reload leaks)
    validations.ts              # Zod schemas
    utils.ts                    # cn(), formatCurrency(), formatDate()
  middleware.ts                 # Route-level RBAC + redirect unauthenticated users
  types/next-auth.d.ts          # Session type augmentation (adds id, role)
prisma/
  schema.prisma                 # DB schema
  seed.ts                       # Dev seed data (4 users, one per role)
```

## Key Patterns

**Auth in server components/routes:** call `getAuth()` from `@/lib/auth`. Never import `authOptions` directly — always go through `getAuth()`.

**Role access control:** two layers — `src/middleware.ts` (route-level redirects) and per-handler checks (API security). Both are required.

**Audit log:** every status transition must write an `AuditLog` record atomically in the same DB operation.

**File uploads:** stored at `./uploads/{userId}/{uuid}.ext`. Served via `/api/upload/[userId]/[filename]` with auth checks. Replace with S3 in Phase 6.

**Config files:**
- `next.config.mjs` (not `.ts` — Next.js 15 only)
- `prisma.config.ts` (not `package.json#prisma` — Prisma 6 convention)

## Request Lifecycle

```
draft → submitted → approved → paid
                 ↘ rejected
```

Status transitions hit dedicated action routes:
`POST /api/requests/[id]/{submit,approve,reject,pay}`

## Database Tables

| Table | Purpose |
|-------|---------|
| `users` | Accounts with role enum |
| `reimbursement_requests` | Core entity — amount, category, status, receipt |
| `audit_logs` | Immutable trail of every status change + actor |
| `notifications` | In-app bell notifications (Phase 5) |
