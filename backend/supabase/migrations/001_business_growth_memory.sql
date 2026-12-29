-- =============================================================================
-- SheWorks AI — Milestone 6: Persistent Business Growth Memory
-- Idempotent PostgreSQL / Supabase migration with strict Row Level Security.
-- Run in Supabase Dashboard -> SQL Editor (or via Supabase CLI).
--
-- IMPORTANT:
-- - Do NOT weaken these policies or add public/anon read-write access.
-- - For guest-first usage without login/signup UI, enable Supabase Anonymous
--   Sign-Ins (which issues role = `authenticated` JWTs with unique auth.uid()).
--
-- Security guarantees:
-- - All 7 user-owned tables enable RLS with policies scoped strictly
--   `to authenticated` and `(select auth.uid()) = user_id`.
-- - `daily_summaries` enforces BOTH user_id AND ownership of the referenced
--   `business_profiles` row across SELECT, INSERT, UPDATE, and DELETE, plus a
--   composite foreign key `(business_id, user_id)` so cross-user links are
--   structurally rejected even outside RLS.
-- - `growth_actions` enforces `user_id` AND (null or owned `business_id`)
--   across SELECT, INSERT, UPDATE, and DELETE.
-- - `memory_events` is append/read/delete-own only (UPDATE denied by default).
-- - Direct privileges for `anon` and `public` are explicitly revoked on all
--   7 tables.
-- - Zero passwords stored here (handled by Supabase Auth).
-- - Zero raw voice recordings stored.
-- - Zero uploaded identity documents stored (checklist status only).
-- - Unique (business_id, summary_date) prevents duplicate daily records.
-- =============================================================================

create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 1. User profiles
-- -----------------------------------------------------------------------------
create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  preferred_name text default '',
  language_preference text not null default 'auto',
  location text default '',
  skills text[] not null default '{}',
  interests text[] not null default '{}',
  available_budget numeric(12, 2) check (available_budget is null or available_budget >= 0),
  business_goals text default '',
  profile_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_user_profiles_updated_at on public.user_profiles;
create trigger trg_user_profiles_updated_at
  before update on public.user_profiles
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 2. Business profiles (one user may own multiple businesses)
-- -----------------------------------------------------------------------------
create table if not exists public.business_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text default '',
  category text not null default 'general',
  stage text not null default 'exploring' check (stage in ('exploring', 'starting', 'running', 'growing')),
  products_or_services text default '',
  startup_budget numeric(12, 2) check (startup_budget is null or startup_budget >= 0),
  location text default '',
  goals text default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint business_profiles_id_user_unique unique (id, user_id)
);

-- Ensure composite uniqueness exists when re-running against an older table
do $$
begin
  alter table public.business_profiles
    add constraint business_profiles_id_user_unique unique (id, user_id);
exception
  when duplicate_object or duplicate_table then null;
end;
$$;

create index if not exists idx_business_profiles_user on public.business_profiles (user_id);

drop trigger if exists trg_business_profiles_updated_at on public.business_profiles;
create trigger trg_business_profiles_updated_at
  before update on public.business_profiles
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. Daily business summaries (one confirmed record per business per date)
-- -----------------------------------------------------------------------------
create table if not exists public.daily_summaries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references public.business_profiles(id) on delete cascade,
  summary_date date not null,
  total_sales numeric(12, 2) not null check (total_sales >= 0),
  money_received numeric(12, 2) not null check (money_received >= 0),
  total_expenses numeric(12, 2) not null check (total_expenses >= 0),
  notes text not null default '',
  confirmation_status text not null default 'confirmed' check (confirmation_status in ('confirmed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint daily_summaries_business_date_unique unique (business_id, summary_date),
  constraint daily_summaries_business_owner_fk
    foreign key (business_id, user_id)
    references public.business_profiles(id, user_id)
    on delete cascade
);

-- Ensure composite FK exists when re-running against an older table
do $$
begin
  alter table public.daily_summaries
    add constraint daily_summaries_business_owner_fk
    foreign key (business_id, user_id)
    references public.business_profiles(id, user_id)
    on delete cascade;
exception
  when duplicate_object then null;
end;
$$;

create index if not exists idx_daily_summaries_user_date
  on public.daily_summaries (user_id, business_id, summary_date desc);

drop trigger if exists trg_daily_summaries_updated_at on public.daily_summaries;
create trigger trg_daily_summaries_updated_at
  before update on public.daily_summaries
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. Scheme progress (official facts remain in backend verifiedSchemes.js)
-- -----------------------------------------------------------------------------
create table if not exists public.scheme_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  scheme_id text not null check (char_length(trim(scheme_id)) > 0),
  active_status text not null default 'exploring'
    check (active_status in ('exploring', 'checking_eligibility', 'preparing_documents', 'ready_to_apply', 'archived')),
  eligibility_answers jsonb not null default '{}'::jsonb,
  latest_assessment jsonb,
  last_assessed_at timestamptz,
  user_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint scheme_progress_user_scheme_unique unique (user_id, scheme_id)
);

create index if not exists idx_scheme_progress_user on public.scheme_progress (user_id);

drop trigger if exists trg_scheme_progress_updated_at on public.scheme_progress;
create trigger trg_scheme_progress_updated_at
  before update on public.scheme_progress
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 5. Document checklist progress (status ONLY — never stores identity files)
-- -----------------------------------------------------------------------------
create table if not exists public.document_checklist_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  scheme_id text not null check (char_length(trim(scheme_id)) > 0),
  document_id text not null check (char_length(trim(document_id)) > 0),
  status text not null default 'unclear' check (status in ('have', 'need', 'unclear')),
  updated_at timestamptz not null default now(),
  constraint doc_progress_unique unique (user_id, scheme_id, document_id)
);

create index if not exists idx_doc_progress_user_scheme
  on public.document_checklist_progress (user_id, scheme_id);

drop trigger if exists trg_doc_progress_updated_at on public.document_checklist_progress;
create trigger trg_doc_progress_updated_at
  before update on public.document_checklist_progress
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 6. Growth actions (business_id nullable; cascades to null on business delete)
-- -----------------------------------------------------------------------------
create table if not exists public.growth_actions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid references public.business_profiles(id) on delete set null,
  action_text text not null check (char_length(trim(action_text)) > 0),
  target_date date,
  status text not null default 'pending' check (status in ('pending', 'completed', 'dismissed')),
  user_confirmed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_growth_actions_user_status
  on public.growth_actions (user_id, status, created_at desc);

drop trigger if exists trg_growth_actions_updated_at on public.growth_actions;
create trigger trg_growth_actions_updated_at
  before update on public.growth_actions
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 7. Lightweight memory audit events (append/read/delete-own; no UPDATE policy)
-- -----------------------------------------------------------------------------
create table if not exists public.memory_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null,
  entity_type text not null,
  entity_id text,
  summary text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_memory_events_user_created
  on public.memory_events (user_id, created_at desc);

-- =============================================================================
-- Least-privilege table grants (explicitly revoke anon/public access)
-- =============================================================================
revoke all on table
  public.user_profiles,
  public.business_profiles,
  public.daily_summaries,
  public.scheme_progress,
  public.document_checklist_progress,
  public.growth_actions,
  public.memory_events
from public, anon;

grant select, insert, update, delete on table
  public.user_profiles,
  public.business_profiles,
  public.daily_summaries,
  public.scheme_progress,
  public.document_checklist_progress,
  public.growth_actions
to authenticated;

-- memory_events is intentionally append/read/delete-own only (no UPDATE)
grant select, insert, delete on table public.memory_events to authenticated;

-- =============================================================================
-- Enable Row Level Security on EVERY user-owned table
-- =============================================================================
alter table public.user_profiles enable row level security;
alter table public.business_profiles enable row level security;
alter table public.daily_summaries enable row level security;
alter table public.scheme_progress enable row level security;
alter table public.document_checklist_progress enable row level security;
alter table public.growth_actions enable row level security;
alter table public.memory_events enable row level security;

-- user_profiles policies
drop policy if exists "user_profiles_select_own" on public.user_profiles;
create policy "user_profiles_select_own" on public.user_profiles
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "user_profiles_insert_own" on public.user_profiles;
create policy "user_profiles_insert_own" on public.user_profiles
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_profiles_update_own" on public.user_profiles;
create policy "user_profiles_update_own" on public.user_profiles
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_profiles_delete_own" on public.user_profiles;
create policy "user_profiles_delete_own" on public.user_profiles
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- business_profiles policies
drop policy if exists "business_profiles_select_own" on public.business_profiles;
create policy "business_profiles_select_own" on public.business_profiles
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "business_profiles_insert_own" on public.business_profiles;
create policy "business_profiles_insert_own" on public.business_profiles
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "business_profiles_update_own" on public.business_profiles;
create policy "business_profiles_update_own" on public.business_profiles
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "business_profiles_delete_own" on public.business_profiles;
create policy "business_profiles_delete_own" on public.business_profiles
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- daily_summaries policies (enforce BOTH user_id AND business ownership on ALL ops)
drop policy if exists "daily_summaries_select_own" on public.daily_summaries;
create policy "daily_summaries_select_own" on public.daily_summaries
  for select to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.business_profiles b
      where b.id = business_id and b.user_id = (select auth.uid())
    )
  );

drop policy if exists "daily_summaries_insert_own" on public.daily_summaries;
create policy "daily_summaries_insert_own" on public.daily_summaries
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.business_profiles b
      where b.id = business_id and b.user_id = (select auth.uid())
    )
  );

drop policy if exists "daily_summaries_update_own" on public.daily_summaries;
create policy "daily_summaries_update_own" on public.daily_summaries
  for update to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.business_profiles b
      where b.id = business_id and b.user_id = (select auth.uid())
    )
  )
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.business_profiles b
      where b.id = business_id and b.user_id = (select auth.uid())
    )
  );

drop policy if exists "daily_summaries_delete_own" on public.daily_summaries;
create policy "daily_summaries_delete_own" on public.daily_summaries
  for delete to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.business_profiles b
      where b.id = business_id and b.user_id = (select auth.uid())
    )
  );

-- scheme_progress policies
drop policy if exists "scheme_progress_select_own" on public.scheme_progress;
create policy "scheme_progress_select_own" on public.scheme_progress
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "scheme_progress_insert_own" on public.scheme_progress;
create policy "scheme_progress_insert_own" on public.scheme_progress
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "scheme_progress_update_own" on public.scheme_progress;
create policy "scheme_progress_update_own" on public.scheme_progress
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "scheme_progress_delete_own" on public.scheme_progress;
create policy "scheme_progress_delete_own" on public.scheme_progress
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- document_checklist_progress policies
drop policy if exists "doc_progress_select_own" on public.document_checklist_progress;
create policy "doc_progress_select_own" on public.document_checklist_progress
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "doc_progress_insert_own" on public.document_checklist_progress;
create policy "doc_progress_insert_own" on public.document_checklist_progress
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "doc_progress_update_own" on public.document_checklist_progress;
create policy "doc_progress_update_own" on public.document_checklist_progress
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "doc_progress_delete_own" on public.document_checklist_progress;
create policy "doc_progress_delete_own" on public.document_checklist_progress
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- growth_actions policies (enforce user_id AND business ownership when set on ALL ops)
drop policy if exists "growth_actions_select_own" on public.growth_actions;
create policy "growth_actions_select_own" on public.growth_actions
  for select to authenticated
  using (
    (select auth.uid()) = user_id
    and (
      business_id is null
      or exists (
        select 1 from public.business_profiles b
        where b.id = business_id and b.user_id = (select auth.uid())
      )
    )
  );

drop policy if exists "growth_actions_insert_own" on public.growth_actions;
create policy "growth_actions_insert_own" on public.growth_actions
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and (
      business_id is null
      or exists (
        select 1 from public.business_profiles b
        where b.id = business_id and b.user_id = (select auth.uid())
      )
    )
  );

drop policy if exists "growth_actions_update_own" on public.growth_actions;
create policy "growth_actions_update_own" on public.growth_actions
  for update to authenticated
  using (
    (select auth.uid()) = user_id
    and (
      business_id is null
      or exists (
        select 1 from public.business_profiles b
        where b.id = business_id and b.user_id = (select auth.uid())
      )
    )
  )
  with check (
    (select auth.uid()) = user_id
    and (
      business_id is null
      or exists (
        select 1 from public.business_profiles b
        where b.id = business_id and b.user_id = (select auth.uid())
      )
    )
  );

drop policy if exists "growth_actions_delete_own" on public.growth_actions;
create policy "growth_actions_delete_own" on public.growth_actions
  for delete to authenticated
  using (
    (select auth.uid()) = user_id
    and (
      business_id is null
      or exists (
        select 1 from public.business_profiles b
        where b.id = business_id and b.user_id = (select auth.uid())
      )
    )
  );

-- memory_events policies (append/read/delete-own; UPDATE intentionally denied)
drop policy if exists "memory_events_select_own" on public.memory_events;
create policy "memory_events_select_own" on public.memory_events
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "memory_events_insert_own" on public.memory_events;
create policy "memory_events_insert_own" on public.memory_events
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "memory_events_delete_own" on public.memory_events;
create policy "memory_events_delete_own" on public.memory_events
  for delete to authenticated
  using ((select auth.uid()) = user_id);
