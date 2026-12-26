import Link from 'next/link';
import { Index } from '@/components/Index';
import { services } from '@/data/services';
import { Big } from '@/stage/Scene';
import css from './page.module.css';

export const metadata = { title: 'Services', description: 'AI agents, automations and websites first. Then brand, animation, design systems and software.' };

export default function Services() {
  return (
    <>
      <section className={css.stage} data-form="ai-agents">
        <div data-spot className={css.spot} />
        <div className={css.title}><Big as="h1" lines={['Services']} /></div>
        <ul>
          {services.map((s) => (
            <li key={s.slug}><Link href={`/services/${s.slug}`} data-row data-form={s.slug}>{s.name}</Link></li>
          ))}
        </ul>
      </section>
      <div className={`sheet ${css.list}`}><Index /></div>
    </>
  );
}
