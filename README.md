# teamdock

Structured onboarding platform — build cross-department onboarding paths, track progress, and automate nudges so every new hire gets from offer letter to full productivity.

## Prerequisites

- **Node.js** 20+
- **pnpm** (recommended) or npm
- **PostgreSQL** database (Neon serverless recommended)
- **Plunk** account for transactional email (verification, password reset)

## Getting started

### 1. Clone and install

```bash
git clone <repo-url>
cd teamdock
pnpm install
```

### 2. Environment variables

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

| Variable             | Description                                   |
| -------------------- | --------------------------------------------- |
| `DATABASE_URL`       | Neon PostgreSQL connection string             |
| `BETTER_AUTH_SECRET` | Random 32+ char secret for session encryption |
| `BETTER_AUTH_URL`    | App URL (default `http://localhost:3000`)     |
| `UPLOADTHING_TOKEN`  | UploadThing token for file uploads            |
| `PLUNK_API_KEY`      | Plunk API key for transactional emails        |
| `PLUNK_FROM_EMAIL`   | Verified sender email in Plunk                |

### 3. Database

The project uses **Drizzle ORM** with **Neon PostgreSQL**. Schema is defined in `src/lib/db/schema.ts`.

**Push schema to an empty database:**

```bash
npx drizzle-kit push
```

**Generate and apply migrations:**

```bash
npx drizzle-kit generate
npx drizzle-kit migrate
```

### 4. Start dev server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Email verification

Sign-up requires email verification. Users receive a verification link via **Plunk** after creating an account. The app uses:

- `PLUNK_API_KEY` — API key from [useplunk.com](https://useplunk.com)
- `PLUNK_FROM_EMAIL` — verified sender email in your Plunk dashboard

Without valid Plunk credentials, emails will be silently skipped and logged as warnings. The `sendEmail` utility lives at `src/lib/email.ts`.

## Project structure

```
src/
├── app/
│   ├── (auth)/              # Public auth pages (login, signup, forgot/reset password)
│   ├── app/                 # Protected dashboard routes
│   ├── api/                 # API routes (Better Auth, UploadThing)
│   ├── layout.tsx           # Root layout (i18n + providers)
│   └── page.tsx             # Public homepage
├── components/              # Shared UI components
│   ├── app-layout.tsx       # Dashboard shell (sidebar + content)
│   ├── app-sidebar.tsx      # Sidebar navigation
│   ├── public-header.tsx    # Header for public pages
│   └── public-layout.tsx    # Layout wrapper for public pages
├── i18n/
│   └── en/                  # English translation namespaces
│       ├── common.json      # App strings, auth, navigation
│       └── validation.json  # Form validation messages
├── lib/
│   ├── auth.ts              # Better Auth server config
│   ├── auth-client.ts       # Better Auth client
│   ├── db/
│   │   └── schema.ts        # Drizzle schema (user, session, account, verification, company, companyUser)
│   ├── email.ts             # Plunk sendEmail utility
│   └── utils.ts             # shadcn/ui utilities
└── proxy.ts                 # Route protection (public vs. auth-required paths)
```

## Internationalization

All user-facing strings live in `src/i18n/en/`. Never hardcode text in components — use translation keys:

```tsx
const { t } = useTranslation();
<h1>{t("home.hero.headline")}</h1>;
```

Add new namespaces as `src/i18n/en/<domain>.json` as the model grows.

## License

Proprietary — all rights reserved.
