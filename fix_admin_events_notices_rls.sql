-- Ensure admins can fully manage events and notices (including DELETE)
-- Run in Supabase SQL Editor

alter table public.events enable row level security;
alter table public.notices enable row level security;

-- Remove potentially conflicting older policies

drop policy if exists "Admins can manage events" on public.events;
drop policy if exists "Admins can insert events" on public.events;
drop policy if exists "Admins can update events" on public.events;
drop policy if exists "Admins can delete events" on public.events;

drop policy if exists "Admins can manage notices" on public.notices;
drop policy if exists "Admins can insert notices" on public.notices;
drop policy if exists "Admins can update notices" on public.notices;
drop policy if exists "Admins can delete notices" on public.notices;

-- Admin policies for events
create policy "Admins can insert events"
  on public.events for insert
  with check (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );

create policy "Admins can update events"
  on public.events for update
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );

create policy "Admins can delete events"
  on public.events for delete
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );

-- Admin policies for notices
create policy "Admins can insert notices"
  on public.notices for insert
  with check (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );

create policy "Admins can update notices"
  on public.notices for update
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );

create policy "Admins can delete notices"
  on public.notices for delete
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );
