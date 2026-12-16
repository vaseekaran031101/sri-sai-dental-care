-- SRI SAI DENTAL CARE — Supabase schema
-- Run this once in your free Supabase project: SQL Editor → New query
-- → paste → Run. It creates the two tables the site needs.
--
--   appointments    — one row per booking request from the website
--   clinic_settings — a single row (id = 1) holding timings + services
--
-- The anon key is a public key by design, so row-level security is
-- turned on with open policies for the demo: anyone with the site can
-- read and write bookings. That is fine for a booking form, but before
-- real patient details flow through it, tighten the policies (for
-- example: public insert + read, and only an authenticated clinic
-- account can update/delete) and change the demo admin password.

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  service text not null,
  date date not null,
  status text not null default 'Requested'
    check (status in ('Requested', 'Done', 'Cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.clinic_settings (
  id integer primary key,
  weekday_hours text not null default '9:30 AM – 9 PM',
  sunday_hours text not null default '10 AM – 2:30 PM',
  services text[] not null default array[
    'General Checkup & Cleaning',
    'Root Canal',
    'Braces & Aligners',
    'Dental Implants',
    'Kids Dentistry',
    'Smile Makeover / Whitening'
  ]
);

-- Seed the single settings row, so the site reads the clinic's
-- timings and services from the first visit.
insert into public.clinic_settings (id)
values (1)
on conflict (id) do nothing;

-- Row-level security: on, with open demo policies (see note above).
alter table public.appointments enable row level security;
alter table public.clinic_settings enable row level security;

drop policy if exists "public read appointments" on public.appointments;
create policy "public read appointments"
  on public.appointments for select
  to anon using (true);

drop policy if exists "public insert appointments" on public.appointments;
create policy "public insert appointments"
  on public.appointments for insert
  to anon with check (true);

drop policy if exists "public update appointments" on public.appointments;
create policy "public update appointments"
  on public.appointments for update
  to anon using (true) with check (true);

drop policy if exists "public read settings" on public.clinic_settings;
create policy "public read settings"
  on public.clinic_settings for select
  to anon using (true);

drop policy if exists "public write settings" on public.clinic_settings;
create policy "public write settings"
  on public.clinic_settings for insert
  to anon with check (true);

drop policy if exists "public update settings" on public.clinic_settings;
create policy "public update settings"
  on public.clinic_settings for update
  to anon using (true) with check (true);

-- Helpful index: newest bookings first on the admin page.
create index if not exists appointments_created_at_idx
  on public.appointments (created_at desc);
