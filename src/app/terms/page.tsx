import Link from 'next/link';
import { preview } from '@/data/site';
import { workingTerms } from '@/data/studio';
import { StudioNotes } from '../Paper';

export const metadata = { title: 'Terms', description: 'How to read the prices and examples on this site.', ...preview('pricing', 'Newance prices', '/terms') };

export default function Terms() {
  return <StudioNotes title="Terms">
    <h2>Samples</h2><p>The names, businesses and numbers in our samples are made up. The controls work, but no real orders, refunds or payments go through.</p>
    <h2>Prices</h2><p>Prices are starting amounts in US dollars. Hosting and other companies’ fees are separate. A brief records what you have in mind. It doesn’t place an order.</p>
    {workingTerms && <section><h2>Working together</h2><p>{workingTerms}</p></section>}
    <p><Link href="/pricing">See starting prices</Link> · <Link href="/contact">Contact Newance</Link></p>
  </StudioNotes>;
}
