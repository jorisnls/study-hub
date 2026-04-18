# StudyHub

Minimal deadline tracker for university students. See [CLAUDE.md](CLAUDE.md) for scope.

## Setup

### 1. Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. SQL editor → run [`supabase/schema.sql`](supabase/schema.sql).
3. Authentication → Providers → enable **Google**.
   - In [Google Cloud Console](https://console.cloud.google.com), create an OAuth 2.0 Client ID (Web application).
   - Authorized redirect URI: `https://YOUR-PROJECT.supabase.co/auth/v1/callback`
   - Paste the client ID and secret into Supabase.
4. Settings → API → copy **Project URL** and **anon public key**.

### 2. Local env

```bash
cp .env.local.example .env.local
# fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
```

### 3. Run

```bash
npm install   # already done if you scaffolded
npm run dev
```

Open http://localhost:3000.

## Stack

Next.js 16 (App Router) · Supabase (Auth + Postgres + RLS) · Tailwind v4 · shadcn/ui.
