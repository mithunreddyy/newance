import Link from 'next/link';
import { block } from './cut';
import { Wall } from './Wall';
import css from './Try.module.css';

const letters = [['T', '/studio/lab', 'Draw a mark', '#21392f'], ['R', '/studio/table/order', 'Run an order', '#d9cdbd'], ['Y', '/studio/table#press', 'Print a pattern', '#1d2925']] as const;
const wide = [410, 600], tall = [350, 168];

/** Each letter opens a studio tool. */
export function Try() {
  return (
    <Wall form="wall-tan" foot={<><h2>Try the studio tools</h2><p>Draw a mark, run an order or print a pattern.</p><Link className="btn decide" href="/studio/lab">Draw a mark</Link></>}>
      <div className={css.row}>
        {letters.map(([ch, href, name, fill]) => (
          <Link key={ch} href={href} aria-label={name} className={css.letter}>
            {[wide, tall].map(([w, h]) => {
              const id = `${ch}${w}`;
              return <svg key={w} viewBox={`0 0 ${w} ${h}`} className={w === wide[0] ? css.wide : css.tall} aria-hidden="true"><clipPath id={id}><path d={block(ch, w, h)} /></clipPath><g clipPath={`url(#${id})`}><rect width={w} height={h} fill={fill} /><image href={`/try/${ch.toLowerCase()}.jpg`} width={w} height={h} preserveAspectRatio={ch === 'Y' ? 'xMidYMin slice' : 'xMidYMid slice'} /></g></svg>;
            })}
          </Link>
        ))}
      </div>
    </Wall>
  );
}
