-- =========================================================
-- The Laneeks Brand: enquiry database setup for Supabase
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- It is safe to run more than once.
--
-- - Website visitors can SEND an enquiry, but can't read anyone else's.
-- - Only the admin email(s) in admin_emails() can read, update or delete.
--   Keep that list the same as `adminEmails` in assets/js/config.js.
-- =========================================================

-- 1. The table -----------------------------------------------------------
create table if not exists public.enquiries (
  id          uuid primary key default gen_random_uuid(),
  ref         text not null check (char_length(ref) <= 20),
  services    text[] not null check (cardinality(services) between 1 and 20),
  service_ids text[] not null default '{}',
  biz_name    text not null default '' check (char_length(biz_name) <= 160),
  stage       text not null default '' check (char_length(stage) <= 60),
  industry    text not null default '' check (char_length(industry) <= 60),
  state       text not null default '' check (char_length(state) <= 40),
  message     text not null default '' check (char_length(message) <= 3000),
  full_name   text not null check (char_length(full_name) between 2 and 120),
  phone       text not null check (char_length(phone) between 7 and 30),
  email       text not null default '' check (char_length(email) <= 160),
  channel     text not null default '' check (char_length(channel) <= 20),
  status      text not null default 'new' check (status in ('new', 'in_progress', 'completed', 'closed')),
  notes       text not null default '' check (char_length(notes) <= 5000),
  source      text not null default 'website',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz
);

create index if not exists enquiries_created_at_idx on public.enquiries (created_at desc);

-- 2. Who counts as an admin ----------------------------------------------
create or replace function public.is_laneeks_admin()
returns boolean
language sql stable
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = any (array[
    'thelaneeks@gmail.com'
    -- add more staff emails here, e.g. , 'staff@example.com'
  ]);
$$;

-- 3. Security: row level security ---------------------------------------
alter table public.enquiries enable row level security;

-- Visitors may only fill in the enquiry fields; status, notes and dates
-- are set by the database / the admin, never by the website form.
revoke insert on public.enquiries from anon, authenticated;
grant insert (ref, services, service_ids, biz_name, stage, industry, state,
              message, full_name, phone, email, channel)
  on public.enquiries to anon, authenticated;

-- The signed-in admin needs table access; the policies below still limit it
-- to the admin email(s) only. Visitors (anon) get no read access at all.
grant select, update, delete on public.enquiries to authenticated;

drop policy if exists "Anyone can submit an enquiry" on public.enquiries;
create policy "Anyone can submit an enquiry"
  on public.enquiries for insert
  to anon, authenticated
  with check (status = 'new' and notes = '');

drop policy if exists "Admin can view enquiries" on public.enquiries;
create policy "Admin can view enquiries"
  on public.enquiries for select
  to authenticated
  using (public.is_laneeks_admin());

drop policy if exists "Admin can update enquiries" on public.enquiries;
create policy "Admin can update enquiries"
  on public.enquiries for update
  to authenticated
  using (public.is_laneeks_admin())
  with check (public.is_laneeks_admin());

drop policy if exists "Admin can delete enquiries" on public.enquiries;
create policy "Admin can delete enquiries"
  on public.enquiries for delete
  to authenticated
  using (public.is_laneeks_admin());

-- 4. Live updates on the dashboard ---------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'enquiries'
  ) then
    alter publication supabase_realtime add table public.enquiries;
  end if;
end $$;
