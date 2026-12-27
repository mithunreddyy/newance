import { preview } from '@/data/site';
import { Table } from './Table';

export const metadata = { title: 'About', description: 'How Newance works: one made-up job on one long table, from the first note to the finished page.', ...preview('about', 'One job, start to finish. A long green table with a note on it') };

export default function About() {
  return <Table />;
}
