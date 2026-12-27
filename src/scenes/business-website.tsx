'use client';
import { useState } from 'react';
import { Signature } from '@/app/studio/table/session';
import Image from 'next/image';
import { useStay } from '@/components/useStay';
import { auditSite, formatDate, resolvePreview, sampleSite, type Choice } from '@/demos/business-website/logic';
import css from './business-website.module.css';

const names = ['Project architect', 'Studio director', 'Urban designer', 'Interior designer'];
const site = {
  ...sampleSite, name: 'Forma', headline: 'Careers in architecture',
  jobs: sampleSite.jobs.map((job, i) => ({ ...job, title: names[i] })),
};
const odd = auditSite(site).nuances.find((n) => n.kind === 'job-expired')!;
const role = site.jobs.find((job) => odd.key === `job:${job.id}`)!;

export default function BusinessWebsite() {
  const [shown, setShown] = useState(false);
  const [choice, setChoice] = useState<Choice | null>(null);
  const choices = useStay<HTMLDivElement>(choice);
  const { jobs } = auditSite({ ...site, ...resolvePreview(site, choice ? { [odd.key]: choice } : {}) });
  const extended = choice && jobs.find((job) => job.id === role.id);
  const decide = (next: Choice | null) => { setChoice(next); setShown(true); };

  return (
    <div className={css.scene}>
      <div className={css.site} data-shown={shown}>
        <Image src="/forma.png" alt="" width={1122} height={1402} preload sizes="(max-width: 600px) 120vw, (max-width: 1240px) 90vw, 980px" />
        <div className={css.top}>
          <p className={css.brand}><Signature width={36} />{site.name}</p>
          <button type="button" className={`btn ${css.toggle}`} aria-expanded={shown} aria-controls="forma-roles" onClick={() => setShown(!shown)}>
            {shown ? 'Close roles' : 'View open roles'}
          </button>
        </div>
        <div className={css.page}>
          <p className={css.headline}>{site.headline}</p>
          <ul id="forma-roles" className={css.roles} aria-label="Roles on Forma’s page">
            {jobs.map((job) => (
              <li key={job.id} data-expired={job.status === 'expired' || undefined}>
                {job.title} <span className="num">{job.status === 'expired' ? 'Closed' : 'Closes'} {formatDate(job.closes)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className={css.below}>
        <p className="soft">{jobs.filter((job) => job.status === 'open').length} of {jobs.length} roles are open</p>
        <div className={css.ask}>
          <div role="status">
            {choice
              ? <p>{role.title} is {extended ? `open until ${formatDate(extended.closes)}` : 'off the page'}.</p>
              : <p className="waits">{role.title} has expired.</p>}
            <p className="soft">{choice ? 'Nothing else is waiting.' : `It closed on ${formatDate(role.closes)} and is still on the page.`}</p>
          </div>
          <div className={css.choices} ref={choices}>
            {choice
              ? <button type="button" className="btn" onClick={() => decide(null)}>Undo</button>
              : odd.choices.map((c, i) => <button key={c.label} type="button" className={i ? 'btn' : 'btn decide'} onClick={() => decide(c)}>{c.label}</button>)}
          </div>
        </div>
      </div>
    </div>
  );
}
