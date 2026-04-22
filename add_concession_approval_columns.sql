-- Add missing admin approval columns to concessions table
-- Run in Supabase SQL Editor if approvals fail with PGRST204

ALTER TABLE public.concessions
ADD COLUMN IF NOT EXISTS collection_room text;

ALTER TABLE public.concessions
ADD COLUMN IF NOT EXISTS timeslot text;
