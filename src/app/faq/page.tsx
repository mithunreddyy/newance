import Link from 'next/link';
import { address, preview } from '@/data/site';
import { questions } from '@/data/answers';
import { Structured, studio } from '@/components/Structured';
import { Experiment } from '../journal/Experiment';
import { Paper } from '../Paper';

export const metadata = { title: 'Design and development FAQ', description: 'Answers about choosing a service, website costs, project briefs and first calls with Newance.', ...preview('start', 'A Newance brief', '/faq') };

export default function Questions() {
  return <Paper edition="questions" title="Questions">
    <Structured data={{ '@type': 'FAQPage', url: address + '/faq', publisher: studio,
      mainEntity: questions.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })),
    }} />
    {questions.map(([name, text, href, label]) => <details key={name}>
      <summary>{name}</summary><p>{text} <Link href={href}>{label}</Link>.</p>
      {href==='/services/website' && <Experiment slug="website-cost"/>}
      {href==='/services' && <Experiment slug="what-to-automate"/>}
      {href==='/pricing' && <Experiment slug="choosing-a-build"/>}
    </details>)}
    <p><Link href="/terms">Read the terms</Link> · <Link href="/contact">Contact Newance</Link></p>
  </Paper>;
}
