/*
========================================================================
ADMIN RLS POLICY FIX - MANUAL EXECUTION REQUIRED IN SUPABASE
========================================================================

If you are an admin but cannot see student applications, it is likely because:
1. The 'concessions' table policies are not correctly applied.
2. The 'profiles' lookup is failing permissions.

Please copy and run the following SQL commands in your Supabase SQL Editor:
*/

-- 1. Drop existing policies to avoid conflicts
drop policy if exists "Admins can view all concessions" on concessions;
drop policy if exists "Admins can update all concessions" on concessions;

-- 2. Create optimized policy for Admin viewing
-- This policy allows admins to SELECT any row in concessions.
create policy "Admins can view all concessions"
  on concessions for select
  using (
    exists (
      select 1 from profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- 3. Create optimized policy for Admin updating
-- This allows admins to UPDATE any row (e.g. status, remarks).
create policy "Admins can update all concessions"
  on concessions for update
  using (
    exists (
      select 1 from profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- 4. Verify profiles allow public read (just in case)
drop policy if exists "Public profiles are viewable by everyone." on profiles;
create policy "Public profiles are viewable by everyone."
  on profiles for select
  using ( true );

-- 5. (Optional) Force fix if above still fails:
-- UNCOMMENT ONLY IF DESPERATE: This disables RLS for admins completely via a bypass role check if available,
-- but standard RLS policies are safer.
-- ALTER TABLE concessions FORCE ROW LEVEL SECURITY;

/*
AFTER RUNNING:
1. Reload your app.
2. Log out and log back in as Admin.
*/
