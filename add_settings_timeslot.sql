-- ============================================
-- Migration: Add timeslot and app_settings
-- Run this in your Supabase SQL Editor
-- ============================================

-- Step 1: Add the timeslot column to concessions
ALTER TABLE public.concessions ADD COLUMN IF NOT EXISTS timeslot text;


-- Step 2: Create app_settings table for the intake toggle
CREATE TABLE IF NOT EXISTS public.app_settings (
    id text PRIMARY KEY,
    value boolean NOT NULL DEFAULT true,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Insert the default setting for concession intake
INSERT INTO public.app_settings (id, value)
VALUES ('concession_intake_open', true)
ON CONFLICT (id) DO NOTHING;

-- Enable RLS for app_settings
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- Anyone can read settings
CREATE POLICY "Public settings are viewable by everyone."
  ON public.app_settings FOR SELECT
  USING ( true );

-- Only admins can update settings
CREATE POLICY "Admins can update settings."
  ON public.app_settings FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- Admins can insert settings (optional, but good for completeness)
CREATE POLICY "Admins can insert settings."
  ON public.app_settings FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );
