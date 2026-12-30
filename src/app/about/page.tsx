import { Paper } from '../Paper';
import { bio, location } from '@/data/studio';
import { Structured, studio } from '@/components/Structured';
import { address, preview } from '@/data/site';
import { Archive } from './Drafts';
import { Table } from './Table';

export const metadata = { title: 'About', description: 'How Newance works: one made-up job on one long table, from the first note to the finished page.', ...preview('about', 'One job, start to finish. A long green table with a note on it') };

export default function About() {
  return <>
    <Structured data={{ '@type': 'AboutPage', url: address + '/about', name: 'About Newance', mainEntity: studio }} />
    <Table />
    <Archive />
    {(bio || location) && <Paper>{bio && <p>{bio}</p>}{location && <p>{location}</p>}</Paper>}
  </>;
}
