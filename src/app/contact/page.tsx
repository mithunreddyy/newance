import Link from 'next/link';
import { Structured, studio } from '@/components/Structured';
import { booking } from '@/data/booking';
import { address, preview } from '@/data/site';
import { availability, portal, canSend, email, location, socials } from '@/data/studio';
import { LineUp } from './LineUp';
import css from './LineUp.module.css';

export const metadata = { title: 'Contact', description: 'Tell Newance what you’re making.', ...preview('start', 'A project brief', '/contact') };

export default function Contact() {
  return <div className={css.page} data-form="wall-clay" data-first data-solid>
    <Structured data={{ '@type': 'ContactPage', url: address + '/contact', name: 'Contact Newance', about: studio }} />
    <div className={css.head}>
      <h1>Contact</h1>
      <p>Your first answer hangs in pieces. Each one you write walks you round to where it reads.</p>
    </div>
    <LineUp canSend={canSend} />
    <div className={css.more}>
      {availability && <p>{availability}</p>}
      {location && <p>{location}</p>}
      {email && <p><a href={'mailto:' + email}>{email}</a></p>}
      {portal && <p><a href={portal} rel="noreferrer">Open the client workspace</a></p>}
      {booking && <p><Link href="/book">Prepare a call sheet</Link></p>}
      {address && <p><Link href="/">{new URL(address).host}</Link></p>}
      {socials.map(url => <p key={url}><a href={url} rel="me noreferrer">{url.slice(8)}</a></p>)}
    </div>
  </div>;
}
