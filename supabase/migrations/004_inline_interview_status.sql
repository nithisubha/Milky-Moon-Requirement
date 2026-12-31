-- Safe migration: Add separate interview_status column to public.gallery_images
-- Preserves existing records, publishing status (is_published), and homepage scheduling.

ALTER TABLE public.gallery_images
  ADD COLUMN IF NOT EXISTS interview_status TEXT NOT NULL DEFAULT 'Upcoming'
  CHECK (interview_status IN ('Upcoming', 'Ongoing', 'Completed'));

-- Sync initial interview_status for existing interview posts based on their current category
UPDATE public.gallery_images
SET interview_status = CASE
  WHEN category = 'Ongoing Interviews' THEN 'Ongoing'
  WHEN category = 'Completed Interviews' THEN 'Completed'
  ELSE 'Upcoming'
END;
