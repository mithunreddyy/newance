import Link from 'next/link';
import { block } from './cut';
import { Wall } from './Wall';
import css from './Try.module.css';

/** Pictures of the real samples in `public/try`. Take them again when a sample changes. */
const letters = [['T', '/services/brand-identity#pull-play', 'Brand identity, pull one letter', '#21392f'], ['R', '/services/automations#wheels-play', 'Automations, turn one wheel', '#d9cdbd'], ['Y', '/services/animation#slit-play', 'Animation, slide the film', '#1d2925']] as const;
const wide = [410, 600], tall = [350, 168];

/** Three samples seen through three letters. Each letter goes to its own. */
export function Try() {
  return (
    <Wall form="wall-tan" foot={<><h2>Judge the work&nbsp;itself</h2><p>We have no public client reviews yet. The samples on this site are real&nbsp;software.</p><Link className="btn decide" href="/services/automations#sample">Try one</Link></>}>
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
