# Didion — Deployment Guide

A personal reading journal with magic-link auth and AI-powered insights.
Stack: **Vite + React** → **Netlify** (hosting + serverless) → **Supabase** (auth + database) → **Anthropic API** (AI features).

---

## 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up / sign in.
2. Click **New Project**. Choose a name (e.g. `didion`) and set a database password.
3. Wait for the project to finish provisioning (~1 min).

### Run the database migration

4. In your Supabase dashboard, go to **SQL Editor** (left sidebar).
5. Click **New query** and paste the entire contents of `supabase/migrations/001_create_books.sql`.
6. Click **Run**. You should see "Success" — this creates the `books` table with Row Level Security.

### Enable Magic Link auth

7. Go to **Authentication → Providers** in the sidebar.
8. Under **Email**, make sure it's **enabled**.
9. Toggle **"Confirm email"** to ON (this is the magic link flow).
10. Under **Authentication → URL Configuration**, set:
    - **Site URL**: `http://localhost:3000` (for local dev — you'll update this after deploy)
    - **Redirect URLs**: add `http://localhost:3000` AND your future Netlify URL, e.g. `https://didion.netlify.app`

### Copy your API keys

11. Go to **Settings → API**.
12. Copy the **Project URL** (e.g. `https://abc123.supabase.co`).
13. Copy the **anon / public** key (starts with `eyJ...`).

---

## 2. Get an Anthropic API Key

1. Go to [console.anthropic.com](https://console.anthropic.com).
2. Create an API key under **API Keys**.
3. Copy the key (starts with `sk-ant-...`). This powers the "Ask AI" feature.

---

## 3. Local Development

```bash
# Clone or copy the project files
cd didion

# Install dependencies
npm install

# Create your .env file
cp .env.example .env
```

Edit `.env` with your real values:

```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...your-anon-key
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

```bash
# Start the dev server
npm run dev
```

Open `http://localhost:3000`. You should see the Didion login page.

> **Note:** The AI "Ask" feature calls `/.netlify/functions/ask`, which only works when deployed to Netlify (or using `netlify dev` locally). To test locally with functions:
>
> ```bash
> npm install -g netlify-cli
> netlify dev
> ```

---

## 4. Deploy to Netlify

### Option A: Via Git (recommended)

1. Push your project to a GitHub/GitLab repo.
2. Go to [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing project**.
3. Connect your repo.
4. Netlify will auto-detect the build settings from `netlify.toml`. Confirm:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
5. Before deploying, go to **Site settings → Environment variables** and add:

| Key                      | Value                              |
|--------------------------|------------------------------------|
| `VITE_SUPABASE_URL`     | `https://your-project.supabase.co` |
| `VITE_SUPABASE_ANON_KEY`| `eyJ...your-anon-key`              |
| `ANTHROPIC_API_KEY`     | `sk-ant-your-key`                  |

6. Trigger a deploy (or it deploys automatically on push).

### Option B: Manual deploy

```bash
npm run build
netlify deploy --prod --dir=dist
```

---

## 5. Post-Deploy: Update Supabase URLs

Once your Netlify site is live (e.g. `https://didion.netlify.app`):

1. Go back to **Supabase → Authentication → URL Configuration**.
2. Update **Site URL** to your Netlify URL: `https://didion.netlify.app`
3. Add your Netlify URL to **Redirect URLs**: `https://didion.netlify.app`

This ensures magic link emails redirect to the correct site.

---

## 6. Optional: Custom Domain

1. In Netlify, go to **Domain settings** → **Add custom domain**.
2. Follow the DNS instructions.
3. Update the Supabase **Site URL** and **Redirect URLs** to your custom domain.

---

## Project Structure

```
didion/
├── index.html                          # HTML shell
├── netlify.toml                        # Netlify build + redirect config
├── package.json
├── vite.config.js
├── .env.example                        # Env var template
├── public/
│   └── favicon.svg
├── netlify/
│   └── functions/
│       └── ask.js                      # Serverless AI proxy (keeps API key secret)
├── src/
│   ├── main.jsx                        # React entry
│   ├── App.jsx                         # Route definitions
│   ├── index.css                       # Global styles + CSS variables
│   ├── lib/
│   │   ├── supabase.js                 # Supabase client init
│   │   └── auth.jsx                    # Auth context + magic link
│   ├── components/
│   │   ├── StarRating.jsx              # Rating input + display
│   │   ├── BookForm.jsx                # Add / edit book form
│   │   ├── BookList.jsx                # Collection with search + sort
│   │   └── AskPanel.jsx               # AI query interface
│   └── pages/
│       ├── LoginPage.jsx               # Magic link sign-in
│       └── Dashboard.jsx               # Main app shell
└── supabase/
    └── migrations/
        └── 001_create_books.sql        # DB schema + RLS policies
```

---

## Architecture Notes

- **Auth**: Supabase magic link (passwordless email). Session is managed client-side via `@supabase/supabase-js`. The auth context (`lib/auth.jsx`) provides `user`, `signInWithMagicLink`, and `signOut` to all components.

- **Database**: A single `books` table with Row Level Security. Each user can only read/write their own rows — enforced at the database level, not just in app code.

- **AI Ask**: The "Ask AI" feature sends book data to a **Netlify serverless function** (`netlify/functions/ask.js`) which calls the Anthropic API. This keeps your API key server-side and never exposed to the browser.

- **No passwords stored**: Magic link auth means you never handle or store passwords. Supabase handles the entire auth flow.
