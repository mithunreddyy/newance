import Folders from './Folders';
import css from './page.module.css';
import { preview } from '@/data/site';

export const metadata = { title: 'Services', description: 'Identity, experience, technology, intelligence, growth and evolution.', ...preview('services', 'Services. Newance') };

export default function Services() {
  return (
    <section className={css.page} data-form="wall">
      <div className={css.top}><h1>Services</h1><p>Six folders. Open one and see what comes&nbsp;out.</p></div>
      <Folders />
    </section>
  );
}
