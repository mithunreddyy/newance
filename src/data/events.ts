export const events = ['service_viewed', 'demo_completed', 'worktable_viewed', 'pricing_viewed', 'brief_started', 'call_sheet_viewed', 'calendar_opened', 'work_viewed', 'edition_download', 'browser_error'] as const;

export function track(event: typeof events[number]) {
  if (process.env.NEXT_PUBLIC_METRICS !== '1') return;
  void fetch('/api/events', { method: 'POST', body: event, keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(() => {});
}
