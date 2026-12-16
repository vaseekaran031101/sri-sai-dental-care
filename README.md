# SRI SAI DENTAL CARE — website (Madurai)

The clinic's website, ready to go live for free. Built with React 19,
Vite and Meta's Astryx design system (Matcha theme — pale mint/sage
and pearl, no navy anywhere).

**The clinic, from Google Maps (checked 2026-12-15):** SRI SAI DENTAL
CARE, 2nd St, Krishnapuram Colony Main Rd, Indira Nagar,
Viswanathapuram, Krishnapuram Colony, Madurai, Tamil Nadu 625014.
Phone 090437 51070. Hours: Monday–Saturday 9:30 AM–9 PM, Sunday
10 AM–2:30 PM. 4.8 stars, 41 Google reviews. Tagline: "smile, it
let's your teeth breathe".

**What is on the site:** hero ("Flawless smiles, crafted with care."),
treatments, why us, your visit in three steps, visit us (address,
phone, hours, Google Maps link), a booking form, draft FAQs, and
Terms of Use / Privacy Policy in the footer. There is a separate
admin page (the "Admin" button) where the clinic sees bookings and
edits timings and services.

**WhatsApp:** the WhatsApp buttons open a chat to the clinic phone
from Google Maps — WhatsApp on that number is **not confirmed** yet,
so the site says so honestly. Please check with the clinic.

## How to go live — 3 steps (free, no domain)

**Step 1 — Put this folder on GitHub.** Sign in to GitHub yourself
(no one else can do this for you), create a new empty repository,
and push this folder to it:

```bash
git init
git add .
git commit -m "SRI SAI DENTAL CARE website"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

**Step 2 — Turn the site on.** Pick one:

- **GitHub Pages (easiest):** in the repo, go to Settings → Pages →
  under "Build and deployment", choose **GitHub Actions**. The file
  `.github/workflows/deploy.yml` in this folder then builds and
  publishes the site automatically on every push. Your link will be
  `https://<your-username>.github.io/<your-repo>/`.
- **Render (also free):** on Render, New → Static Site → connect the
  repo. Render reads `render.yaml` in this folder: build command
  `npm ci && npm run build`, publish directory `dist`. Your link
  will be `https://<name>.onrender.com`.

**Step 3 — Shared bookings (optional, but recommended).** Without
this step the site works fully, but each booking is saved only in
that visitor's own browser — the clinic will not see it on another
device. To make every booking appear on the admin page:

1. Create a free project at [supabase.com](https://supabase.com)
   (free plan, no card needed).
2. In Supabase, open the SQL Editor, paste the whole file
   `supabase/schema.sql` from this folder, and run it. This creates
   the `appointments` and `clinic_settings` tables.
3. In Supabase, go to Settings → API and copy the Project URL and
   the `anon` `public` key.
4. Paste them as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`:
   - **GitHub Pages:** repo Settings → Secrets and variables →
     Actions → New repository secret (one for each). Then re-run the
     workflow (Actions → Deploy to GitHub Pages → Run workflow), or
     push any small change.
   - **Render:** the site's dashboard → Environment → add both as
     environment variables, then redeploy.
5. Test it: book from your phone, then open the admin page on your
   laptop — the booking should be there.

## What works without Supabase

Everything. The site, the booking form, the admin page, timings and
services all work with no keys at all — the only difference is that
bookings are stored in each visitor's own browser (localStorage), so
the clinic sees a booking only on the device it was made on.

## Admin page — demo password

The admin page is password-protected. The **demo password is
`sai-admin-2026`**. Three wrong tries lock the form for 30 seconds.

⚠️ **The clinic must change this password before real patient
details go through the site.** It is a demo password, checked in the
browser only — it keeps casual visitors out, but it is not real
security. To change it: in `src/App.tsx`, replace the
`ADMIN_PASSWORD_HASH` value with the SHA-256 hash of the new password
(you can get one with `node -e
"console.log(require('crypto').createHash('sha256').update('new-password').digest('hex'))"`),
then rebuild and redeploy. For real patient records, move admin
behind a proper login and tighten the Supabase policies in
`supabase/schema.sql` (they are deliberately open for the demo).

## Run it on your own computer

```bash
npm install
npm run dev      # preview at http://localhost:5173
npm run build    # production build into dist/
npm run preview  # preview the production build
```

Copy `.env.example` to `.env` and fill in the two Supabase values to
test shared bookings locally. Never commit a real `.env` — it is
ignored by git.

## How bookings work (for the technically curious)

`src/lib/store.ts` is the booking store. When `VITE_SUPABASE_URL`
and `VITE_SUPABASE_ANON_KEY` are set, bookings and clinic settings
read and write Supabase tables; when they are not set, the same code
falls back to the browser's localStorage keys
`sri-sai-dental-appointments-v1`, `sri-sai-dental-settings-v1` and
`sri-sai-dental-services-v1`. Admin can mark bookings Done / Cancel /
Reopen, search by name, phone, treatment or date, filter by status,
and add a test booking.

## What the site does NOT claim

No doctor name, no prices and no patient testimonials anywhere —
none of those are published for this clinic, so the site does not
invent them. The FAQs are a first draft for the clinic to review;
the clinic should replace the answers with its own.
