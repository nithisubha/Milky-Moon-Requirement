-- Safe migration: Add Scheduled Homepage Image Display columns to public.gallery_images
-- Preserves existing records, data, and RLS policies.

ALTER TABLE public.gallery_images
  ADD COLUMN IF NOT EXISTS show_on_homepage BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS homepage_starts_at TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS homepage_ends_at TIMESTAMPTZ NULL;

-- Authoritative database-time function for fetching active homepage images
-- Uses SECURITY INVOKER so existing RLS policies are strictly respected.
CREATE OR REPLACE FUNCTION public.get_active_homepage_gallery()
RETURNS SETOF public.gallery_images
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  SELECT *
  FROM public.gallery_images
  WHERE is_published = true
    AND show_on_homepage = true
    AND homepage_starts_at IS NOT NULL
    AND homepage_ends_at IS NOT NULL
    AND now() >= homepage_starts_at
    AND now() <= homepage_ends_at
  ORDER BY display_order ASC, created_at DESC;
$$;
