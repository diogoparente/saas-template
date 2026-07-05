# Project Scaffold Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold the full Next.js project with all infrastructure wired: App Router, Tailwind CSS, shadcn/ui, Drizzle ORM + Neon, Better Auth (multi-tenant), UploadThing, TanStack Query, i18next, and the agreed folder structure.

**Architecture:** Standard `create-next-app` base with App Router. Each infrastructure concern gets its own config file and is wired into `src/app/layout.tsx` via providers. Database connection lives in `src/lib/db/`. Deep modules go in `src/engine/` as pure-logic modules with no I/O.

**Tech Stack:** Next.js 16 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Drizzle ORM, Neon PostgreSQL (serverless driver), Better Auth, UploadThing, TanStack Query v5, i18next

---

### Task 1: Scaffold Next.js with App Router

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`, `public/`
- Note: Tailwind v4 uses CSS-based config (`@theme` in globals.css) — no `tailwind.config.ts` is generated

- [ ] **Step 1: Run create-next-app**

```bash
cd /Users/diogo/repositories/enboarder-clone && npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --no-turbopack --use-npm
```

- [ ] **Step 2: Verify it starts**

```bash
npm run dev
# Visit http://localhost:3000 — should show the default Next.js page
# Then kill the dev server (Ctrl+C)
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: scaffold Next.js App Router with TypeScript and Tailwind (#1)"
```

---

### Task 2: Install all project dependencies

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install shadcn/ui CLI and initialize**

```bash
npx shadcn@latest init -d --base-color zinc
```

- [ ] **Step 2: Install database dependencies**

```bash
npm install drizzle-orm @neondatabase/serverless
npm install -D drizzle-kit dotenv
```

- [ ] **Step 3: Install Better Auth**

```bash
npm install better-auth
```

- [ ] **Step 4: Install UploadThing**

```bash
npm install uploadthing @uploadthing/react
```

- [ ] **Step 5: Install TanStack Query**

```bash
npm install @tanstack/react-query
```

- [ ] **Step 6: Install i18next**

```bash
npm install i18next react-i18next i18next-browser-languagedetector i18next-http-backend
```

- [ ] **Step 7: Install utility dependencies**

```bash
npm install clsx tailwind-merge
```

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: install all project dependencies (#1)"
```

---

### Task 3: Create folder structure

**Files:**
- Create: `src/engine/.gitkeep`, `src/engine/path/.gitkeep`, `src/engine/execution/.gitkeep`, `src/engine/notification/.gitkeep`, `src/engine/form/.gitkeep`, `src/lib/.gitkeep`, `src/lib/db/.gitkeep`, `src/i18n/.gitkeep`, `src/components/ui/.gitkeep`
- Modify: `.gitignore` (ensure `.env` and `.env.local` are listed)

- [ ] **Step 1: Create the directory structure**

```bash
mkdir -p src/engine/{path,execution,notification,form}
mkdir -p src/lib/db
mkdir -p src/i18n/en
mkdir -p src/components/ui
```

- [ ] **Step 2: Create .gitkeep files for empty directories**

```bash
touch src/engine/path/.gitkeep
touch src/engine/execution/.gitkeep
touch src/engine/notification/.gitkeep
touch src/engine/form/.gitkeep
touch src/i18n/en/.gitkeep
```

- [ ] **Step 3: Verify .env.local is in .gitignore**

```bash
grep -q '\.env\*' .gitignore || echo '.env*' >> .gitignore
grep -q '!.env.example' .gitignore || echo '!.env.example' >> .gitignore
```

- [ ] **Step 4: Create .env.example**

Create `src/../.env.example`:
```
DATABASE_URL=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
UPLOADTHING_TOKEN=
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: create folder structure and env template (#1)"
```

---

### Task 4: Configure Drizzle ORM with Neon

**Files:**
- Create: `src/lib/db/schema.ts`, `src/lib/db/index.ts`, `drizzle.config.ts`

- [ ] **Step 1: Write Drizzle config**

Create `drizzle.config.ts`:
```typescript
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
```

- [ ] **Step 2: Write DB connection**

Create `src/lib/db/index.ts`:
```typescript
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

const sql = neon(process.env.DATABASE_URL!);
export const db = drizzle({ client: sql });
```

- [ ] **Step 3: Write initial schema placeholder**

Create `src/lib/db/schema.ts`:
```typescript
import { pgTable, uuid, text, timestamp } from "drizzle-orm/pg-core";

// Placeholder — real tables defined in later issues
export const placeholder = pgTable("placeholder", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
```

- [ ] **Step 4: Add db:generate and db:migrate scripts to package.json**

Edit `package.json` — add to `"scripts"`:
```json
"db:generate": "drizzle-kit generate",
"db:migrate": "drizzle-kit migrate",
"db:studio": "drizzle-kit studio"
```

- [ ] **Step 5: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: configure Drizzle ORM with Neon serverless driver (#1)"
```

---

### Task 5: Configure Better Auth with multi-tenant scaffolding

**Files:**
- Create: `src/lib/auth.ts`, `src/lib/auth-client.ts`, `src/app/api/auth/[...all]/route.ts`

- [ ] **Step 1: Write Better Auth server config**

Create `src/lib/auth.ts`:
```typescript
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  emailAndPassword: {
    enabled: true,
  },
  // Multi-tenant: session carries active companyId
  session: {
    additionalFields: {
      activeCompanyId: {
        type: "string",
      },
    },
  },
  // Additional companies a user belongs to
  user: {
    additionalFields: {
      companies: {
        type: "string[]",
        defaultValue: [],
      },
    },
  },
});
```

- [ ] **Step 2: Write Better Auth client**

Create `src/lib/auth-client.ts`:
```typescript
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
});

export const { signIn, signUp, signOut, useSession } = authClient;
```

- [ ] **Step 3: Write Better Auth API route handler**

Create `src/app/api/auth/[...all]/route.ts`:
```typescript
import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { POST, GET } = toNextJsHandler(auth);
```

- [ ] **Step 4: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: configure Better Auth with multi-tenant session scoping (#1)"
```

---

### Task 6: Configure UploadThing

**Files:**
- Create: `src/lib/uploadthing.ts`, `src/app/api/uploadthing/core.ts`, `src/app/api/uploadthing/route.ts`

- [ ] **Step 1: Write UploadThing server config**

Create `src/lib/uploadthing.ts`:
```typescript
import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";

const f = createUploadthing();

export const ourFileRouter = {
  fileUploader: f({
    image: { maxFileSize: "4MB", maxFileCount: 1 },
    pdf: { maxFileSize: "16MB", maxFileCount: 1 },
    blob: { maxFileSize: "32MB", maxFileCount: 1 },
  }).onUploadComplete(async ({ file }) => {
    return { url: file.url, name: file.name };
  }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
```

- [ ] **Step 2: Write UploadThing route handler**

Create `src/app/api/uploadthing/route.ts`:
```typescript
import { createRouteHandler } from "uploadthing/next";
import { ourFileRouter } from "./core";

export const { GET, POST } = createRouteHandler({
  router: ourFileRouter,
});
```

- [ ] **Step 3: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: configure UploadThing for file storage (#1)"
```

---

### Task 7: Wire TanStack Query provider into app layout

**Files:**
- Create: `src/components/providers.tsx`
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Write providers component**

Create `src/components/providers.tsx`:
```typescript
"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
```

- [ ] **Step 2: Wire Providers into root layout**

Modify `src/app/layout.tsx` — wrap `{children}` with `<Providers>`:

```typescript
import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Enboarder",
  description: "Onboarding path platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: wire TanStack Query provider into app layout (#1)"
```

---

### Task 8: Configure i18next

**Files:**
- Create: `src/i18n/settings.ts`, `src/i18n/client.ts`, `src/i18n/en/common.json`, `src/i18n/en/validation.json`
- Modify: `src/app/layout.tsx` — add I18nProvider

- [ ] **Step 1: Write i18n settings**

Create `src/i18n/settings.ts`:
```typescript
export const fallbackLng = "en";
export const languages = [fallbackLng];
export const defaultNS = "common";

export function getOptions(lng = fallbackLng, ns = defaultNS) {
  return {
    supportedLngs: languages,
    fallbackLng,
    lng,
    fallbackNS: defaultNS,
    defaultNS,
    ns,
  };
}
```

- [ ] **Step 2: Write i18n client**

Create `src/i18n/client.ts`:
```typescript
"use client";

import i18next from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import { getOptions } from "./settings";

import common from "./en/common.json";
import validation from "./en/validation.json";

i18next
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    ...getOptions(),
    resources: {
      en: { common, validation },
    },
    detection: {
      order: ["path", "htmlTag", "cookie", "navigator"],
    },
  });

export default i18next;
```

- [ ] **Step 3: Write namespace translation files**

Create `src/i18n/en/common.json`:
```json
{
  "app": {
    "name": "Enboarder"
  }
}
```

Create `src/i18n/en/validation.json`:
```json
{
  "required": "This field is required"
}
```

- [ ] **Step 4: Wire I18nProvider into layout**

Modify `src/app/layout.tsx` — import and wrap with I18nProvider. The final layout should look like:

```typescript
import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import { I18nProvider } from "@/components/i18n-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Enboarder",
  description: "Onboarding path platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <I18nProvider>
          <Providers>{children}</Providers>
        </I18nProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 5: Create the I18nProvider component**

Create `src/components/i18n-provider.tsx`:
```typescript
"use client";

import { I18nextProvider } from "react-i18next";
import i18next from "@/i18n/client";
import type { ReactNode } from "react";

export function I18nProvider({ children }: { children: ReactNode }) {
  return <I18nextProvider i18n={i18next}>{children}</I18nextProvider>;
}
```

- [ ] **Step 6: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: configure i18next with English default and namespace translations (#1)"
```

---

### Task 9: Add shadcn/ui components and verify app builds

**Files:**
- Create: `src/lib/utils.ts` (shadcn utils)
- Modify: `src/app/page.tsx` — demo page using shadcn components
- Modify: ESLint config for Better Auth

- [ ] **Step 1: Ensure shadcn utils exist**

Create `src/lib/utils.ts`:
```typescript
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 2: Add shadcn Button component**

```bash
npx shadcn@latest add button --yes
```

- [ ] **Step 3: Update page.tsx to verify all infrastructure works**

Modify `src/app/page.tsx`:
```typescript
"use client";

import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";

export default function Home() {
  const { t } = useTranslation();
  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <h1 className="text-2xl font-bold">{t("app.name")}</h1>
        <Button>Get Started</Button>
      </div>
    </main>
  );
}
```

- [ ] **Step 4: Add ESLint rule for Better Auth**

Edit `.eslintrc.json` or `eslint.config.mjs` — add:
```json
{
  "rules": {
    "no-unused-vars": "off",
    "@typescript-eslint/no-unused-vars": "warn"
  }
}
```

- [ ] **Step 5: Build the project**

```bash
npm run build
# Must complete without errors
```

- [ ] **Step 6: Verify `npm run dev` starts without errors**

```bash
npm run dev
# Visit http://localhost:3000 — should show styled page with "Enboarder" and a shadcn Button
# Kill dev server (Ctrl+C)
```

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: add shadcn/ui components and verify full build (#1)"
```

---
