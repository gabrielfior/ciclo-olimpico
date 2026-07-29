# OBMEP Central de Estudos — backend setup

Per-user progress (class + name + 4-digit PIN) with a per-class teacher dashboard,
backed by Supabase and served by this Next.js app on Vercel. The browser never
talks to Supabase directly — it calls `/api/obmep/*`, and only the server holds
the Supabase **service-role** key.

## Pages
- Student study hub: **`/obmep/index.html`**
- Teacher dashboard: **`/obmep/professor.html`**

Without env vars the API returns `503` and the study page silently falls back to
**local mode** (progress saved in the browser only) — so local dev works with no setup.

## 1. Create a Supabase project
Create a project, then run **`supabase/schema.sql`** in the SQL editor (creates
`classes`, `students`, `progress` with deny-all RLS).

## 2. Set env vars (Vercel → Project → Settings → Environment Variables)
See `.env.example`:
- `OBMEP_SUPABASE_URL`
- `OBMEP_SUPABASE_SERVICE_KEY` (the **service_role** key — secret)
- `OBMEP_SESSION_SECRET` (long random string; signs session cookies)
- `OBMEP_ADMIN_SECRET` (long random string; guards the seed endpoint)

## 3. Seed a class + roster
Pre-load each class's roster and set its teacher PIN. Students start **unclaimed**
and set their own PIN on first login.

```bash
curl -X POST https://YOUR-APP.vercel.app/api/obmep/admin/seed \
  -H 'content-type: application/json' \
  -d '{
    "secret": "<OBMEP_ADMIN_SECRET>",
    "class": { "name": "Turma 9A", "ano": 2026, "teacherPin": "4821" },
    "students": ["Ana Silva", "Bruno Costa", "Carla Dias"]
  }'
```

## How identity works (anti-impersonation)
- A student picks **class → name → PIN**. First login **claims** the name by
  setting its PIN; later logins must match. PINs are scrypt-hashed server-side.
- The server returns a signed, httpOnly session cookie scoped to that student, so
  progress writes can't be forged for another student without their PIN.
- The **teacher** opens `/obmep/professor.html`, picks the class, enters the
  **per-class teacher PIN**, and can view roster progress and **reset a student's
  PIN** (recovers forgotten/hijacked names).

## API surface
`GET /api/obmep/classes` · `GET /api/obmep/classes/[id]/students` ·
`POST /api/obmep/session` · `GET|POST /api/obmep/progress` · `POST /api/obmep/logout` ·
`POST /api/obmep/teacher/session` · `GET /api/obmep/teacher/overview` ·
`POST /api/obmep/teacher/reset-pin` · `POST /api/obmep/admin/seed`

## Notes / next steps
- Teacher dashboard currently shows per-level done counts (of 30/level) + PIN reset.
  A per-topic heatmap is a straightforward follow-up (embed the question→topic map).
- Build warns about a stray `pnpm-lock.yaml` above the repo picking the wrong
  workspace root; harmless. Silence with `turbopack.root` in `next.config.ts` if desired.
