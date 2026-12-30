'use client';

import Link from 'next/link';
import { keepNotes } from '@/app/start/notes';
import { useState, useEffect, useRef } from 'react';
import { Identity, Deck, System, Motion, Website } from './PrintArt';
import { Edition } from './ProductArt';
import { Observatory, PostOffice, Pavilion } from './Studio';
import { Dispatch } from './Dispatch';
import { Cinema, Balance } from './Machines';
import css from './art.module.css';

const studies = {
  'brand-identity': [Identity, 'One outline becomes a mark, a label and a carton.'],
  'pitch-deck': [Deck, 'Three slides follow the same train line.'],
  'design-system': [System, 'A shared rule sets the ink and pattern across the collection.'],
  animation: [Motion, 'Scrub through a word. Change the delay between letters and compare two ways of landing.'],
  website: [Website, 'The light changes while the lamp and price stay in view.'],
  'framer-webflow': [Edition, 'Edit the special once. Publish it on paper or on a phone.'],
  'web-app': [Dispatch, 'Simulated courier route. Each block is 100 m. The last stop ends the run.'],
  'mobile-app': [Observatory, 'A pocket observatory with three imaginary constellations.'],
  'design-engineering': [Pavilion, 'Resize the poster. Its lettering, columns and illustration share the available space.'],
  'full-stack': [Cinema, 'Simulated booking. Choosing another seat releases your first one.'],
  'ai-agents': [PostOffice, 'Simulated mailroom. Replies use the print shop’s rules. No AI model runs or sends mail.'],
  automations: [Balance, 'Simulated payments. Only exact matches clear automatically.'],
} as const;

export function Artwork({slug}:{slug:string}) {
  const [Piece,note] = studies[slug as keyof typeof studies];
  const figure = useRef<HTMLElement>(null);
  useEffect(()=>{
    const el = figure.current!;
    const observer = new IntersectionObserver(([entry])=>{
      if (!entry.isIntersecting) return;
      el.dataset.entered = '';
      observer.disconnect();
    },{threshold:.15});
    observer.observe(el);
    return ()=>observer.disconnect();
  },[]);
  return <figure ref={figure} className={css.study} data-study={slug} data-solid>
    <Piece/>
    <figcaption><span>Fictional study</span>{note}</figcaption>
  </figure>;
}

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
