-- Create profiles table
create table public.profiles (
  id uuid references auth.users not null primary key,
  email text,
  role text default 'student' check (role in ('student', 'admin')),
  full_name text,
  roll_number text,
  department text,
  year text,
  home_address text,
  nearest_station text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for profiles
alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone."
  on profiles for select
  using ( true );

create policy "Users can insert their own profile."
  on profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile."
  on profiles for update
  using ( auth.uid() = id );

-- Create concessions table
create table public.concessions (
  id uuid default uuid_generate_v4() primary key,
  student_id uuid references public.profiles(id) not null,
  from_station text not null,
  to_station text not null,
  class_type text not null,
  duration text not null,
  railway_line text default 'Western',
  last_pass_id text,
  last_pass_start_date date,
  last_pass_end_date date,
  status text default 'pending' check (status in ('pending', 'approved', 'rejected')),
  remarks text,
  collection_room text,
  timeslot text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for concessions
alter table public.concessions enable row level security;

create policy "Users can view own concessions."
  on concessions for select
  using ( auth.uid() = student_id );

create policy "Users can create own concessions."
  on concessions for insert
  with check ( auth.uid() = student_id );
  
-- Create app_settings table
create table public.app_settings (
  id text primary key,
  value boolean not null default true,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Insert initial intake state
insert into public.app_settings (id, value)
values ('concession_intake_open', true)
on conflict do nothing;

-- Enable RLS for settings
alter table public.app_settings enable row level security;

create policy "Public settings are viewable by everyone."
  on public.app_settings for select
  using ( true );

create policy "Admins can update settings."
  on public.app_settings for update
  using ( exists ( select 1 from public.profiles where profiles.id = auth.uid() and profiles.role = 'admin' ) );
  
-- Create events table
create table public.events (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  description text,
  image_url text,
  event_date timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for events
alter table public.events enable row level security;

create policy "Everyone can view events"
  on events for select
  using ( true );

-- Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, roll_number, department, year, home_address, nearest_station, role)
  values (
    new.id, 
    new.email, 
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'roll_number',
    new.raw_user_meta_data ->> 'department',
    new.raw_user_meta_data ->> 'year',
    new.raw_user_meta_data ->> 'home_address',
    new.raw_user_meta_data ->> 'nearest_station',
    coalesce(new.raw_user_meta_data ->> 'role', 'student')
  );
  return new;
end;
$$;

-- Trigger the function every time a user is created
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Sample Events
insert into public.events (title, description, image_url, event_date)
values 
  ('Annual Tech Fest', 'Join us for a three-day celebration of technology, innovation, and creativity.', 'https://images.unsplash.com/photo-1540575861501-7c0011e7358a?auto=format&fit=crop&w=800&q=80', now() + interval '10 days'),
  ('Careers Fair 2024', 'Connect with top recruiters from 50+ leading companies across all industries.', 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=800&q=80', now() + interval '5 days'),
  ('Music Concert', 'An evening of soulful melodies and energetic performances by our college band.', 'https://images.unsplash.com/photo-1459749411177-042180ceea72?auto=format&fit=crop&w=800&q=80', now() + interval '15 days');

-- Create notices table
create table public.notices (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  content text not null,
  priority text default 'normal',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for notices
alter table public.notices enable row level security;

create policy "Everyone can view notices"
  on notices for select
  using ( true );

-- Sample Notices
insert into public.notices (title, content, priority)
values 
  ('Exam Schedule Out', 'The final semester exam schedule has been posted on the department notice boards.', 'high'),
  ('Library Timing Update', 'The central library will now stay open until 10 PM during exam weeks.', 'normal'),
  ('Railway Concession Notice', 'Students must submit their concession forms at least 3 days before the travel date.', 'high');

-- Additional policies for Admin
create policy "Admins can view all concessions"
  on concessions for select
  using ( 
    exists (
      select 1 from profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Admins can update all concessions"
  on concessions for update
  using ( 
    exists (
      select 1 from profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Admins can manage events"
  on events for all
  using ( 
    exists (
      select 1 from profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Admins can manage notices"
  on notices for all
  using ( 
    exists (
      select 1 from profiles
      where id = auth.uid() and role = 'admin'
    )
  );
