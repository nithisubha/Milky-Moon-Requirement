export type InterviewStatus = 'Upcoming' | 'Ongoing' | 'Completed';

export interface GalleryImage {
  id: string;
  title: string;
  description: string | null;
  image_url: string;
  storage_path: string;
  category: string;
  interview_status: InterviewStatus;
  is_published: boolean;
  display_order: number;
  show_on_homepage: boolean;
  homepage_starts_at: string | null;
  homepage_ends_at: string | null;
  created_at: string;
  updated_at: string;
}

export const GALLERY_CATEGORIES = [
  'Ongoing Interviews',
  'Upcoming Interviews',
  'Completed Interviews',
  'Selected Candidates',
] as const;

export const GALLERY_BUCKET = 'milky-moon-gallery';

export type ScheduleStatus = 'Upcoming' | 'Active' | 'Expired' | 'Disabled';

/**
 * Converts a YYYY-MM-DD date and HH:mm time in Asia/Kolkata (+05:30) to an ISO-8601 string.
 */
export const toKolkataISOString = (dateStr: string, timeStr: string): string => {
  return `${dateStr}T${timeStr}:00+05:30`;
};

/**
 * Extracts YYYY-MM-DD and HH:mm in Asia/Kolkata from an ISO-8601 timestamp.
 */
export const fromISOToKolkataParts = (
  iso: string | null
): { date: string; time: string } => {
  if (!iso) return { date: '', time: '' };
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: '', time: '' };

  const date = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);

  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d);

  return { date, time };
};

/**
 * Formats an ISO-8601 timestamp for display in Asia/Kolkata.
 */
export const formatKolkataDateTime = (iso: string | null): string => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
};

/**
 * Computes the current homepage schedule status for an image.
 */
export const getScheduleStatus = (img: GalleryImage): ScheduleStatus => {
  if (
    img.category === 'Completed Interviews' ||
    img.interview_status === 'Completed'
  ) {
    return 'Disabled';
  }
  if (!img.show_on_homepage || !img.homepage_starts_at || !img.homepage_ends_at) {
    return 'Disabled';
  }
  const now = Date.now();
  const start = new Date(img.homepage_starts_at).getTime();
  const end = new Date(img.homepage_ends_at).getTime();

  if (Number.isNaN(start) || Number.isNaN(end)) return 'Disabled';
  if (now < start) return 'Upcoming';
  if (now > end) return 'Expired';
  return 'Active';
};
