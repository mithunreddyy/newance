'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { booking } from '@/data/booking';
import { track } from '@/data/events';

export function Metrics() {
  const path = usePathname();
  useEffect(() => {
    if (path.startsWith('/services/')) track('service_viewed');
    if (path === '/studio/table') track('worktable_viewed');
    if (path === '/book') track('call_sheet_viewed');
    if (path === '/pricing') track('pricing_viewed');
    if (path === '/work' || path.startsWith('/work/')) track('work_viewed');
    function click(e: MouseEvent) {
      const href = e.target instanceof Element && e.target.closest('a')?.getAttribute('href');
      if (booking && href === booking) track('calendar_opened');
      if (href && href.startsWith('/editions/')) track('edition_download');
    }
    function error() { track('browser_error'); }
    document.addEventListener('click', click, true);
    window.addEventListener('error', error);
    window.addEventListener('unhandledrejection', error);
    return () => {
      document.removeEventListener('click', click, true);
      window.removeEventListener('error', error);
      window.removeEventListener('unhandledrejection', error);
    };
  }, [path]);
  return null;
}
