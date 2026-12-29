'use client';
import { useState } from 'react';
import css from './table.module.css';

const sheets = [
  ['quarter-turn', 'Quarter turn', 'Follow the bend. The eye has to turn before the letters read as a name.'],
  ['living-letter', 'Living letter', 'Cover the picture. How much of the letter can you still recognise?'],
  ['make-room', 'Make room', 'Look at the space the picture needs beside the type. Could it fit inside?'],
  ['seven-cards', 'Seven cards', 'The letters hold the pictures. The same seven pieces make the header and the footer.'],
  ['about-a4-1440.jpg', 'The lamp drawing', 'A flat shade shows the outline. The light on the wall shows what a lamp does for the room.'],
  ['about-b2-1440.jpg', 'The moving edge', 'Slide the old layout out of the way. The comparison is easier when both lamps stay in the same place.'],
  ['start-b2-1440.jpg', 'The open question', 'An early brief with one sheet pulled forward. The other answers stay in sight while you write.'],
];
const cases = [
  ['Which word has the more even gaps?', 'Oak', 'Oak', 'The round O leaves more air. Closing the first gap makes the spaces look more even.'],
  ['Which button tells you when you’ll pay?', 'Confirm', 'Pay $90 now', 'A price and a verb tell you what the next press commits you to.'],
  ['Which dot slows as it lands?', '•', '•', 'One movement loses speed before it comes to rest. The other stops at full speed.'],
  ['Which report needs a person?', '8 paid · $720', '8 paid · $710', 'At $90 each, eight lamps should bring in $720. The total is $10 short.'],
  ['Which action is closer to your right thumb?', 'Buy', 'Buy', 'The lower edge is closer when you hold the phone in your right hand.'],
  ['Six lamps are in stock. Which reply can you trust?', 'Yes, eight are ready.', 'Six are ready. I’ll check on two.', 'The shop can promise six. A person needs to confirm the other two.'],
];
export function Studies() {
  const [sheet, setSheet] = useState(0), [back, turn] = useState(false);
  const [index, setIndex] = useState(0), [choice, choose] = useState(-1), [play, replay] = useState(0);
  const [file, title, note] = sheets[sheet], [ask, a, b, why] = cases[index];
  return <section id="studies" className={css.panel}>
    <div className={css.lead}>
      <h2>Studies</h2>
      <p>Early marks, page layouts and the brief. Turn a sheet over to see what to look for.</p>
    </div>
    <div className={css.split + ' ' + css.studies}>
      <button className={css.study} data-back={back} onClick={() => turn(!back)} aria-label={back ? 'Show the drawing' : 'Turn the drawing over'}>
        <span className={css.face} aria-hidden={back}><img src={'/studies/' + (file.includes('.') ? file : file + '.png')} alt={title} /></span>
        <span className={css.face + ' ' + css.reverse} aria-hidden={!back}><small>{title}</small>{note}</span>
      </button>
      <div className={css.index} role="group" aria-label="Sheets">
        {sheets.map(([,text], i) => <button key={text} aria-pressed={i === sheet} onClick={() => { setSheet(i); turn(false); }}>{text}</button>)}
        <p role="status" className="sr">{back ? note : title}</p>
      </div>
    </div>
    <div className={css.panel + ' ' + css.differ}>
      <div className={css.lead}>
        <h2>Find the difference</h2>
        <p><b>{index + 1} of {cases.length}</b> {ask}</p>
      </div>
      <div className={css.compare} data-test={index} data-chosen={choice >= 0} key={index + '-' + play}>
        {[0, 1].map(i => {
          const good = (index + i) % 2 === 0;
          return <button key={i} onClick={() => choose(i)} aria-pressed={choice === i} data-good={good} aria-label={index === 2 ? (good ? 'Slows down' : 'Even speed') : undefined}>
            <span>{good ? b : a}</span>
          </button>;
        })}
      </div>
      <div className={css.bar}>
        <p role="status">{choice >= 0 && ((choice + index) % 2 === 0 ? 'Yes. ' + why : 'Look again. ' + why)}</p>
        {index === 2 && <button className="btn" onClick={() => replay(play + 1)}>Replay</button>}
        <button className="btn" onClick={() => { choose(-1); setIndex((index + 1) % cases.length); }}>{index === cases.length - 1 ? 'Start again' : 'Next pair'}</button>
      </div>
    </div>
  </section>;
}
