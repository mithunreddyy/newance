import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs, Structured, studio } from '@/components/Structured';
import { address, preview } from '@/data/site';
import { archive, studies } from '@/data/work';
import { Preview } from '../Preview';
import css from '../Study.module.css';

const pages = [...studies, ...archive];
export const dynamicParams = false;
export const generateStaticParams = () => pages.map(({ slug }) => ({ slug }));
async function study(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  return pages.find(s => s.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const s = await study(params);
  return { title: s.name, description: s.question, ...preview(s.image, s.name, '/work/' + s.slug) };
}

export default async function Study({ params }: { params: Promise<{ slug: string }> }) {
  const s = await study(params);
  const next = studies[(studies.findIndex(item => item.slug === s.slug) + 1) % studies.length];
  return <article className={css.study} data-project={s.slug} data-form="wall-clay" data-first data-solid>
    <Structured data={{ '@type': 'CreativeWork', name: s.name, creator: studio, genre: 'Independent studio study',
      url: address + '/work/' + s.slug, description: s.decision, image: address + '/share/' + s.image + '.jpg' }} />
    <Breadcrumbs section="Work" path="/work" name={s.name} slug={s.slug} />
    <Preview study={s} detail />
    <nav className={css.index} aria-label="Project navigation">
      <Link href="/work">Selected work</Link>
      <Link href={'/work/' + next.slug}>Next study · {next.name}</Link>
    </nav>
  </article>;
}
