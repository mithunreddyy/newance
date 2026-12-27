import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Big, Scene } from '@/stage/Scene';
import { Sample } from '@/app/studio/table/Controls';
import { Price } from '@/components/Price';
import { preview } from '@/data/site';
import { services } from '@/data/services';
import { demos, moments } from '@/demos';
import css from './page.module.css';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => services.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = services.find((x) => x.slug === slug);
  return { title: s?.name, description: s?.line, ...preview(slug, `${s?.name}, by Newance`) };
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const at = services.findIndex((x) => x.slug === slug);
  if (at < 0) notFound();
  const s = services[at], next = services[(at + 1) % services.length];
  const sample = s.sample && demos[s.sample], Moment = moments[slug];
  return (
    <>
      <Scene form={slug} first>
        <Big as="h1" lines={s.title} />
        <p>{s.line}</p>
        <p><Price s={s} /></p>
        <Link className="btn decide" href={`/start?service=${slug}`}>Start a project</Link>
      </Scene>
      <div className="sheet" data-solid>
        <div className="inner">
          <section className={css.lists} aria-label="About this service">
            {([['What you get', s.gives], ['What changes the price', s.price]] as const).map(([title, items]) => (
              <div key={title} className="rise">
                <h2>{title}</h2>
                <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            ))}
          </section>
          {sample && (
            <section id="sample" className={css.sample} aria-label="Working sample">
              {sample.title && <><h2>{sample.title}</h2><p>{sample.text}</p></>}
              <sample.Demo />
              <Sample slug={slug} />
            </section>
          )}
        </div>
      </div>
      {Moment && <Moment />}
      <Scene form={next.slug}>
        <p>Next</p>
        <Big lines={next.title} />
        <Link className="btn decide" href={`/services/${next.slug}`}>See {next.name}</Link>
      </Scene>
    </>
  );
}
