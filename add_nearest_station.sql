-- ============================================
-- Migration: Add nearest_station to profiles
-- Run this in your Supabase SQL Editor
-- ============================================

-- Step 1: Add the nearest_station column
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS nearest_station text;

-- Step 2: Update the trigger function to include nearest_station for new signups
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, roll_number, department, year, home_address, nearest_station, role)
  VALUES (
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
  RETURN new;
END;
$$;
