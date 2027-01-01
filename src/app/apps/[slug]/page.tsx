import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Load } from '@/apps/Load';
import { apps } from '@/apps/list';
import css from '@/apps/Frame.module.css';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(apps).map((slug) => ({ slug }));

// The clients are made up, so search engines are asked to leave these pages out.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = apps[(await params).slug];
  return a ? { title: `${a.name}, for ${a.client}`, description: a.does, robots: { index: false } } : {};
}

export default async function AppPage({ params }: Props) {
  const { slug } = await params, a = apps[slug];
  if (!a) notFound();
  return <div className={css.page} data-solid>
    <nav aria-label="Back to Newance"><Link href={`/services/${slug}#app`}>Back to Newance</Link><span>{a.try}</span></nav>
    <h1 className="sr">{a.name}, a working app for {a.client}</h1>
    <div style={{ backgroundColor: a.tint }}><Load slug={slug} /></div>
  </div>;
}
