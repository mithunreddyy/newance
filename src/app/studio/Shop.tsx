import css from './Shop.module.css';

/** A room built in 3D, with the light worked out by following its rays, then kept as pictures. The lamp stands in the same place in both, so the line between the two pages runs down its middle. */
const Room = ({ name }: { name: 'day' | 'night' }) => <img className={css.room} src={`/room/${name}-1650.webp`} srcSet={`/room/${name}-1650.webp 1650w, /room/${name}-3300.webp 3300w`} sizes="(max-width: 700px) 1200px, 160vw" width={2200} height={920} alt="" loading="lazy" decoding="async" draggable={false} />;

/** A made-up lamp shop’s page, as it was and after. It is a picture, so nothing on it can be pressed. */
export function Shop({ after }: { after?: boolean }) {
  return (
    <div className={`${css.shop} ${after ? css.after : css.was}`}>
      <Room name={after ? 'night' : 'day'} />
      {after && (
        <svg className={css.size} viewBox="0 0 1000 660">
          <path d="M426 40H574M426 32v16M574 32v16" /><text x="588" y="47">44 cm</text>
          <text className={css.wide} x="81" y="432" textAnchor="middle">2.4 m of cord</text>
        </svg>
      )}
      <div className={css.bar}><b>Oak &amp; Brass</b><span>{after ? 'Bag' : 'Menu'}</span></div>
      {after ? (
        <div className={css.words}>
          <div className={css.title}>A lamp<br />for one<br />good chair.</div>
          <div className={css.press}>Buy it for $90</div>
          <div className={css.small}>With a warm white bulb in the&nbsp;box.</div>
        </div>
      ) : <>
        <div className={css.words}>
          <div className={css.title}>Welcome<br />to our<br />store</div>
          <div className={css.small}>Quality lighting for&nbsp;everyone.</div>
          <div className={css.press}>Learn more</div>
        </div>
        <div className={css.cards}>{['Quality', 'Service', 'Value'].map((t) => <div key={t}>{t}</div>)}</div>
      </>}
    </div>
  );
}
