# Teamdock Pivot: Employee Onboarding → Client Implementation Tracking

**Date:** 2026-06-29
**Status:** Approved

## Summary

Pivot Teamdock from employee onboarding to client onboarding / implementation tracking. The core engine (templates, steps, engagement timelines, nudges) stays the same. The domain model, navigation, roles, and features are remapped to serve implementation PMs at agencies and B2B SaaS companies rather than HR admins.

## Target User

Implementation PMs, customer success teams, and project managers at:

- Agencies and professional services firms
- B2B SaaS companies with implementation/onboarding teams

## Differentiation

Three combined pillars:

1. **Structured templates** — opinionated implementation playbooks, not a blank project canvas
2. **Client-facing portal** — clients see their own implementation progress, reducing status overhead
3. **Accountability nudges** — automated reminders for overdue tasks, approaching deadlines, and approval requests

MVP ships implementation-only. Architecture supports expanding to ongoing engagements (QBRs, renewals, health checks) later.

## Roles

| Role   | Access                                                                                                            |
| ------ | ----------------------------------------------------------------------------------------------------------------- |
| Admin  | Full access — org settings, templates, team management, all engagements                                           |
| Member | Own engagements, assigned tasks. Cannot manage team or org settings                                               |
| Client | Portal only. Views own engagement progress, can be assigned tasks. No access to other clients, templates, or team |

## Domain Model

### Entity Mapping

| Old          | New           | Notes                                   |
| ------------ | ------------- | --------------------------------------- |
| Company      | Organization  | Same — multi-tenant workspace           |
| Group        | Team          | Optional. Templates can be standalone   |
| Stream       | Template      | Reusable implementation playbook        |
| Step         | Template Step | Ordered step within a template          |
| Path         | Engagement    | A specific client's implementation      |
| PathStep     | Task          | Instantiated task with status and dates |
| —            | Client        | **New.** Company/person being onboarded |
| Invitation   | Invitation    | Invite team members to org              |
| Notification | Notification  | Nudge emails and SSE events             |

### Client (new table)

```
id: uuid (PK)
organizationId: uuid → organization.id
name: text (client company name)
contactName: text
contactEmail: text
createdAt: timestamp
updatedAt: timestamp
```

### Engagement (was Path)

Changes from Path:

- **Remove:** name, email, jobTitle, userId (employee-specific fields)
- **Add:** clientId FK → client.id, description
- **Rename:** companyId → organizationId, managerId → ownerId
- **Keep:** startDate (becomes kickoff date), status (draft/active/completed)

### Template (was Stream)

Changes from Stream:

- **Remove:** isStarter
- **Rename:** companyId → organizationId, groupId → teamId
- **Make:** teamId optional (nullable FK)
- **Add:** isSuggested boolean (replaces isStarter, but templates are never auto-added)

### Template Step (was Step), Task (was PathStep)

- Template Step: same structure, renamed FK columns
- Task: same structure, renamed FK columns. Statuses unchanged: pending, in_progress, completed, overdue, skipped

### Roles Update

- `hr_admin` role → `admin`
- `manager` role → `member`
- New: `client` role (portal-only access)
- Auth hooks and RBAC helper renamed accordingly

## Navigation & IA

Internal (Admin/Member):

```
Dashboard
Templates        ← was Streams
Engagements      ← was Paths (primary workspace)
Clients          ← new, first-class entity
Team             ← was People
Settings         ← org-level configuration
```

Client Portal (separate nav, locked-down):

```
My Implementation  ← was My Path
Files
```

## Feature Mapping

### Direct Carryover

- **Template builder** — same as stream builder. Step types: task, content, meeting, approval, form, automated action
- **Step editor** — type, day offset, assignee, approver, config
- **Engagement creation wizard** — 3 steps: select client → pick templates → review timeline
- **Task management** — start, complete, skip, reorder. Same statuses
- **Dashboard** — active engagements, overdue tasks, upcoming kickoffs
- **Approvals** — approver review flow unchanged
- **Nudge engine** — email notifications + SSE, same cron job
- **File uploads** — UploadThing, unchanged
- **Team invites** — invitation system, unchanged
- **i18n** — all namespaces retained, strings remapped

### Removed or Reshaped

- **Hire details** (name, email, jobTitle) → removed from engagement, replaced by client selection
- **isStarter** → removed, replaced by `isSuggested` on template (no auto-add behavior)
- **Group requirement** → templates no longer require a team
- **My Path** (new hire view) → becomes Client Portal
- **Job titles API** → removed

### Net New

- **Client management** — CRUD, list with search, detail page with engagement history
- **Client portal** — authenticated client view, locked to own engagement
- **Implementation dashboard** — PM portfolio view across all clients
- **Suggested templates** — org-level recommendation flag

### Stays Identical

Auth (Better Auth), email (Plunk), UploadThing, SSE, cron jobs, i18next, shadcn/ui + Tailwind, Drizzle + PostgreSQL.

## Migration Strategy

### Phase 1 — Schema

DDL: rename tables and columns, create client table, add clientId to engagement, drop hire columns, make teamId optional.

Code: update schema.ts, all Drizzle queries, API routes, and TypeScript types. Verify with `npx tsc --noEmit`.

### Phase 2 — UI & Features

Rename all i18n keys. Rebuild navigation. Add Client CRUD. Remap engagement creation wizard. Convert My Path to Client Portal. Update dashboard metrics. Remove job titles API. Add suggested template flag. Update email templates.

### Phase 3 — Polish & Ship

Update auth hooks (hr_admin → admin). Update proxy.ts for client portal routes. Update RBAC helper. Finalize branding. Full i18n pass. End-to-end test. Remove dead code. Update project documentation.

No production data migration needed — pre-launch, no real customer data.

## Product Name

**Teamdock** — retained from current internal name.
