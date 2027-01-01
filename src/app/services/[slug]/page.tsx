import { articles } from '@/data/journal';
import { ProjectActions } from '@/components/Book';
import { Related } from '@/app/editions/Visit';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formOf } from '@/stage/forms';
import { Replay } from './Replay';
import { Sample } from '@/samples/Sample';
import { Artwork, Decision } from './Artwork';
import { Price } from '@/components/Price';
import { decisions } from '@/data/answers';
import { Breadcrumbs, Structured, offer, studio } from '@/components/Structured';
import { address, preview } from '@/data/site';
import { groups, services } from '@/data/services';
import css from './page.module.css';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => services.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = services.find((x) => x.slug === slug);
  if (!s) notFound();
  return { title: s.name, description: `${s.name} from ${s.from} USD. ${s.line}`, ...preview(slug, `${s.name}, by Newance`, `/services/${slug}`) };
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const at = services.findIndex((x) => x.slug === slug);
  if (at < 0) notFound();
  const s = services[at], next = services[(at + 1) % services.length];
  const form = formOf(slug);
  const group = groups.find(g => g.slugs.includes(slug));
  const [question, answer] = decisions[slug];
  return (
    <>
      <Structured data={{
        '@type': 'Service', name: s.name, description: s.line, provider: studio, serviceType: s.name,
        url: address + '/services/' + slug, image: address + '/share/' + slug + '.jpg', offers: offer(s),
      }} />
      <Breadcrumbs section="Services" path="/services" name={s.name} slug={slug} />
      <section className={css.hero} data-form={slug} data-first data-service-scene
        data-tone={form.dark ? 'dark' : 'light'} style={{'--here':form.ground} as React.CSSProperties}>
        <div className={css.art}>
          <div className={css.picture} data-spot style={{aspectRatio:form.w / form.h}} />
          <Replay />
        </div>
        <div className={css.intro}>
          <div className={css.meta}><Link href={'/services#' + slug}>{group?.name ?? 'Services'}</Link><Price s={s} /></div>
          <h1>{s.title.map(line => <span key={line}>{line} </span>)}</h1>
          <p>{s.line}</p>
          <ProjectActions service={slug} />
        </div>
      </section>
      <Sample key={slug} slug={slug} />
      <Artwork slug={slug} />
      <div className="sheet" data-solid>
        <div className="inner">
          <Decision key={slug} slug={slug}/>
          <section className={css.lists} aria-label="About this service">
            {([['What you get', s.gives], ['What changes the price', s.price]] as const).map(([title, items]) => (
              <div key={title} className="rise">
                <h2>{title}</h2>
                <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            ))}
          </section>
          <details>
            <summary>{question}</summary>
            <p>{answer} <Link href={'/book?service=' + slug}>Bring a question to a call</Link>.</p>
            {articles.filter(a => a.service === slug).map(a => <p key={a.slug}><Link href={'/journal/' + a.slug}>{a.title}</Link></p>)}
          </details>
        </div>
      </div>
      <Related slug={slug} />
      <nav className={css.next} data-entry data-form="wall" data-solid aria-label="Service navigation">
        <Link href="/services">All services</Link>
        <Link href={'/services/' + next.slug}>Next · {next.title.join(' ')}</Link>
      </nav>
    </>
  );
}
