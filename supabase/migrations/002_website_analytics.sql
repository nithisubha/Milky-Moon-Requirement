-- Safe migration: Website Analytics Events table
-- Privacy-conscious: no raw IP addresses, no passwords, no PII.

CREATE TABLE IF NOT EXISTS public.website_analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  is_new_visitor BOOLEAN NOT NULL DEFAULT FALSE,
  event_type TEXT NOT NULL CHECK (event_type IN ('page_view', 'button_click', 'session_end')),
  page_path TEXT NOT NULL,
  page_name TEXT NOT NULL,
  button_name TEXT NULL,
  device_type TEXT NOT NULL CHECK (device_type IN ('Mobile', 'Desktop', 'Tablet')),
  referrer_category TEXT NOT NULL DEFAULT 'Direct',
  duration_seconds INTEGER NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for fast reporting queries
CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON public.website_analytics_events (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_event_type ON public.website_analytics_events (event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_visitor_id ON public.website_analytics_events (visitor_id);
CREATE INDEX IF NOT EXISTS idx_analytics_page_path ON public.website_analytics_events (page_path);
CREATE INDEX IF NOT EXISTS idx_analytics_button_name ON public.website_analytics_events (button_name);

-- Enable Row Level Security
ALTER TABLE public.website_analytics_events ENABLE ROW LEVEL SECURITY;

-- Permissions
GRANT INSERT ON public.website_analytics_events TO anon, authenticated;
GRANT SELECT ON public.website_analytics_events TO authenticated;

-- Public visitors & authenticated users can only INSERT permitted analytics events
DROP POLICY IF EXISTS "Public can insert analytics events" ON public.website_analytics_events;
CREATE POLICY "Public can insert analytics events"
ON public.website_analytics_events
FOR INSERT
TO anon, authenticated
WITH CHECK (event_type IN ('page_view', 'button_click', 'session_end'));

-- ONLY authorized admin can read analytics data (replace YOUR_ADMIN_UID with your VITE_ADMIN_UID)
DROP POLICY IF EXISTS "Admin can read analytics events" ON public.website_analytics_events;
CREATE POLICY "Admin can read analytics events"
ON public.website_analytics_events
FOR SELECT
TO authenticated
USING (auth.uid() = 'YOUR_ADMIN_UID'::uuid);
