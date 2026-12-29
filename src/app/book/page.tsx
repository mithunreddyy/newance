import Link from 'next/link';
import paper from '@/components/PaperLinks.module.css';
import { booking } from '@/data/booking';
import { canSend, email, location } from '@/data/studio';
import css from './call.module.css';
import { Structured, studio } from '@/components/Structured';
import { address, preview } from '@/data/site';
import { groups, services } from '@/data/services';

import { CallSheet } from './CallSheet';

const title = booking ? 'Book a call' : 'Plan a call';
export const metadata = { title, description: 'Prepare a question for Newance about design, software or automation.' + (booking ? ' Choose a time to talk with the studio.' : ''), ...preview('book', 'An orange handset and a Newance call sheet', '/book') };

export default async function Call({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  const selected = services.find(s => s.slug === service)?.slug ?? groups.find(g => g.id === service)?.id;
  return <div className={css.room} data-solid>
    <Structured data={{ '@type': 'ContactPage', url: address + '/book', name: title, about: studio,
      potentialAction: booking ? { '@type': 'ScheduleAction', target: booking, name: 'Book a call' } : undefined }} />
    <CallSheet key={selected} first={selected} canSend={canSend} email={email}>
      <div className={css.intro}>
        <h1>{title}</h1>
        {booking ? <>
          <p>Bring one question. Pick a time and confirm your call on the scheduling page.</p>
          <a className={'btn decide ' + paper.button} href={booking} target="_blank" rel="noreferrer">Choose a time</a>
        </> : <p>{canSend || email ? 'Suggest a time and include your time zone. The studio needs to confirm the appointment.' : 'Bring one question. Shape it here and take it into your brief. Online booking isn’t open yet.'}</p>}
        {location && <p>{location}</p>}
      </div>
    </CallSheet>
    <nav className={css.tabs} aria-label="Studio information"><Link href="/services">Explore services</Link><Link href="/pricing">See starting prices</Link><Link href="/privacy">Privacy</Link></nav>
  </div>;
}
