<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

# Development Guidelines

## Tech Stack

| Concern | Choice |
| --- | --- |
| Frontend + Backend | Next.js 16 (App Router) |
| Styling | Tailwind CSS + shadcn/ui |
| Data fetching | TanStack Query |
| Database | PostgreSQL (Neon serverless) |
| ORM | Drizzle |
| Auth | Better Auth |
| Email | Plunk |
| File storage | UploadThing |
| i18n | i18next (English default, namespace-based) |

## Project Structure

```text
src/
├── app/
│   ├── (auth)/              # Public auth pages (login, signup, forgot/reset password)
│   ├── app/                 # Protected dashboard routes (/app, /app/engagements, ...)
│   ├── api/                 # API route handlers (Better Auth, UploadThing, resources)
│   ├── layout.tsx           # Root layout (I18nProvider → Providers → children)
│   └── page.tsx             # Public homepage
├── components/              # Shared UI components
│   ├── ui/                  # shadcn/ui primitives (button, ...)
│   ├── app-layout.tsx       # Shell for authenticated pages (sidebar + content)
│   ├── app-sidebar.tsx      # Sidebar navigation with nav groups
│   ├── public-header.tsx    # Header for public pages
│   └── public-layout.tsx    # Layout wrapper for public pages (header + main)
├── i18n/
│   ├── client.ts            # i18next init (LanguageDetector + React)
│   ├── settings.ts          # fallbackLng, languages, defaultNS
│   └── en/                  # English translation namespaces
│       ├── common.json      # App strings, nav, auth, dashboard, home
│       └── validation.json  # Form validation messages
├── lib/
│   ├── auth.ts              # Better Auth server config
│   ├── auth-client.ts       # Better Auth client (createAuthClient)
│   ├── db/
│   │   ├── index.ts         # Drizzle + Neon client
│   │   └── schema.ts        # All tables, indexes, relations
│   ├── email.ts             # Plunk sendEmail utility
│   └── utils.ts             # cn() helper
└── proxy.ts                 # Route protection (public vs. auth-required)
```

## Internationalization

All user-facing text must come from i18n locale files. Never hardcode strings in JSX.

```tsx
import { useTranslation } from "react-i18next";

function Component() {
  const { t } = useTranslation();
  return <h1>{t("app.name")}</h1>;
}
```

- `src/i18n/en/common.json` — app-level strings (names, labels, navigation, pages)
- `src/i18n/en/validation.json` — form validation and error messages
- Add new namespaces in `src/i18n/en/` as the domain model grows (e.g., `templates.json`, `engagements.json`)
- i18next uses `{{variable}}` for interpolation: `t("key", { email })` with `"text with {{email}}"`

## Database Schema

### Conventions

- **Better Auth tables**: `user`, `session`, `account`, `verification` — use `text("id")` primary keys (Better Auth convention)
- **Business tables**: `organization`, `organizationUser`, `team`, `template`, `engagement`, `task`, `client` — use `uuid("id").defaultRandom()` primary keys
- **Foreign keys**: always add `onDelete: "cascade"` for tenant-scoped tables
- **Indexes**: name as `table_column_idx`, defined via the third argument to `pgTable`
- **Timestamps**: `createdAt` uses `defaultNow()`; `updatedAt` uses `defaultNow().$onUpdate(() => new Date())`
- **Relations**: defined with `relations()` after all table definitions
- **Multi-tenancy**: all business tables include an `organizationId` FK → `organization.id`

### Adding a New Table

```ts
export const example = pgTable(
  "example",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (t) => [index("example_organizationId_idx").on(t.organizationId)],
);
```

### Schema Change Workflow

```bash
# Edit src/lib/db/schema.ts, then:
npx drizzle-kit generate   # creates migration in drizzle/
npx drizzle-kit migrate    # applies to database
# Or for dev: npx drizzle-kit push
```

## Auth

### Better Auth Configuration

- Configured in `src/lib/auth.ts` with `databaseHooks` for multi-tenant signup
- `user.create.before`: reads `companyName` from `context.body`, creates Organization, returns modified user data
- `user.create.after`: creates `organizationUser` join record with `role: "admin"` (org creators) or the invited role
- `session.create.before`: queries user's `companies` array, sets `activeCompanyId` to first organization
- Email verification: `requireEmailVerification: true`, `sendOnSignUp: true`, `autoSignInAfterVerification: true`
- Password reset: `sendResetPassword` callback sends Plunk email with reset link
- Schema passed **explicitly** to drizzleAdapter (not as wildcard): `{ user, session, account, verification }`
- Session additional fields: `activeCompanyId`
- User additional fields: `companies` (string[]), `role` (string)

### Client

```ts
import { signIn, signUp, signOut, useSession } from "@/lib/auth-client";
```

- Forgot password: `authClient.requestPasswordReset({ email, redirectTo })`
- Reset password: `authClient.resetPassword({ newPassword, token })`
- Extra fields on signup (like `companyName`) require `as never` cast due to type narrowing

### RBAC

API routes enforce role via helpers in `src/lib/auth-helpers.ts`:

- `requireAuth` — any authenticated user with active organization membership
- `requireAdmin` — admin role only
- `requireMember` — admin or member role
- `requireClient` — client role, scoped to own engagement
- `requireEngagementAccess` — admin (full access), member/client (scoped to owned/assigned engagements)

Roles: `admin` (PM/implementation manager), `member` (team member), `client` (portal-only access).

```ts
async function requireAdmin(request: NextRequest) {
  // Check session exists → get userId and activeCompanyId
  // Query organizationUser for role in active organization
  // Return 403 if role !== "admin"
  // Return { userId, organizationId, role } on success
}
```

Caller pattern:

```ts
const authz = await requireAdmin(request);
if ("error" in authz) return authz.error;
```

## API Routes

### Route Conventions

- File: `src/app/api/<resource>/route.ts` for list/create, `src/app/api/<resource>/[id]/route.ts` for update/delete
- Export named functions: `GET`, `POST`, `PATCH`, `DELETE`
- `params` in Next.js 16: `{ params: Promise<{ id: string }> }` — must `await`
- Request body via `await request.json()`, validated manually (no Zod required for simple CRUD)
- Slug auto-generated from name: `name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")`
- Queries scoped to `activeCompanyId` (current organization) from session
- Drizzle: `.returning()` on insert/update/delete to get the modified row
- Response shape: `{ <resource>: row }` or `{ <resources>: rows[] }`, errors: `{ message: string }`

## Route Protection

`src/proxy.ts` — Next.js 16 replaces `middleware.ts` with `proxy.ts`:

- `publicPaths` array: `["/login", "/signup", "/forgot-password", "/reset-password", "/api/auth", "/api/uploadthing"]`
- Homepage `/` is public
- `/app/*` routes require `better-auth.session_token` cookie
- Redirect to `/login?callbackUrl=<original>` when unauthenticated

## Design System (Fluent 2)

### Tokens

- **Border radius**: `rounded-[4px]` on all controls (buttons, inputs, cards use `rounded-lg`)
- **Transitions**: `cubic-bezier(0.33, 0.0, 0.67, 1.0)` (deceleration curve) on all interactive elements
- **Active state**: `active:scale-[0.98]` on buttons, links, sidebar items
- **Focus**: `focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background`
- **Elevation**: cards use `boxShadow: "0 1px 2px rgba(0,0,0,0.12)"`
- **Semantic colors**: use CSS token classes (`bg-card`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `text-primary-foreground`, `border-border`, `bg-sidebar`, `text-sidebar-foreground`)

### Component Patterns

```tsx
// Primary button
<button className="inline-flex h-8 items-center rounded-[4px] bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-100 hover:bg-[#115EA3] active:scale-[0.98]"
  style={{ transitionTimingFunction: "cubic-bezier(0.33, 0.0, 0.67, 1.0)" }}>
  Label
</button>

// Input
<input className="block w-full rounded-[4px] border border-input bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
  style={{ transitionTimingFunction: "cubic-bezier(0.33, 0.0, 0.67, 1.0)" }} />
```

### State Handling

- **Loading**: skeleton rows with `bg-card border border-border rounded-lg animate-pulse`
- **Error**: `rounded-[4px] border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive` with `role="alert"`
- **Empty**: centered `text-sm text-muted-foreground` message with a CTA

## Data Fetching

TanStack Query in client components:

```tsx
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const { data, isLoading, isError } = useQuery({
  queryKey: ["resource"],
  queryFn: async () => {
    const res = await fetch("/api/resource");
    if (!res.ok) throw new Error("Failed");
    const json = await res.json();
    return json.resource as Type[];
  },
});

const mutation = useMutation({
  mutationFn: async (body) => { /* fetch call */ },
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ["resource"] }),
  onError: (err: Error) => setError(err.message),
});
```

## Email

Plunk REST API via `sendEmail()` in `src/lib/email.ts`:

```ts
import { sendEmail } from "@/lib/email";

await sendEmail({
  to: user.email,
  subject: "Subject line",
  html: "<p>HTML body</p>",
});
```

- Silently skips if `PLUNK_API_KEY` env var is not set (logs warning)
- `PLUNK_FROM_EMAIL` must be a verified sender in the Plunk dashboard
- Use for verification emails, password reset, and future notification nudges

## Commands Quick Reference

```bash
pnpm dev                 # Start dev server (Turbopack)
pnpm build               # Production build
npx tsc --noEmit         # Type check
npx drizzle-kit generate # Generate migration from schema changes
npx drizzle-kit push     # Push schema directly to DB (dev)
```
