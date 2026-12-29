import { preview } from '@/data/site';
import { studies } from '@/data/work';
import { Preview } from './Preview';
import css from './work.module.css';

export const metadata = { title: 'Selected work', description: 'Independent studies you can try in the studio.', ...preview('animation', 'Selected work at Newance', '/work') };

export default function Work() {
  return <div className={css.gallery} data-form="wall-clay" data-first data-solid>
    <header className={css.heading}>
      <h1>Selected work</h1>
      <p>Six fictional projects you can try. Move the moon, weave a pattern or find a cabin on the night train.</p>
    </header>
    <div className={css.pair}>
      {studies.map(study => <article key={study.slug}><Preview study={study} /></article>)}
    </div>
  </div>;
}
