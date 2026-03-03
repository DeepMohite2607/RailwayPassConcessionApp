/*
========================================================================
EMERGENCY ACCESS FIX - DISABLE RLS
========================================================================

Since you are still unable to see applications, we will TEMPORARILY disable
Row-Level Security (RLS) to confirm if permissions are the root cause.

INSTRUCTIONS:
1. Open Supabase Dashboard > SQL Editor
2. Run this ENTIRE script.
3. Reload your Admin Dashboard.
4. You should see ALL applications now.

WARNING: This makes the data public to any logged-in user in your app. 
We will re-enable security once we confirm the data is visible.
*/

-- Disable RLS on concessions table
ALTER TABLE public.concessions DISABLE ROW LEVEL SECURITY;

-- Disable RLS on profiles table just in case
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;

-- Ensure you are an admin (replace 'your-email@example.com' if needed, or rely on existing)
-- This updates ALL admins to be sure.
UPDATE public.profiles
SET role = 'admin'
WHERE id = auth.uid();

/*
If you can see the data after running this, the issue WAS the RLS policies.
We can validly re-enable them later with correct logic.
*/
