'use client';

import Link from 'next/link';
import { useState } from 'react';
import { keepNotes } from '@/app/start/notes';
import css from './decision.module.css';

const decisions:Record<string,[string,string,string]>={
  'brand-identity':['Where must the mark work first?','A tiny label','A storefront'],
  'pitch-deck':['What must the audience remember?','The problem','The decision'],
  'design-system':['What happens to an exception?','Repair it everywhere','Keep a local override'],
  animation:['How should the letters land?','Stop precisely','Settle softly'],
  website:['What stays in view?','The product','The price and action'],
  'framer-webflow':['Who changes the next issue?','An editor','A designer'],
  'web-app':['Which route matters most?','Shortest distance','First delivery on time'],
  'mobile-app':['How should someone explore?','Swipe freely','Follow a guided path'],
  'design-engineering':['When space runs out, what moves?','Stack the content','Crop the picture'],
  'full-stack':['What happens if a seat sells?','Offer the nearest seat','Let the buyer pick again'],
  'ai-agents':['Who checks a disputed answer?','The source owner','The support team'],
  automations:['What should happen to a mismatch?','Hold it for review','Ask for a corrected payment'],
};

export function Decision({slug}:{slug:string}) {
  const [question,...options]=decisions[slug];
  const [answer,pick]=useState('');
  return <section className={css.decision} aria-label="Project decision">
    <h2>{question}</h2>
    <div className="picks">{options.map(option=><button key={option} aria-pressed={option===answer}
      onClick={()=>pick(option===answer?'':option)}>{option}</button>)}</div>
    <div role="status">{answer && <Link className="btn decide" href={'/start?service='+slug}
      onNavigate={()=>keepNotes(question+' '+answer)}>Add this decision to my brief</Link>}</div>
  </section>;
}
