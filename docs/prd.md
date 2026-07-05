# PRD: Onboarding Path Platform MVP

## Problem Statement

HR teams at growing companies manage new hire onboarding through fragmented tools — spreadsheets, email chains, Slack DMs, and tribal knowledge. New hires fall through the cracks: IT doesn't provision laptops on time, managers forget check-ins, compliance paperwork goes missing. There is no single source of truth for what needs to happen, who owns it, and whether it's done.

## Solution

A B2B SaaS platform where companies define reusable onboarding **Streams** (curated by functional Groups like HR, IT, and Engineering) and compose them into personalized **Paths** for each new hire. The Path covers the full ramp from preboarding through full productivity. The system nudges the right people at the right time via email and in-app notifications, so nothing gets missed.

## User Stories

### Company Setup & User Management

1. As an HR Admin, I want to sign up and create a Company, so that I can start managing onboarding for my organization.
2. As an HR Admin, I want to invite Managers to join my Company, so that they can oversee their new hires' Paths.
3. As an HR Admin, I want to be guided through a first-time setup with built-in starter Streams, so that I am not staring at an empty screen on day one.
4. As a Manager, I want to accept an invitation and set up my account, so that I can start managing my direct reports' onboarding.
5. As a New Hire, I want to receive a welcome email with a password setup link when my Path is activated, so that I can log in and start my onboarding before my start date.

### Stream Management

6. As an HR Admin, I want to create Groups (e.g. IT, HR, Engineering Management), so that each function can own and curate its Streams.
7. As an HR Admin, I want to create a Stream within a Group by defining an ordered sequence of Steps, so that I can build a reusable onboarding workflow.
8. As an HR Admin, I want each Step to have a type (Task, Content, Meeting, Approval, Automated Action, or Form), so that I can model different kinds of onboarding work.
9. As an HR Admin, I want to assign each Step to a Persona (New Hire, Manager, HR Admin) or a Group, so that the right people are accountable.
10. As an HR Admin, I want to set a `day_offset` on each Step relative to the hire's start date, so that steps fire at the right time (e.g. laptop ships 2 weeks before start).
11. As an HR Admin, I want multiple Steps to share the same offset and run in parallel, so that different workstreams can move simultaneously.
12. As an HR Admin, I want Content Steps to hold rich text with optional file attachments, so that I can include handbooks, policies, and welcome materials.
13. As an HR Admin, I want Form Steps to define structured data collection with text, textarea, select, checkbox, date, and file fields, so that I can collect emergency contacts, preferences, and signed documents.
14. As an HR Admin, I want Approval Steps to specify an approver (Manager, specific person, or Group), so that sign-offs are captured in the system.
15. As an HR Admin, I want Automated Action Steps to send templated emails, push in-app notifications, or insert a delay, so that common actions are triggered without manual effort.
16. As an HR Admin, I want to edit a Stream's Steps after creation, so that I can iterate on onboarding processes over time.
17. As an HR Admin, I want a Group to have multiple Streams (e.g. "Standard IT Onboarding" and "Executive IT Onboarding"), so that different hire profiles get appropriate workflows.

### Path Creation & Customization

18. As an HR Admin, I want to create a Path for a new hire by entering their name, email, start date, manager, and job title, so that the system knows who is joining and when.
19. As an HR Admin, I want to select which Streams to include in the Path, so that each hire gets the right combination of functional workflows.
20. As an HR Admin, I want to review the Path before activation and see the full timeline of absolute dates resolved from the start date, so that I can catch issues before nudges start going out.
21. As an HR Admin, I want to activate the Path, which clones all selected Streams' Steps and sends a welcome email to the New Hire, so that the onboarding begins.
22. As an HR Admin or Manager, I want to add Custom Steps to a specific hire's Path, so that I can handle one-off needs (e.g. "Meet the CTO").
23. As an HR Admin or Manager, I want to remove, edit, or skip individual Steps on a hire's Path, so that I can tailor the onboarding to their specific situation.
24. As an HR Admin or Manager, I want to add an additional Stream to an already-active Path, so that I can react to changing circumstances (e.g. the hire moved to a different office).
25. As an HR Admin, I want to change a hire's start date and have all still-pending Step deadlines recalculate automatically, so that delays don't require manual rework.
26. As an HR Admin, I want to receive a warning if moving the start date earlier would make pending steps immediately overdue, so that I can adjust before committing.

### Step Execution

27. As the system (via a daily scheduled job), I want to evaluate all active Paths and transition Steps from `pending` to `ready` when their `day_offset` is reached, so that people see up-to-date tasks.
28. As the system, I want to mark Steps as `overdue` when their deadline has passed without completion, so that stakeholders are alerted to blockers.
29. As an assignee, I want to see my Steps in a `ready` state and take action on them — mark a Task complete, read Content, fill out a Form, or schedule a Meeting.
30. As an approver, I want to be nudged when an Approval Step becomes `ready`, review the request, and sign off to mark it `completed`.
31. As an approver, I want to leave a comment instead of approving, so that the assignee knows what needs to change without a formal "reject" flow.
32. As an assignee, I want to explicitly skip a Step that doesn't apply to me, so that it doesn't block my Path completion.

### Notifications & Nudges

33. As the system, I want to send an email nudge (via Plunk) when a Step becomes `ready`, approaches its deadline, or becomes `overdue`, so that people don't need to check a dashboard.
34. As the system, I want to push an in-app notification via SSE when a Step becomes `ready`, approaches its deadline, or becomes `overdue`, so that logged-in users get real-time alerts.
35. As a Manager, I want to receive nudges when my new hire's Steps are overdue, plus a periodic digest of their progress, so that I can intervene when things go off track.
36. As an HR Admin, I want to receive a digest of escalations and completed Paths, so that I can monitor the health of onboarding across the company.

### Dashboard & Progress Tracking

37. As an HR Admin, I want to see a dashboard with all active Paths, their progress percentage, and any overdue Steps flagged in red, so that I have a single pane of glass across the company.
38. As an HR Admin, I want to see upcoming hires whose start date is approaching, so that I can verify their Paths are ready.
39. As an HR Admin, I want to see Paths completed in the last 30 days, so that I can report on onboarding throughput.
40. As a Manager, I want to see a filtered dashboard showing only my direct reports' Paths with the same progress and overdue highlights, so that I can focus on my team.
41. As a New Hire, I want to see my own Path with a clear list of Steps, their status, and what's due next, so that I always know what I should be doing.

### Path Completion

42. As the system, I want to require a final Manager sign-off Approval Step before marking a Path as `completed`, so that "all steps done" is explicitly confirmed as "fully productive."
43. As an HR Admin, I want to cancel a Path (e.g. hire rescinded), so that nudges stop and the Path reflects the real-world outcome.

## Implementation Decisions

### Architecture: Deep Modules vs. Application Modules

The system is split into four **deep modules** (pure domain logic, no I/O, testable in isolation) and five **application modules** (Next.js app code — routes, UI, database queries).

**Deep modules** encapsulate complex logic behind simple interfaces:

- **Path Engine**: Creating a Path from Streams + hire data, cloning Steps, resolving `day_offset` to absolute dates, recalculating on start date changes. Interface: `createPath(streams, hireData) → Path`.
- **Step Execution Engine**: Daily cron that evaluates all active Paths, determines which Steps transition `pending` → `ready` → `overdue` based on current date vs. absolute deadline. Interface: `processActivePaths() → StateChange[]`.
- **Notification Service**: Given state changes, decides what nudges to enqueue (email via Plunk, in-app via SSE), which channels, and to whom. Pluggable channel adapters (Plunk adapter, SSE adapter). Interface: `handleStateChanges(changes) → Nudge[]`.
- **Form Engine**: Renders form definitions, validates responses against field schemas, stores results. Schema-driven so new field types can be added without changing the engine. Interface: `validateResponse(formDef, data) → Result`.

**Application modules** handle I/O and user interaction:

- **Auth & Multi-tenancy**: Better Auth configuration, Company/User CRUD, email invitations, role enforcement (HR Admin / Manager / New Hire).
- **Group & Stream Builder**: CRUD for Groups and Streams, the Step editor UI, Stream versioning (changes do not propagate to existing Paths).
- **Path Composer**: Hire data entry, Stream selection, Path review/activation UI, customization (add/remove/edit/skip Steps, add Streams mid-flight).
- **Dashboard**: HR Admin overview (all active Paths, progress, overdue flags, upcoming starts, recently completed), Manager filtered view (own reports only).
- **New Hire Portal**: The hire's view of their Path — Step list with status, task completion, content reading, form filling, meeting scheduling.

### Domain Model

The glossary in CONTEXT.md is authoritative. Key design decisions:

- No "Journey Template" entity — Paths are composed directly from Streams + Custom Steps.
- Steps within a Stream have no explicit dependencies — ordering is purely `day_offset`-driven. Steps with the same offset run in parallel.
- Stream changes do not propagate to existing Paths — clones are independent copies.
- Step assignments in Streams are to Persona or Group (reusable), not specific persons (those are Custom Steps at the Path level).
- The "fully productive" gate is a required final Approval Step with Manager sign-off.

### State Machine

**Step**: `pending` → `ready` (offset reached) → `in_progress` (optional) → `completed`. Also `skipped` and `overdue`.

**Path**: `draft` → `active` → `completed` (all steps done + manager sign-off). Also `cancelled`.

Streams have no independent state — derived from their Steps.

### Execution Model

Hybrid: a daily Vercel Cron job is the source of truth for state transitions and nudge enqueueing. On Path view, a reactive check updates the UI for any transitions since the last cron run.

### Timing & Nudge Windows

- Steps have a `day_offset` (integer) from hire start date. Negative = pre-start, zero = Day 1, positive = post-start.
- Nudge triggers: Step becomes `ready` (immediate), approaching deadline (configurable, e.g. 2 days before), becomes `overdue` (immediate), completed (notify stakeholders).
- A "Wait/Delay" Automated Action step inserts N days of dead air between steps — useful for spacing without a dependency graph.

### Tech Stack

| Concern | Choice |
|---------|--------|
| Frontend + Backend | Next.js (App Router) |
| UI | Tailwind CSS + shadcn/ui |
| Data fetching | TanStack Query |
| Database | PostgreSQL (Neon) |
| ORM | Drizzle |
| Auth | Better Auth |
| Email | Plunk |
| File storage | UploadThing |
| i18n | i18next |
| Real-time | SSE (Server-Sent Events) |
| Scheduled jobs | Vercel Cron Jobs |

### Multi-tenancy

Single database, tenant-scoped via `companyId`. Better Auth handles multi-tenant session scoping. Self-serve signup with starter Streams bootstrapping new Companies.

### Starter Streams

New Companies get 2-3 built-in Streams ("Standard IT Onboarding," "Core HR Onboarding") pre-loaded so they can create a Path immediately.

## Testing Decisions

### What Makes a Good Test

Tests verify external behavior, not implementation details. Given inputs, assert outputs or state transitions. No mocking of internal modules — the deep modules have no I/O dependencies to mock.

### Tested Modules

The four deep modules get comprehensive tests:

**Path Engine tests**: Creating a Path clones all Steps from selected Streams, resolves offsets to absolute dates correctly, handles multiple Streams, handles zero-offset (Day 1) steps, recalculates dates on start date change without touching non-pending steps, warns when earlier start date creates immediate overdues.

**Step Execution Engine tests**: Transitions pending steps whose deadline has passed to ready, transitions ready steps past deadline to overdue, leaves future steps alone, handles skipped steps correctly, handles complex multi-Stream Paths with mixed offsets.

**Notification Service tests**: Given a set of state changes, produces the correct nudges for the correct channels with the correct recipients. New-hire step completion notifies the manager. Overdue steps escalate. Channel adapters are pluggable (test with a fake adapter).

**Form Engine tests**: Validates required fields, validates each field type (text, select, date, file, etc.), rejects invalid data, returns structured errors, handles optional fields.

### Application Module Testing

Application modules (UI, API routes) are tested via E2E or integration tests for critical paths — Path creation flow, nudge delivery, dashboard rendering. Not an exhaustive unit test target since they are mostly I/O orchestration.

## Out of Scope

- HRIS/ATS integrations (BambooHR, Workday, Greenhouse) — manual Path creation only in MVP
- Slack/Teams notifications — email and in-app only
- Calendar integration for Meeting Steps (Google Calendar, Outlook)
- SSO / SCIM / enterprise identity
- Internationalization / multi-language
- Company branding customization (logo, colors)
- Conditional form logic (show/hide fields based on answers)
- Role hierarchies beyond the three flat Personas
- Sub-organizations / departments within a Company
- Reporting / analytics beyond the dashboard (no export, no custom reports)
- Content library / reusable content blocks (inline content only in MVP)
- Mobile native apps (responsive web is the target)
- Pricing / billing / subscription management

## Further Notes

- The domain glossary is maintained in `CONTEXT.md` at the repo root. It is the authoritative source for terminology.
- No ADRs have been created yet — the decisions in this PRD are low-cost to reverse and well-documented here. If a decision later proves costly (e.g. the offset-only model vs. a dependency graph), create an ADR at that point.
- This MVP scope targets a single-tenant-capable, self-serve platform that a small HR team can adopt in under an hour.
