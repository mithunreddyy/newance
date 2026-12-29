import Link from 'next/link';
import { Structured, studio } from '@/components/Structured';
import { Book } from '@/components/Book';
import { booking } from '@/data/booking';
import { address, preview } from '@/data/site';
import { availability, portal, canSend, email, location, socials } from '@/data/studio';
import { Paper } from '../Paper';
import { Enquiry } from './Enquiry';

export const metadata = { title: 'Contact', description: 'Tell Newance what you’re making.', ...preview('start', 'A project brief', '/contact') };

export default function Contact() {
  return <Paper edition="contact" title="Contact">
    <Structured data={{ '@type': 'ContactPage', url: address + '/contact', name: 'Contact Newance', about: studio }} />
    <p>What are you making? Write a line or two. You can add the details later.</p>
    {availability && <p>{availability}</p>}
    {portal && <p><a href={portal} rel="noreferrer">Open the client workspace</a></p>}
    {location && <p>{location}</p>}
    <div>
      <Link className="btn decide" href="/start">Write a project brief</Link>
      <Book button />
      {canSend && <Enquiry />}
    </div>
    {!canSend && <p>You can save, print or share the brief yourself.</p>}
    {booking && <Link href="/book">Prepare a call sheet</Link>}
    {email && <p><a href={'mailto:' + email}>{email}</a></p>}
    {address && <p><Link href="/">{new URL(address).host}</Link></p>}
    {socials.map(url => <p key={url}><a href={url} rel="me noreferrer">{url.slice(8)}</a></p>)}
  </Paper>;
}
