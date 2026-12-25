-- Caxton portfolio database setup (run once in Supabase SQL Editor)
create extension if not exists pgcrypto;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  reviewer_name text not null check (char_length(reviewer_name) between 1 and 80),
  service text not null,
  rating integer not null check (rating between 1 and 5),
  review_text text not null check (char_length(review_text) between 5 and 1500),
  display_permission boolean not null default false,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.work_requests (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  client_email text not null,
  client_phone text not null,
  service_requested text not null,
  project_description text not null,
  estimated_budget text,
  preferred_date date,
  status text not null default 'pending' check (status in ('pending','in_progress','completed','declined')),
  created_at timestamptz not null default now()
);

create table if not exists public.portfolio_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.reviews enable row level security;
alter table public.work_requests enable row level security;
alter table public.portfolio_admins enable row level security;

create or replace function public.is_portfolio_admin()
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists (
    select 1 from public.portfolio_admins
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_portfolio_admin() from public;
grant execute on function public.is_portfolio_admin() to authenticated;

drop policy if exists "Anyone can submit pending reviews" on public.reviews;
create policy "Anyone can submit pending reviews"
on public.reviews for insert to anon, authenticated
with check (
  status = 'pending'
  and display_permission = true
  and rating between 1 and 5
);

drop policy if exists "Public can read approved reviews" on public.reviews;
create policy "Public can read approved reviews"
on public.reviews for select to anon, authenticated
using (status = 'approved');

drop policy if exists "Admins can manage all reviews" on public.reviews;
create policy "Admins can manage all reviews"
on public.reviews for all to authenticated
using (public.is_portfolio_admin())
with check (public.is_portfolio_admin());

drop policy if exists "Anyone can submit work requests" on public.work_requests;
create policy "Anyone can submit work requests"
on public.work_requests for insert to anon, authenticated
with check (status = 'pending');

drop policy if exists "Admins can manage work requests" on public.work_requests;
create policy "Admins can manage work requests"
on public.work_requests for all to authenticated
using (public.is_portfolio_admin())
with check (public.is_portfolio_admin());

drop policy if exists "Admins can read admin list" on public.portfolio_admins;
create policy "Admins can read admin list"
on public.portfolio_admins for select to authenticated
using (user_id = (select auth.uid()));

-- IMPORTANT: After creating your admin login in Supabase Authentication,
-- replace YOUR_AUTH_USER_UUID below with that user's actual UUID and run:
-- insert into public.portfolio_admins (user_id)
-- values ('YOUR_AUTH_USER_UUID')
-- on conflict (user_id) do nothing;
