import Link from 'next/link';
import paper from '@/components/PaperLinks.module.css';
import { booking } from '@/data/booking';

export function Book({ service, button }: { service?: string; button?: boolean }) {
  const style = button ? 'btn ' + paper.button + ' ' + paper.booking : paper.call;
  return booking ? <a className={style} href={booking} rel="noreferrer" target="_blank">Book a call</a> :
    <Link className={style} href={service ? '/book?service=' + service : '/book'}>Plan a call</Link>;
}

export function ProjectActions({ service }: { service?: string }) {
  return <div className={paper.actions}>
    <Link className="btn decide" href={service ? '/start?service=' + service : '/start'}>Start a project</Link>
    <Book service={service} button />
  </div>;
}
