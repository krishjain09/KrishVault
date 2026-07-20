# KrishVault

A private, premium engineering knowledge platform — Next.js 14 (App Router) + TypeScript + Tailwind + Supabase.

## 1. Set up Supabase

1. Create a new project at supabase.com.
2. Open the SQL Editor, run `supabase/schema.sql`, then run `supabase/migrations/002_engagement.sql` (adds reading streaks, pinned modules, and weekly reading activity — needed for the dashboard).
3. In **Storage**, create a bucket named `pdfs` (private, not public).
4. In **Project Settings → API**, copy your Project URL, `anon` key, and `service_role` key.
5. Insert your first access code (and mark it admin) directly in the SQL Editor:
   ```sql
   insert into access_codes (code, label, is_admin_code)
   values ('KrishAdmin', 'Krish - admin', true);
   ```

## 2. Configure environment variables

Copy `.env.local.example` to `.env.local` and fill in the three Supabase values from step 1.

## 3. Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000 — you'll land on `/unlock`. Enter the access code you created above.

## 4. Add content

Sign in with your admin code, go to `/admin`, create a category named exactly **"LLD"** (or "Low Level Design") — click into it and hit **Generate Default Modules** to instantly create all sixteen standard modules (Introduction through Interview Preparation) instead of typing them one by one. For any other category, add modules manually the same way. Then go to `/admin/upload`, pick the category, and either drop PDFs directly onto a module row or drag an entire folder onto the page — if the folder's name matches a module title, its PDFs upload straight into that module.

## 5. Deploy

Push to a GitHub repo and import it into Vercel (or your host of choice). Add the same three environment variables in the host's dashboard. No other config needed — the app is a standard Next.js App Router project.

## What's in the redesign

- **Dashboard**: reading streak with a 7-day activity chart, pinned modules, continue-reading rail with circular progress rings, quick-search bar wired to the same ⌘K palette as the sidebar.
- **Library**: Netflix-style shelves on the index page, rich module cards (cover, progress ring, hours estimate, last-opened, pin toggle) on category pages.
- **Reader**: floating glass toolbar instead of a docked bar, keyboard-first navigation (`j`/`k`/arrows to page, `b` to bookmark, `n` for a slide-up note composer, `f` for fullscreen).
- **Admin**: categories page doubles as a module manager (expand a category to rename/publish/delete modules inline, or generate the default LLD set); upload page is per-module drag targets instead of a two-dropdown form.
- **Navigation feel**: animated route transitions and a `loading.tsx` skeleton per route segment so switching pages shows an instant premium skeleton instead of a blank flash.

## Notes on scope

- **PDF protection is intentionally "casual," not DRM.** The reader has no download/print button, but this is a personal-library convenience layer for trusted readers, not a piracy-proof system — see the architecture doc for why that tradeoff is deliberate.
- **RLS**: content tables use RLS for published-content reads; reader-owned data (bookmarks/notes/progress) is filtered server-side by `reader_id` via the service-role key, since the app doesn't use Supabase Auth sessions. Details are commented in `supabase/schema.sql`.
- **PWA**: `public/manifest.json` and icons are included; installable on Chrome/Edge (desktop + Android) once deployed over HTTPS.
