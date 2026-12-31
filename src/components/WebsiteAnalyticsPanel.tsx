import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Users,
  UserCheck,
  Eye,
  MousePointerClick,
  MessageCircle,
  PhoneCall,
  Send,
  RefreshCw,
  Loader2,
  Calendar,
  Monitor,
  Smartphone,
  Tablet,
  Info,
} from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AnalyticsEvent {
  id: string;
  visitor_id: string;
  session_id: string;
  is_new_visitor: boolean;
  event_type: 'page_view' | 'button_click' | 'session_end';
  page_path: string;
  page_name: string;
  button_name: string | null;
  device_type: 'Mobile' | 'Desktop' | 'Tablet';
  referrer_category: string;
  duration_seconds: number | null;
  created_at: string;
}

type DatePreset = 'today' | '7d' | '30d' | '90d' | 'custom';

const toKolkataDateKey = (iso: string): string => {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(iso));
};

const formatKolkataDateTime = (iso: string): string => {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
};

const getPresetRange = (preset: DatePreset): { startISO: string; endISO: string } => {
  const now = new Date();
  const todayStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);

  const endISO = `${todayStr}T23:59:59+05:30`;

  const start = new Date(now);
  if (preset === 'today') {
    return { startISO: `${todayStr}T00:00:00+05:30`, endISO };
  }
  const daysBack = preset === '7d' ? 6 : preset === '30d' ? 29 : 89;
  start.setDate(start.getDate() - daysBack);
  const startStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(start);

  return { startISO: `${startStr}T00:00:00+05:30`, endISO };
};

export const WebsiteAnalyticsPanel: React.FC = () => {
  const [preset, setPreset] = useState<DatePreset>('7d');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [events, setEvents] = useState<AnalyticsEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    let startISO: string;
    let endISO: string;

    if (preset === 'custom') {
      if (!customStart || !customEnd) {
        setIsLoading(false);
        return;
      }
      startISO = `${customStart}T00:00:00+05:30`;
      endISO = `${customEnd}T23:59:59+05:30`;
    } else {
      const range = getPresetRange(preset);
      startISO = range.startISO;
      endISO = range.endISO;
    }

    const { data, error: fetchError } = await supabase
      .from('website_analytics_events')
      .select('*')
      .gte('created_at', startISO)
      .lte('created_at', endISO)
      .order('created_at', { ascending: false })
      .limit(5000);

    if (fetchError) {
      setError(`Failed to load analytics: ${fetchError.message}`);
    } else {
      setEvents((data as AnalyticsEvent[]) ?? []);
    }
    setIsLoading(false);
  }, [preset, customStart, customEnd]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const metrics = useMemo(() => {
    const pageViews = events.filter((e) => e.event_type === 'page_view');
    const buttonClicks = events.filter((e) => e.event_type === 'button_click');

    const uniqueVisitors = new Set(pageViews.map((e) => e.visitor_id)).size;
    const totalSessions = new Set(pageViews.map((e) => e.session_id)).size;

    const whatsappClicks = buttonClicks.filter(
      (e) => e.button_name === 'WhatsApp Contact'
    ).length;
    const phoneClicks = buttonClicks.filter(
      (e) => e.button_name === 'Call Now'
    ).length;
    const contactClicks = buttonClicks.filter(
      (e) =>
        e.button_name === 'Contact / Enquiry' ||
        e.button_name === 'Contact Us'
    ).length;

    // Daily visitors
    const dailyMap = new Map<string, Set<string>>();
    pageViews.forEach((e) => {
      const day = toKolkataDateKey(e.created_at);
      if (!dailyMap.has(day)) dailyMap.set(day, new Set());
      dailyMap.get(day)!.add(e.visitor_id);
    });
    const dailyVisitors = Array.from(dailyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, set]) => ({ date, count: set.size }));

    // Top pages
    const pageMap = new Map<
      string,
      { pageName: string; views: number; visitors: Set<string> }
    >();
    pageViews.forEach((e) => {
      const key = e.page_name || e.page_path;
      if (!pageMap.has(key)) {
        pageMap.set(key, { pageName: key, views: 0, visitors: new Set() });
      }
      const entry = pageMap.get(key)!;
      entry.views += 1;
      entry.visitors.add(e.visitor_id);
    });
    const topPages = Array.from(pageMap.values())
      .map((p) => ({
        pageName: p.pageName,
        views: p.views,
        uniqueVisitors: p.visitors.size,
      }))
      .sort((a, b) => b.views - a.views);

    // Top buttons
    const btnMap = new Map<
      string,
      { buttonName: string; pageName: string; count: number; latestAt: string }
    >();
    buttonClicks.forEach((e) => {
      const btn = e.button_name || 'Unknown';
      const key = `${btn}__${e.page_name}`;
      if (!btnMap.has(key)) {
        btnMap.set(key, {
          buttonName: btn,
          pageName: e.page_name,
          count: 0,
          latestAt: e.created_at,
        });
      }
      const entry = btnMap.get(key)!;
      entry.count += 1;
      if (e.created_at > entry.latestAt) entry.latestAt = e.created_at;
    });
    const topButtons = Array.from(btnMap.values()).sort(
      (a, b) => b.count - a.count
    );

    // Device distribution (by unique sessions)
    const deviceSessions = new Map<string, Set<string>>();
    pageViews.forEach((e) => {
      if (!deviceSessions.has(e.device_type)) {
        deviceSessions.set(e.device_type, new Set());
      }
      deviceSessions.get(e.device_type)!.add(e.session_id);
    });
    const devices = (['Mobile', 'Desktop', 'Tablet'] as const).map((d) => ({
      device: d,
      count: deviceSessions.get(d)?.size ?? 0,
    }));

    return {
      totalVisitors: totalSessions,
      uniqueVisitors,
      totalPageViews: pageViews.length,
      totalButtonClicks: buttonClicks.length,
      whatsappClicks,
      phoneClicks,
      contactClicks,
      dailyVisitors,
      topPages,
      topButtons,
      devices,
    };
  }, [events]);

  const maxDaily = Math.max(1, ...metrics.dailyVisitors.map((d) => d.count));
  const maxPageViews = Math.max(1, ...metrics.topPages.map((p) => p.views));
  const maxBtnClicks = Math.max(1, ...metrics.topButtons.map((b) => b.count));
  const totalDeviceSessions = Math.max(
    1,
    metrics.devices.reduce((acc, d) => acc + d.count, 0)
  );

  return (
    <div className="space-y-6">
      {/* Header + Date Filters */}
      <div className="rounded-3xl border border-[#EAF2FF] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#152747]">
              Website Analytics
            </h2>
            <p className="mt-1 text-xs text-[#152747]/65">
              Real-time visitor, page view, and business action tracking (Asia/Kolkata).
            </p>
          </div>
          <button
            type="button"
            onClick={fetchAnalytics}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAF2FF] px-3.5 py-2 text-xs font-semibold text-[#152747] hover:bg-[#EAF2FF]/50 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'today', label: 'Today' },
              { id: '7d', label: 'Last 7 Days' },
              { id: '30d', label: 'Last 30 Days' },
              { id: '90d', label: 'Last 90 Days' },
              { id: 'custom', label: 'Custom Date Range' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPreset(item.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                preset === item.id
                  ? 'bg-[#1746A2] text-white'
                  : 'border border-[#EAF2FF] bg-[#EAF2FF]/30 text-[#152747] hover:bg-[#EAF2FF]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {preset === 'custom' && (
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#152747]">
                Start Date
              </label>
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="mt-1 rounded-xl border border-[#EAF2FF] px-3 py-1.5 text-xs text-[#152747]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#152747]">
                End Date
              </label>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="mt-1 rounded-xl border border-[#EAF2FF] px-3 py-1.5 text-xs text-[#152747]"
              />
            </div>
            <button
              type="button"
              onClick={fetchAnalytics}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1746A2] px-4 py-2 text-xs font-bold text-white"
            >
              <Calendar className="h-3.5 w-3.5" />
              Apply
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center rounded-3xl border border-[#EAF2FF] bg-white py-20 text-[#1746A2]">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
            {[
              { label: 'Total Visitors', value: metrics.totalVisitors, icon: Users },
              { label: 'Unique Visitors', value: metrics.uniqueVisitors, icon: UserCheck },
              { label: 'Page Views', value: metrics.totalPageViews, icon: Eye },
              { label: 'Button Clicks', value: metrics.totalButtonClicks, icon: MousePointerClick },
              { label: 'WhatsApp Clicks', value: metrics.whatsappClicks, icon: MessageCircle },
              { label: 'Phone Clicks', value: metrics.phoneClicks, icon: PhoneCall },
              { label: 'Contact Clicks', value: metrics.contactClicks, icon: Send },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="rounded-2xl border border-[#EAF2FF] bg-white p-4 shadow-xs"
                >
                  <div className="flex items-center justify-between text-[#1746A2]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-[#152747]">
                    {kpi.value}
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-[#152747]/65">
                    {kpi.label}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Daily Visitors Chart */}
            <div className="rounded-3xl border border-[#EAF2FF] bg-white p-6 shadow-xs">
              <h3 className="text-base font-extrabold text-[#152747]">
                Daily Unique Visitors
              </h3>
              {metrics.dailyVisitors.length === 0 ? (
                <p className="py-12 text-center text-xs text-[#152747]/55">
                  No visitor data in this range yet.
                </p>
              ) : (
                <div className="mt-5 flex h-44 items-end gap-2 overflow-x-auto pb-2">
                  {metrics.dailyVisitors.map((d) => {
                    const heightPct = Math.max(8, Math.round((d.count / maxDaily) * 100));
                    return (
                      <div
                        key={d.date}
                        className="flex min-w-[36px] flex-1 flex-col items-center justify-end gap-1.5"
                      >
                        <span className="text-[10px] font-bold text-[#1746A2]">
                          {d.count}
                        </span>
                        <div
                          style={{ height: `${heightPct}%` }}
                          className="w-full max-w-[28px] rounded-t-lg bg-[#1746A2]"
                        />
                        <span className="text-[10px] text-[#152747]/60">
                          {d.date.slice(5)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Device Distribution */}
            <div className="rounded-3xl border border-[#EAF2FF] bg-white p-6 shadow-xs">
              <h3 className="text-base font-extrabold text-[#152747]">
                Device Distribution
              </h3>
              <div className="mt-5 space-y-4">
                {metrics.devices.map((d) => {
                  const pct = Math.round((d.count / totalDeviceSessions) * 100);
                  const Icon =
                    d.device === 'Mobile'
                      ? Smartphone
                      : d.device === 'Tablet'
                        ? Tablet
                        : Monitor;
                  return (
                    <div key={d.device}>
                      <div className="flex items-center justify-between text-xs font-semibold text-[#152747]">
                        <span className="inline-flex items-center gap-2">
                          <Icon className="h-4 w-4 text-[#1746A2]" />
                          {d.device}
                        </span>
                        <span>
                          {d.count} ({pct}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EAF2FF]">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-[#1746A2]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Tables Row */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Top Visited Pages */}
            <div className="rounded-3xl border border-[#EAF2FF] bg-white p-6 shadow-xs">
              <h3 className="text-base font-extrabold text-[#152747]">
                Top Visited Pages
              </h3>
              {metrics.topPages.length === 0 ? (
                <p className="py-10 text-center text-xs text-[#152747]/55">
                  No page views recorded yet.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {metrics.topPages.map((p) => {
                    const widthPct = Math.max(
                      6,
                      Math.round((p.views / maxPageViews) * 100)
                    );
                    return (
                      <div key={p.pageName} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#152747]">
                          <span>{p.pageName}</span>
                          <span>
                            {p.views} views · {p.uniqueVisitors} unique
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAF2FF]">
                          <div
                            style={{ width: `${widthPct}%` }}
                            className="h-full rounded-full bg-[#1746A2]"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Most Clicked Buttons */}
            <div className="rounded-3xl border border-[#EAF2FF] bg-white p-6 shadow-xs">
              <h3 className="text-base font-extrabold text-[#152747]">
                Most Clicked Buttons
              </h3>
              {metrics.topButtons.length === 0 ? (
                <p className="py-10 text-center text-xs text-[#152747]/55">
                  No button clicks recorded yet.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {metrics.topButtons.map((b) => {
                    const widthPct = Math.max(
                      6,
                      Math.round((b.count / maxBtnClicks) * 100)
                    );
                    return (
                      <div
                        key={`${b.buttonName}-${b.pageName}`}
                        className="space-y-1"
                      >
                        <div className="flex items-center justify-between text-xs font-semibold text-[#152747]">
                          <span>
                            {b.buttonName}{' '}
                            <span className="font-normal text-[#152747]/60">
                              ({b.pageName})
                            </span>
                          </span>
                          <span>
                            {b.count} · {formatKolkataDateTime(b.latestAt)}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAF2FF]">
                          <div
                            style={{ width: `${widthPct}%` }}
                            className="h-full rounded-full bg-emerald-600"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Accuracy Disclaimer */}
          <div className="flex items-start gap-3 rounded-2xl border border-[#EAF2FF] bg-white p-4 text-xs text-[#152747]/70">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1746A2]" />
            <p>
              <strong>Measurement Notes:</strong> WhatsApp clicks measure button
              clicks, not confirmed WhatsApp messages. Phone clicks do not prove
              that a call was completed. Visitors are counted using an anonymous
              browser identifier without storing raw IP addresses or personal
              identities.
            </p>
          </div>
        </>
      )}
    </div>
  );
};
