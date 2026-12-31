-- Safe migration: Completed Interviews override all homepage display settings
-- Ensures any post with category = 'Completed Interviews' or interview_status = 'Completed'
-- is never returned for Homepage display, even if show_on_homepage = true and dates are active.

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
    AND category <> 'Completed Interviews'
    AND COALESCE(interview_status, 'Upcoming') <> 'Completed'
    AND homepage_starts_at IS NOT NULL
    AND homepage_ends_at IS NOT NULL
    AND now() >= homepage_starts_at
    AND now() <= homepage_ends_at
  ORDER BY display_order ASC, created_at DESC;
$$;
