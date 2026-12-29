import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { enabled } from '../api/leads/store';
import { Paper } from '../Paper';
import { Inbox } from './Inbox';

export const metadata = { title: 'Studio desk', robots: { index: false, follow: false } };

export default async function Desk() {
  await connection();
  if (!enabled()) notFound();
  return <Paper title="Studio desk"><Inbox /></Paper>;
}
