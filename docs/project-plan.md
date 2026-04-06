# Project Plan

## Progress

| Phase | Status | Notes |
|-------|--------|-------|
| Phase 1 — Foundation | ✅ Complete | App scaffolded, auth, DB schema, seed, layout |
| Phase 2 — Employee Flow | ✅ Complete (bundled with Phase 1) | Dashboard, submit form, receipt upload, detail view |
| Phase 3 — Approval Flow | ✅ Complete | Approver auto-assign, approve/reject APIs, approvals queue, detail page actions |
| Phase 4 — Finance & Payment | ✅ Complete | Finance page, Mark as Paid, reports with filters + CSV export |
| Phase 5 — Admin & Polish | ⬜ Not started | |
| Phase 6 — Production Readiness | ⬜ Not started | |

## Phase Definitions

### Phase 3 — Approval Flow
- Assign approver when request is submitted
- `/approvals` queue page for approvers
- Approve action → status update + audit log + email notification
- Reject action → requires comment

### Phase 4 — Finance & Payment Flow
- `/finance` page listing approved requests
- "Mark as Paid" → status update + audit log + notification
- `/reports` — filter by date range / category / department + CSV export

### Phase 5 — Admin & Polish
- `/admin/users` CRUD for super_admin
- In-app notifications (bell icon, unread count)
- Email notifications for all status transitions
- Error handling, loading states, empty states
- Responsive mobile layout

### Phase 6 — Production Readiness
- Swap local file storage for S3-compatible bucket
- Rate limiting on auth and upload endpoints
- Deployment setup (Dockerfile or platform config)
- Basic E2E tests with Playwright for critical paths
