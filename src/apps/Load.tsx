'use client';
import { useEffect, useState, type ComponentType } from 'react';

const get: Record<string, () => Promise<{ default: ComponentType }>> = {
  'brand-identity': () => import('./brand-identity/App'), 'pitch-deck': () => import('./pitch-deck/App'), 'design-system': () => import('./design-system/App'), animation: () => import('./animation/App'),
  website: () => import('./website/App'), 'framer-webflow': () => import('./framer-webflow/App'), 'web-app': () => import('./web-app/App'), 'mobile-app': () => import('./mobile-app/App'),
  'design-engineering': () => import('./design-engineering/App'), 'full-stack': () => import('./full-stack/App'), 'ai-agents': () => import('./ai-agents/App'), automations: () => import('./automations/App'),
};
/** A page only fetches the app it shows. An ordinary update, with no lazy boundary, for the reason in samples/useDrawings.ts. */
export function Load({ slug }: { slug: string }) {
  const [App, set] = useState<ComponentType | null>(null), [lost, lose] = useState(false);
  useEffect(() => { let gone = false; get[slug]().then((m) => { if (!gone) set(() => m.default); }, () => { if (!gone) lose(true); }); return () => { gone = true; }; }, [slug]);
  return App ? <App /> : lost ? <p role="alert" style={{ padding: '2rem' }}>This app didn’t load. Reload the page to try again.</p> : null;
}
