import { Index } from '@/components/Index';
import { groups } from '@/data/services';
import css from './page.module.css';

export const metadata = { title: 'Services', description: 'Identity, experience, technology, intelligence, growth and evolution.' };

export default function Services() {
  return (
    <>
      <section className={css.stage} data-form={groups[0].form} data-first>
        <div data-spot className={css.spot} />
        <h1>Services</h1>
        <ul>
          {groups.map((g) => <li key={g.id}><a href={`#${g.id}`} data-row data-form={g.form}>{g.name}</a></li>)}
        </ul>
      </section>
      <div className="sheet" data-solid><Index /></div>
    </>
  );
}
