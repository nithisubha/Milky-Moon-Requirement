import { supabase } from './supabase';

const VISITOR_KEY = 'mm_visitor_id';
const SESSION_KEY = 'mm_session_id';
const SESSION_START_KEY = 'mm_session_start';

let lastTrackedPath = '';
let lastTrackedTime = 0;

const isLikelyBot = (): boolean => {
  if (typeof navigator === 'undefined') return true;
  if (navigator.webdriver) return true;
  const ua = navigator.userAgent.toLowerCase();
  return /bot|crawl|spider|slurp|mediapartners|headless|lighthouse|pingdom/i.test(
    ua
  );
};

const generateId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
};

const getVisitorInfo = (): { visitorId: string; isNewVisitor: boolean } => {
  try {
    const existing = localStorage.getItem(VISITOR_KEY);
    if (existing) {
      return { visitorId: existing, isNewVisitor: false };
    }
    const created = generateId();
    localStorage.setItem(VISITOR_KEY, created);
    return { visitorId: created, isNewVisitor: true };
  } catch {
    return { visitorId: generateId(), isNewVisitor: false };
  }
};

const getSessionId = (): string => {
  try {
    const existing = sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const created = generateId();
    sessionStorage.setItem(SESSION_KEY, created);
    sessionStorage.setItem(SESSION_START_KEY, String(Date.now()));
    return created;
  } catch {
    return generateId();
  }
};

export const getDeviceType = (): 'Mobile' | 'Desktop' | 'Tablet' => {
  if (typeof navigator === 'undefined') return 'Desktop';
  const ua = navigator.userAgent;
  if (/tablet|ipad|playbook|silk/i.test(ua)) return 'Tablet';
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) {
    return 'Mobile';
  }
  return 'Desktop';
};

export const getReferrerCategory = (): string => {
  if (typeof document === 'undefined' || !document.referrer) return 'Direct';
  try {
    const refHost = new URL(document.referrer).hostname.toLowerCase();
    if (refHost === window.location.hostname.toLowerCase()) return 'Direct';
    if (refHost.includes('google.')) return 'Google';
    if (
      refHost.includes('facebook.') ||
      refHost.includes('instagram.') ||
      refHost.includes('linkedin.') ||
      refHost.includes('whatsapp.') ||
      refHost.includes('t.co') ||
      refHost.includes('youtube.')
    ) {
      return 'Social';
    }
    return 'Other';
  } catch {
    return 'Direct';
  }
};

export const getPageName = (pathname: string): string => {
  switch (pathname) {
    case '/':
      return 'Home';
    case '/about':
      return 'About';
    case '/services':
      return 'Services';
    case '/gallery':
      return 'Gallery';
    case '/contact':
      return 'Contact';
    default:
      return pathname.replace('/', '') || 'Home';
  }
};

export const trackPageView = async (pathname: string): Promise<void> => {
  if (pathname.startsWith('/admin') || isLikelyBot()) return;

  const now = Date.now();
  if (pathname === lastTrackedPath && now - lastTrackedTime < 2000) {
    return;
  }
  lastTrackedPath = pathname;
  lastTrackedTime = now;

  const { visitorId, isNewVisitor } = getVisitorInfo();
  const sessionId = getSessionId();

  await supabase.from('website_analytics_events').insert({
    visitor_id: visitorId,
    session_id: sessionId,
    is_new_visitor: isNewVisitor,
    event_type: 'page_view',
    page_path: pathname,
    page_name: getPageName(pathname),
    device_type: getDeviceType(),
    referrer_category: getReferrerCategory(),
  });
};

export const trackButtonClick = async (
  buttonName: string,
  pathname?: string
): Promise<void> => {
  const currentPath =
    pathname ??
    (typeof window !== 'undefined' ? window.location.pathname : '/');
  if (currentPath.startsWith('/admin') || isLikelyBot()) return;

  const { visitorId } = getVisitorInfo();
  const sessionId = getSessionId();

  await supabase.from('website_analytics_events').insert({
    visitor_id: visitorId,
    session_id: sessionId,
    is_new_visitor: false,
    event_type: 'button_click',
    page_path: currentPath,
    page_name: getPageName(currentPath),
    button_name: buttonName,
    device_type: getDeviceType(),
    referrer_category: getReferrerCategory(),
  });
};

export const trackSessionEnd = async (pathname: string): Promise<void> => {
  if (pathname.startsWith('/admin') || isLikelyBot()) return;

  try {
    const startRaw = sessionStorage.getItem(SESSION_START_KEY);
    if (!startRaw) return;
    const durationSeconds = Math.max(
      1,
      Math.round((Date.now() - Number(startRaw)) / 1000)
    );
    const { visitorId } = getVisitorInfo();
    const sessionId = getSessionId();

    await supabase.from('website_analytics_events').insert({
      visitor_id: visitorId,
      session_id: sessionId,
      is_new_visitor: false,
      event_type: 'session_end',
      page_path: pathname,
      page_name: getPageName(pathname),
      device_type: getDeviceType(),
      referrer_category: getReferrerCategory(),
      duration_seconds: durationSeconds,
    });
  } catch {
    // Ignore storage errors on unload
  }
};
