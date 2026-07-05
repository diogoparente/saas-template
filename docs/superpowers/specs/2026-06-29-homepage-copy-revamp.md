# Homepage Copy Revamp — Employee Onboarding → Client Implementation

**Date:** 2026-06-29
**Status:** Approved

## Summary

Revamp the homepage copy to reflect the Teamdock pivot from employee onboarding to client implementation tracking. All terminology is remapped, the hero visual timeline is updated, and the "Full Visibility" feature becomes "Client-Facing Portal" to serve the balanced PM + client audience.

## Audience Strategy

Balanced messaging: speaks to both implementation PMs (the buyers) and hints at client value (the portal as differentiator). The features section includes a dedicated "Client-Facing Portal" card.

## Page Structure (Unchanged)

Hero → Features (3 cards) → How It Works (4 steps) → CTA

## Section-by-Section Changes

### 1. Hero

| Key | Old | New |
|-----|-----|-----|
| `home.hero.headline` | "Every new hire deserves a clear path forward." | "Every client deserves a clear path to go-live." |
| `home.hero.body` | "Build structured onboarding plans… Guide each new hire from offer letter to full productivity…" | "Build structured implementation engagements from reusable Templates. Guide each client from kickoff to go-live…" |
| `home.hero.ctaPrimary` | "Start building your first Path" | "Create your first Engagement" |

### 2. HeroProgress Timeline

**Phases:** Preboarding → Kickoff, Wk 1 → Setup, Wk 2 → Configure, Wk 3 → Train, Wk 4+ → Go-Live

**Workstreams:**

| Old | New | Color |
|-----|-----|-------|
| HR & Admin | Integration | #2563EB |
| IT & Tools | Data Migration | #0D9488 |
| Compliance | Compliance | #D97706 |
| Team & Culture | Training | #7C3AED |
| Role Mastery | Launch | #DB2777 |

### 3. Features

| Key | Old | New |
|-----|-----|-----|
| `home.features.heading` | "Everything your onboarding needs" | "Everything your implementation needs" |
| Item 1 - title | "Structured Paths" | "Structured Templates" |
| Item 1 - body | "Map out every step a new hire needs — equipment from IT, paperwork from HR, training from their manager…" | "Define repeatable implementation playbooks once. From technical setup to training sessions — every task has an owner, every step has a deadline." |
| Item 2 - title | "Automated Nudges" (kept) | "Automated Nudges" |
| Item 2 - body | "…When a step is overdue, the right person gets a nudge…" | "Reminders fire at the right moment — for your team and your clients. When a step is overdue, the right person gets a nudge…" |
| Item 3 - title | "Full Visibility" | "Client-Facing Portal" |
| Item 3 - body | "See exactly where every new hire is…" | "Every client sees their own implementation progress. What's done, what's pending, what needs their attention. Fewer status meetings, more trust." |

### 4. How It Works

| Step | Old Title | New Title | Old Body | New Body |
|------|-----------|-----------|----------|----------|
| 1 | "Build Paths" | "Build Templates" | "Combine Templates from across your organization into structured implementation engagements for each client." | "Create reusable implementation playbooks for Integration, Training, Compliance, and more. Every task has a type, an owner, and a timeline." |
| 2 | "Assign New Hires" | "Create Engagements" | "Add people to a path and set their start date…" | "Assign a client, pick your Templates, and set the kickoff date. The implementation timeline is generated automatically." |
| 3 | "Track Progress" | "Track Progress" | "Monitor every step across every new hire…" | "Monitor every engagement across every client. See what's complete, pending, or overdue — your team and your clients both have visibility." |
| 4 | "Stay on Course" | "Stay on Course" | "Automated nudges keep everyone moving…" | "Automated nudges keep your team and your clients moving. Nothing slips through the cracks." |

### 5. CTA

| Key | Old | New |
|-----|-----|-----|
| `home.cta.heading` | "Ready to transform onboarding?" | "Ready to streamline your implementations?" |
| `home.cta.body` | "Set up your company in under two minutes…" | "Set up your organization in under two minutes…" |

## Implementation

All copy changes are confined to `src/i18n/en/common.json` under the `home` namespace. The `HeroProgress` component (`src/components/hero-progress.tsx`) needs label updates for phases and workstreams.

### Files changed

1. `src/i18n/en/common.json` — all `home.*` strings
2. `src/components/hero-progress.tsx` — `phases` and `streams` arrays

### Files NOT changed

- `src/app/page.tsx` — no structural changes to the component
- Icon imports (Route, Bell, Eye) — unchanged; Eye still works for "Client-Facing Portal"

## Spec Self-Review

- **Placeholder scan:** No TODOs, TBDs, or incomplete sections.
- **Internal consistency:** All sections remap consistently: "new hire" → "client", "Path" → "Engagement", "company" → "organization", "onboarding" → "implementation". The timeline labels align with the feature and how-it-works language.
- **Scope check:** Two files, copy-only changes. No component restructuring, no new components. Focused and appropriate.
- **Ambiguity check:** All new strings are explicit and written out. No interpretable requirements.
