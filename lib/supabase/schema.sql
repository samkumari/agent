-- ─── Enable UUID extension ─────────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ─── Companies ─────────────────────────────────────────────────────────────
create table public.companies (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  company_name text not null,
  research_data jsonb,
  created_at timestamptz default now()
);

alter table public.companies enable row level security;

create policy "Users can manage their own companies"
  on public.companies
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Allow anonymous access for demo (remove in production)
create policy "Allow anonymous read"
  on public.companies
  for select
  using (user_id is null);

create policy "Allow anonymous insert"
  on public.companies
  for insert
  with check (user_id is null);

-- ─── Account Plans ─────────────────────────────────────────────────────────
create table public.account_plans (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid references public.companies(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  plan_data jsonb not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.account_plans enable row level security;

create policy "Users can manage their own plans"
  on public.account_plans
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Allow anonymous plan read"
  on public.account_plans
  for select
  using (user_id is null);

create policy "Allow anonymous plan insert"
  on public.account_plans
  for insert
  with check (user_id is null);

create policy "Allow anonymous plan update"
  on public.account_plans
  for update
  using (user_id is null);

-- ─── Chat History ──────────────────────────────────────────────────────────
create table public.chat_history (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid references public.companies(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  timestamp timestamptz default now()
);

alter table public.chat_history enable row level security;

create policy "Users can manage their own chat history"
  on public.chat_history
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Allow anonymous chat read"
  on public.chat_history
  for select
  using (user_id is null);

create policy "Allow anonymous chat insert"
  on public.chat_history
  for insert
  with check (user_id is null);

-- ─── Updated_at trigger ────────────────────────────────────────────────────
create or replace function public.update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_account_plans_updated_at
  before update on public.account_plans
  for each row execute function public.update_updated_at();
