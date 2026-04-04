# API Reference

All routes require authentication unless noted. Role checks are enforced at both middleware and handler level.

## Auth

| Method | Path | Role | Description |
|--------|------|------|-------------|
| POST | `/api/auth/signin` | public | NextAuth credentials sign-in |
| POST | `/api/auth/signout` | any | Sign out |
| GET | `/api/auth/session` | any | Current session |

## Requests

| Method | Path | Role | Description |
|--------|------|------|-------------|
| GET | `/api/requests` | all (scoped) | List requests visible to current user |
| POST | `/api/requests` | employee | Create draft or submit request |
| GET | `/api/requests/[id]` | owner, approver, admin | Single request + audit log |
| PATCH | `/api/requests/[id]` | owner (draft only) | Edit draft |
| DELETE | `/api/requests/[id]` | owner (draft only) | Delete draft |
| POST | `/api/requests/[id]/submit` | owner | draft → submitted |
| POST | `/api/requests/[id]/approve` | approver | submitted → approved |
| POST | `/api/requests/[id]/reject` | approver | submitted → rejected (comment required) |
| POST | `/api/requests/[id]/pay` | finance_admin | approved → paid |

## Uploads

| Method | Path | Role | Description |
|--------|------|------|-------------|
| POST | `/api/upload` | employee | Upload receipt file, returns `{ url }` |
| GET | `/api/upload/[userId]/[filename]` | scoped | Serve file (employees: own files only) |

## Users

| Method | Path | Role | Description |
|--------|------|------|-------------|
| GET | `/api/users` | super_admin | List all users |
| POST | `/api/users` | super_admin | Create user |
| PATCH | `/api/users/[id]` | super_admin | Update role/details |
| DELETE | `/api/users/[id]` | super_admin | Deactivate user |

## Reports

| Method | Path | Role | Description |
|--------|------|------|-------------|
| GET | `/api/reports` | finance_admin, super_admin | Summary stats + CSV export |
