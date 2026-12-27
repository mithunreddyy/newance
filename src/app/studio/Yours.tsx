import Link from 'next/link';
import { line } from './cut';
import { Wall } from './Wall';
import css from './Yours.module.css';

const one = line('your', 1370), two = ['yo', 'ur'].map((w) => line(w, 350));
const Row = ({ w, h, d }: { w: number; h: number; d: string[] }) => <svg viewBox={`-2 -2 ${w + 4} ${h + 4}`}>{d.map((p, i) => <path key={i} d={p} />)}</svg>;

/** An empty word, waiting for a page. */
export function Yours() {
  return (
    <Wall form="wall-clay" foot={<><h2>Now your page</h2><p>Bring a picture of the page you have&nbsp;today.</p><Link className="btn decide" href="/your-page">Bring your page</Link></>}>
      <div className={css.word} aria-hidden="true">
        <div className={css.wide}><Row w={1370} {...one} /></div>
        <div className={css.tall}>{two.map((r, i) => <Row key={i} w={350} {...r} />)}</div>
        <p className={css.note}>What bothers<br />you here?</p>
      </div>
    </Wall>
  );
}
