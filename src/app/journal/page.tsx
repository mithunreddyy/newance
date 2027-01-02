import Link from 'next/link';
import { articles } from '@/data/journal';
import { preview } from '@/data/site';
import { Paper } from '../Paper';

export const metadata = { title: 'Studio journal', description: 'Working notes on project scope, design systems, AI agents and automation, with a studio exercise for each.', ...preview('studio', 'Newance studio journal', '/journal') };

export default function Journal() {
  return <Paper edition="journal" title="Studio journal">
    {articles.map((a, i) => <section key={a.slug}>
      <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
      <h2><Link href={'/journal/' + a.slug}>{a.title}</Link></h2>
      <p>{a.answer}</p><Link href={a.href}>{a.action}</Link>
    </section>)}
  </Paper>;
}
