import { Experiment } from '../Experiment';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { articles } from '@/data/journal';
import { address, preview } from '@/data/site';
import { Breadcrumbs, Structured, studio } from '@/components/Structured';
import { Paper } from '../../Paper';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => articles.map(({ slug }) => ({ slug }));

async function article({ params }: Props) {
  const { slug } = await params;
  return articles.find(a => a.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const a = await article(props);
  return { title: a.title, description: a.answer, ...preview(a.service, a.title, '/journal/' + a.slug) };
}

export default async function Note(props: Props) {
  const a = await article(props);
  return <Paper edition="story" title={a.title}>
    <Structured data={{ '@type': 'Article', headline: a.title, description: a.answer, author: studio, publisher: studio,
      articleBody: [a.answer, a.example, a.exercise].join('\n'), url: address + '/journal/' + a.slug, image: address + '/share/' + a.service + '.jpg' }} />
    <Breadcrumbs section="Journal" path="/journal" slug={a.slug} name={a.title} />
    <p>{a.answer}</p><p>{a.example}</p><Experiment slug={a.slug}/><h2>Try it</h2><p>{a.exercise}</p>
    <div><Link className="btn decide" href={a.href}>{a.action}</Link></div>
    <p><Link href={'/book?service=' + a.service}>Bring a question</Link> · <Link href="/journal">All notes</Link></p>
  </Paper>;
}
