# teamdock — Domain Context

A B2B SaaS platform where companies define onboarding Paths for new hires, covering preboarding through full productivity. New Companies are bootstrapped with 2–3 built-in starter Streams ("Standard IT Onboarding," "Core HR Onboarding") they can use as-is or customize.

## Domain Glossary

- **Company**: The top-level tenant. Contains Groups, Streams, Paths, and Users. Self-serve signup. A user may belong to multiple Companies.
- **User provisioning**: HR Admin self-signs up; Managers are invited via email link; New Hires get an account auto-created on Path activation with a password setup link sent to their email. Personal email fallback supported for hires without a work email yet.

- **Path**: The personalized onboarding instance for a specific new hire — a sum of Streams plus optional ad-hoc custom Steps. Created when a hire is recruited.
- **Stream**: A reusable, functionally-owned sequence of Steps. Curated and maintained by a Group. Multiple Streams are composed into a Path.
- **Step**: A concrete task within a Stream. Has an assignee (Persona or Group), a type, and timing relative to the hire's start date. Step types:
  - **Task**: A checkbox-style to-do — mark it complete.
  - **Content**: Inline rich text (markdown) + optional file attachments.
  - **Meeting**: A schedulable event. In MVP, acts as a descriptive content step (instructions + suggested time) — no calendar integration. Marked done manually after the meeting occurs.
  - **Approval**: Requires sign-off. Approver can be the Manager (default), a specific person, or any member of a Group. Flow: `pending` → `ready` (approver nudged) → approver signs off → `completed`. No formal "reject" state in MVP — approver adds a comment, step stays `ready` until resolved.
  - **Automated Action**: System-performed action. MVP: send templated email, send in-app notification, wait/delay N days. Stretch: Slack messages, webhooks.
  - **Form**: Structured data collection. Field types: `text`, `textarea`, `select`, `checkbox`, `date`, `file`. Responses stored with the Step instance in the Path. No conditional logic in MVP.
- **Group**: A functional team (e.g. IT, HR, Engineering Management) that owns and curates Streams. A Group can have multiple Streams.
- **Persona**: A fixed role in the system. Current MVP set: **HR Admin** (full access — manage Company, Groups, Streams, Paths, invite users), **Manager** (view/customize own reports' Paths, complete own steps), **New Hire** (view own Path, complete own steps). Flat RBAC — no role hierarchies in MVP.
- **Custom Step**: An ad-hoc Step added directly to a Path, not part of any Stream. Can be assigned to a specific person.

## Core Relationships

- A **Path** is composed of N **Streams** + optional **Custom Steps**
- A **Stream** is composed of ordered **Steps**
- A **Stream** is owned by one **Group**
- A **Step** is assigned to a **Persona** or **Group** (within Streams) or a **specific person** (within Custom Steps)
- A **Group** can have multiple **Streams**
- A **Step** has a `day_offset` (integer) relative to the hire's start date — negative for pre-start, zero for Day 1, positive for post-start. Steps with the same offset run in parallel. No explicit dependency graph in MVP — ordering is purely offset-driven.
- **Step lifecycle**: `pending` → `ready` (day_offset reached) → `in_progress` → `completed`; also `skipped` (explicitly marked not applicable) and `overdue` (past deadline, not completed)
- **Path lifecycle**: `draft` (being set up), `active` (running, steps becoming ready), `completed` (all required steps done + Manager sign-off via final Approval Step), `cancelled` (hire rescinded)
- Streams have no independent state — their status is derived from their Steps
- **Nudges**: Email (via Plunk) + in-app notifications via SSE (Server-Sent Events). Triggers: Step becomes `ready`, approaching deadline, becomes `overdue`, completed (notify stakeholders). Audience: assignee gets step-level nudges; Manager gets overdue alerts on their new hire + periodic digest; HR Admin gets digest/escalations.
- **Step execution engine**: Hybrid — a daily scheduled job (Vercel Cron) transitions steps `pending` → `ready`/`overdue` and enqueues nudges. Reactive checks on Path view keep the UI accurate. The cron is the source of truth for state transitions.
- **Path creation**: HR Admin enters hire details (name, email, start date, manager, job title), selects Streams, reviews, and activates. The system clones the selected Streams' Steps into the Path, resolving `day_offset` to absolute dates from the start date.
- **Start date changes**: When the hire's start date shifts, all absolute step dates recalculate. Steps already `ready`, `in_progress`, or `completed` stay as-is. Only `pending` steps get new deadlines. If moving the date earlier would make pending steps immediately overdue, HR Admin gets a warning before confirming.
- **Path customization**: Once cloned, Steps can be added, removed, edited, or skipped per Path. Additional Streams can be added mid-flight. Changes to the original Stream do not propagate to existing Paths — copies are independent.
- **Dashboard**: HR Admin sees all active Paths (progress %, overdue flags), upcoming starts, recently completed, and quick actions. Manager sees a filtered view — only their direct reports' Paths.

## Technical Decisions

| Concern            | Choice                   |
| ------------------ | ------------------------ |
| Frontend + Backend | Next.js (App Router)     |
| UI                 | Tailwind CSS + shadcn/ui |
| Data fetching      | TanStack Query           |
| Database           | PostgreSQL (Neon)        |
| ORM                | Drizzle                  |
| Auth               | Better Auth              |
| Email              | Plunk                    |
| File storage       | UploadThing              |
| i18n               | i18next                  |
