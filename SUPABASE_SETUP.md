# Supabase Database Setup

Your Supabase credentials are configured in `.env`. Follow the steps below to set up your database tables.

## Quick Setup

Run the SQL from `schema.sql` in your Supabase SQL Editor:
1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to **SQL Editor** (left sidebar)
4. Copy and paste the contents of `schema.sql`
5. Click **Run**

## Database Schema

### 1. Profiles Table
Stores user information and roles.

```sql
create table public.profiles (
  id uuid references auth.users not null primary key,
  email text,
  role text default 'student' check (role in ('student', 'admin')),
  full_name text,
  roll_number text,
  department text,
  year text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.profiles enable row level security;

-- Policies
create policy "Public profiles are viewable by everyone."
  on profiles for select using ( true );

create policy "Users can insert their own profile."
  on profiles for insert with check ( auth.uid() = id );

create policy "Users can update own profile."
  on profiles for update using ( auth.uid() = id );
```

### 2. Concessions Table
Stores railway concession applications.

```sql
create table public.concessions (
  id uuid default uuid_generate_v4() primary key,
  student_id uuid references public.profiles(id) not null,
  from_station text not null,
  to_station text not null,
  class_type text not null,
  duration text not null,
  status text default 'pending' check (status in ('pending', 'approved', 'rejected')),
  remarks text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.concessions enable row level security;

-- Policies
create policy "Users can view own concessions."
  on concessions for select using ( auth.uid() = student_id );

create policy "Users can create own concessions."
  on concessions for insert with check ( auth.uid() = student_id );

-- Admin policies (add these too)
create policy "Admins can view all concessions."
  on concessions for select
  using (
    exists (
      select 1 from profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );

create policy "Admins can update all concessions."
  on concessions for update
  using (
    exists (
      select 1 from profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );
```

### 3. Events Table
Stores college events and notices.

```sql
create table public.events (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  description text,
  image_url text,
  event_date timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.events enable row level security;

create policy "Everyone can view events"
  on events for select using ( true );
```

### 4. Auto-create Profile on Signup (Trigger)

```sql
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
```

## Testing Your Setup

1. **Sign Up**: Create a new account in the app
2. **Check Profiles**: Verify a profile was auto-created in Supabase → Table Editor → profiles
3. **Submit Concession**: Fill and submit a concession form
4. **Check Concessions**: Verify the application appears in Supabase → Table Editor → concessions

## Troubleshooting

If you get errors:
- **"relation does not exist"**: You need to run the SQL schema first
- **"permission denied"**: Check that RLS policies are created correctly
- **"violates foreign key"**: Make sure the profile exists before creating concessions
