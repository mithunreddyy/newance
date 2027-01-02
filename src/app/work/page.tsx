import { preview } from '@/data/site';
import { studies } from '@/data/work';
import { Preview } from './Preview';
import { Slats } from './Slats';
import css from './work.module.css';

export const metadata = { title: 'Selected work', description: 'Independent studies you can try in the studio.', ...preview('animation', 'Selected work at Newance', '/work') };

export default function Work() {
  return <div className={css.gallery} data-form="wall-clay" data-first data-solid>
    <header className={css.heading}>
      <h1>Selected work</h1>
      <p>Ten fictional projects you can try. Move the moon, close a bridge or find the payment that doesn’t match.</p>
    </header>
    <Slats />
    <div className={css.pair}>{studies.map(item => <article key={item.slug}><Preview study={item} /></article>)}</div>
  </div>;
}
