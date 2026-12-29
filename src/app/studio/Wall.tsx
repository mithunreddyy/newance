import type { CSSProperties, ReactNode, Ref } from 'react';
import { formOf } from '@/stage/forms';
import css from './Wall.module.css';

/** A full screen of the lit wall, with one big thing on it and a few words at its foot. */
export function Wall({ form, first, box, foot, children }: { form: string; first?: boolean; box?: Ref<HTMLElement>; foot: ReactNode; children: ReactNode }) {
  return (
    <section ref={box} className={css.wall} data-form={form} data-first={first || undefined} style={{ '--here': formOf(form).ground } as CSSProperties}>
      <div className={css.thing}>{children}</div>
      <div className={first ? css.foot : css.foot + ' rise'}>{foot}</div>
    </section>
  );
}
