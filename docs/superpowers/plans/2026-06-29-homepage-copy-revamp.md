# Homepage Copy Revamp Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remap all homepage copy and hero timeline labels from employee onboarding domain to client implementation domain.

**Architecture:** Two-file change — i18n strings in `common.json` + hardcoded labels in `hero-progress.tsx`. No component restructuring, no new files. All changes are string literal replacements guided by the spec at `docs/superpowers/specs/2026-06-29-homepage-copy-revamp.md`.

**Tech Stack:** i18next (JSON namespaces), React/TypeScript

---

### Task 1: Update i18n strings

**Files:**
- Modify: `src/i18n/en/common.json` (lines 6-54, the `home` namespace)

- [ ] **Step 1: Update hero strings**

Replace in `src/i18n/en/common.json`:

```json
"hero": {
  "headline": "Every new hire deserves a clear path forward.",
  "body": "Build structured onboarding plans that span every department. Guide each new hire from offer letter to full productivity — with automated nudges so nothing falls through the cracks.",
  "ctaPrimary": "Start building your first Path",
  "ctaSecondary": "See how it works"
},
```

→

```json
"hero": {
  "headline": "Every client deserves a clear path to go-live.",
  "body": "Build structured implementation engagements from reusable Templates. Guide each client from kickoff to go-live — with automated nudges so nothing falls through the cracks.",
  "ctaPrimary": "Create your first Engagement",
  "ctaSecondary": "See how it works"
},
```

- [ ] **Step 2: Update features strings**

Replace in `src/i18n/en/common.json`:

```json
"features": {
  "heading": "Everything your onboarding needs",
  "items": [
    {
      "title": "Structured Paths",
      "body": "Map out every step a new hire needs — equipment from IT, paperwork from HR, training from their manager — in one cohesive timeline. Every task has an owner, every step has a deadline."
    },
    {
      "title": "Automated Nudges",
      "body": "Reminders fire at the right moment. When a step is overdue, the right person gets a nudge. No spreadsheets, no manual follow-ups."
    },
    {
      "title": "Full Visibility",
      "body": "See exactly where every new hire is — what's done, what's pending, what needs attention. Your whole onboarding operation in one place."
    }
  ]
},
```

→

```json
"features": {
  "heading": "Everything your implementation needs",
  "items": [
    {
      "title": "Structured Templates",
      "body": "Define repeatable implementation playbooks once. From technical setup to training sessions — every task has an owner, every step has a deadline."
    },
    {
      "title": "Automated Nudges",
      "body": "Reminders fire at the right moment — for your team and your clients. When a step is overdue, the right person gets a nudge. No spreadsheets, no manual follow-ups."
    },
    {
      "title": "Client-Facing Portal",
      "body": "Every client sees their own implementation progress. What's done, what's pending, what needs their attention. Fewer status meetings, more trust."
    }
  ]
},
```

- [ ] **Step 3: Update howItWorks strings**

Replace in `src/i18n/en/common.json`:

```json
"howItWorks": {
  "heading": "How it works",
  "steps": [
    {
      "title": "Build Paths",
      "body": "Combine Templates from across your organization into structured implementation engagements for each client."
    },
    {
      "title": "Assign New Hires",
      "body": "Add people to a path and set their start date. The journey begins automatically."
    },
    {
      "title": "Track Progress",
      "body": "Monitor every step across every new hire. See what's complete, pending, or overdue."
    },
    {
      "title": "Stay on Course",
      "body": "Automated nudges keep everyone moving. Nothing slips through the cracks."
    }
  ]
},
```

→

```json
"howItWorks": {
  "heading": "How it works",
  "steps": [
    {
      "title": "Build Templates",
      "body": "Create reusable implementation playbooks for Integration, Training, Compliance, and more. Every task has a type, an owner, and a timeline."
    },
    {
      "title": "Create Engagements",
      "body": "Assign a client, pick your Templates, and set the kickoff date. The implementation timeline is generated automatically."
    },
    {
      "title": "Track Progress",
      "body": "Monitor every engagement across every client. See what's complete, pending, or overdue — your team and your clients both have visibility."
    },
    {
      "title": "Stay on Course",
      "body": "Automated nudges keep your team and your clients moving. Nothing slips through the cracks."
    }
  ]
},
```

- [ ] **Step 4: Update CTA strings**

Replace in `src/i18n/en/common.json`:

```json
"cta": {
  "heading": "Ready to transform onboarding?",
  "body": "Set up your company in under two minutes. No credit card required.",
  "button": "Create your account"
}
```

→

```json
"cta": {
  "heading": "Ready to streamline your implementations?",
  "body": "Set up your organization in under two minutes. No credit card required.",
  "button": "Create your account"
}
```

- [ ] **Step 5: Type-check and verify JSON is valid**

Run: `npx tsc --noEmit --pretty 2>&1 | head -20`
Expected: No errors related to i18n changes.

- [ ] **Step 6: Commit**

```bash
git add src/i18n/en/common.json
git commit -m "feat: remap homepage copy from employee onboarding to client implementation"
```

---

### Task 2: Update HeroProgress timeline labels

**Files:**
- Modify: `src/components/hero-progress.tsx` (lines 5-13)

- [ ] **Step 1: Update phase labels**

Replace in `src/components/hero-progress.tsx`:

```ts
const phases = ["Preboarding", "Wk 1", "Wk 2", "Wk 3", "Wk 4+"] as const;
```

→

```ts
const phases = ["Kickoff", "Setup", "Configure", "Train", "Go-Live"] as const;
```

- [ ] **Step 2: Update workstream labels**

Replace in `src/components/hero-progress.tsx`:

```ts
const streams = [
  { label: "HR & Admin", start: 0, end: 3, color: "#2563EB" },
  { label: "IT & Tools", start: 0, end: 1, color: "#0D9488" },
  { label: "Compliance", start: 1, end: 4, color: "#D97706" },
  { label: "Team & Culture", start: 3, end: 5, color: "#7C3AED" },
  { label: "Role Mastery", start: 3, end: 5, color: "#DB2777" },
];
```

→

```ts
const streams = [
  { label: "Integration", start: 0, end: 3, color: "#2563EB" },
  { label: "Data Migration", start: 0, end: 1, color: "#0D9488" },
  { label: "Compliance", start: 1, end: 4, color: "#D97706" },
  { label: "Training", start: 3, end: 5, color: "#7C3AED" },
  { label: "Launch", start: 3, end: 5, color: "#DB2777" },
];
```

- [ ] **Step 3: Type-check**

Run: `npx tsc --noEmit --pretty 2>&1 | head -20`
Expected: No errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/hero-progress.tsx
git commit -m "feat: remap hero timeline labels to client implementation phases"
```

---

### Task 3: End-to-end verification

- [ ] **Step 1: Verify dev server compiles**

Run: `pnpm dev` (let it start, then kill after confirming no compilation errors)
Verify: No red-box errors in the terminal.

- [ ] **Step 2: Final type-check**

Run: `npx tsc --noEmit`
Expected: Exit code 0, no errors.
