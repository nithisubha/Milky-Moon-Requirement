-- Safe migration: Date-Based Interview Management System
-- Reuses existing milky-moon-gallery storage bucket.

CREATE TABLE IF NOT EXISTS public.interview_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  country TEXT NOT NULL,
  city TEXT NOT NULL,
  venue TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  interview_time TEXT NOT NULL,
  job_role TEXT NOT NULL,
  description TEXT NULL,
  image_url TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  whatsapp_number TEXT NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_interview_events_dates ON public.interview_events (start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_interview_events_published ON public.interview_events (is_published);

ALTER TABLE public.interview_events ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.interview_events TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.interview_events TO authenticated;

-- Public visitors can view published interviews
DROP POLICY IF EXISTS "Public can view published interviews" ON public.interview_events;
CREATE POLICY "Public can view published interviews"
ON public.interview_events
FOR SELECT
TO anon, authenticated
USING (is_published = true);

-- Only authorized admin can manage all interview records (replace YOUR_ADMIN_UID with VITE_ADMIN_UID)
DROP POLICY IF EXISTS "Admin full access on interview_events" ON public.interview_events;
CREATE POLICY "Admin full access on interview_events"
ON public.interview_events
FOR ALL
TO authenticated
USING (auth.uid() = 'YOUR_ADMIN_UID'::uuid)
WITH CHECK (auth.uid() = 'YOUR_ADMIN_UID'::uuid);
