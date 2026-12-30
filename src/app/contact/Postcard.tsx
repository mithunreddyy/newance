'use client';

import { useState } from 'react';
import Link from 'next/link';
import { keepNotes } from '../start/notes';
import { useChoice, useStudio } from '../studio/table/session';
import { useEdition } from '../editions/Finish';
import { Print } from '../editions/Print';
import css from './Postcard.module.css';

export function Postcard() {
  const {active}=useStudio();
  const print=useEdition(active??'fell');
  const [note,write]=useChoice('postcard');
  const [back,flip]=useState(false);
  return <section className={css.post}>
    <div className={css.card} data-back={back}>
      {back?<div className={css.face}><Print value={print}/><strong>Newance<br/>Studio</strong></div>:
      <label>To Newance<textarea maxLength={420} value={note} rows={4}
        placeholder="I’d like to make…" onChange={e=>write(e.target.value)}/></label>}
    </div>
    <div className="picks">
      <button onClick={()=>flip(!back)}>{back?'Write on the back':'Turn the postcard'}</button>
      <Link className="btn decide" href="/start" onNavigate={()=>{if(note.trim())keepNotes(note.trim())}}>Write a project brief</Link>
    </div>
    <small>Your note follows you to the brief. Nothing is sent here.</small>
  </section>;
}
