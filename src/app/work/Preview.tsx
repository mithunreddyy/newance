'use client';

import { useChoice } from '@/app/session';
import { Spread, type Props } from './Spread';
import { Umbra, Zest, Fell, Weft } from './Projects';
import { Nightline } from './Nightline';
import { City, Atlas, Post, Balance } from './studies/Studies';

import { Adjust } from '@/components/Range';
import css from './work.module.css';

const notes = [
  ['Headline', 'Which film is playing?'],
  ['Showtime', 'Which night is this?'],
  ['Button', 'How much is a seat?'],
];

const iris = Array.from({length: 48}, (_,i) =>
  <path key={i} transform={`rotate(${i*7.5})`} d="M0 -99 Q-50 -50 0 -12 Q-45 -53 6.5 -98.8Z" />);

export function Preview(props: Props) {
  switch (props.study.slug) {
    case 'umbra': return <Umbra {...props} />;
    case 'zest': return <Zest {...props} />;
    case 'fell': return <Fell {...props} />;
    case 'nightline': return <Nightline {...props} />;
    case 'weft': return <Weft {...props} />;
    case 'city-run': return <City {...props} />;
    case 'atlas': return <Atlas {...props} />;
    case 'first-post': return <Post {...props} />;
    case 'on-balance': return <Balance {...props} />;
    default: return <Interval {...props} />;
  }
}

function Interval({study,detail}:Props) {
  const [value, set] = useChoice('interval');
  const cover = <div className={css.cinema} aria-hidden="true">
      <svg className={css.iris} viewBox="-100 -100 200 200" style={{transform:`rotate(${value*32}deg) scale(${.88+value*.06})`}}>
        {iris}
        <circle r="11" fill="var(--bone)" />
      </svg>
      <strong>{detail ? 'Screen 02' : 'Interval'}</strong>
      {detail ? <div className={css.booking}>
        <div data-focus={value===0}>After Hours</div>
        <div data-focus={value===1}>Midnight · 35 mm</div>
        <div data-focus={value===2}>Book a seat</div>
      </div> : <div className={css.film}>After<br/>Hours</div>}
      <div key={detail?value:0} className={css.ticket}>
        <div><b>{detail?'After Hours':'Screen 02'}</b><span>Midnight / 35 mm</span></div>
        <div><b>0{value+1} / {notes[value][0]}</b><span>{notes[value][1]}</span></div>
        <i style={{top:(15+value*29)+'%'}} />
      </div>
  </div>;
  return <Spread study={study} detail={detail} cover={cover} result={notes[value].join(' · ')}>
    <Adjust decrease="Previous note" increase="Next note" label="Move the note" min={0} max={notes.length - 1} value={value}
      display={notes[value][0]} onValue={set} />
  </Spread>;
}
