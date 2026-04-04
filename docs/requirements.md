# Requirements

## Business Requirements

- Employees submit reimbursement requests with amount, date, category, description, and receipt
- Each request is routed to an approver
- Approver can approve or reject with a comment
- Finance/admin marks approved requests as paid
- Full audit trail on every status change
- Role-based access control

## Roles

| Role | Description |
|------|-------------|
| `employee` | Submits and tracks their own requests |
| `approver` | Reviews and approves/rejects submitted requests |
| `finance_admin` | Marks approved requests as paid, views reports |
| `super_admin` | Full access — manages users, sees all requests |

## Permissions Matrix

| Action | employee | approver | finance_admin | super_admin |
|--------|----------|----------|---------------|-------------|
| Submit own request | ✓ | | | ✓ |
| Edit own draft | ✓ | | | ✓ |
| View own requests | ✓ | ✓ | ✓ | ✓ |
| View assigned queue | | ✓ | | ✓ |
| Approve / reject | | ✓ | | ✓ |
| View all requests | | | ✓ | ✓ |
| Mark as paid | | | ✓ | ✓ |
| Export reports | | | ✓ | ✓ |
| Manage users | | | | ✓ |

## UI Pages

| Route | Audience | Description |
|-------|----------|-------------|
| `/login` | Public | Credentials sign-in |
| `/dashboard` | All | Request list scoped by role |
| `/requests/new` | Employee | Submit form + receipt upload |
| `/requests/[id]` | All (scoped) | Detail view + audit trail; actions vary by role |
| `/approvals` | Approver | Queue of submitted requests |
| `/finance` | Finance admin | Approved requests pending payment |
| `/reports` | Finance admin | Summary stats + CSV export |
| `/admin/users` | Super admin | User management CRUD |
