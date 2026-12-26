import { preview } from '@/data/site';
import { Rooms } from '@/stage/Rooms';

export const metadata = { title: 'Services', description: 'Identity, experience, technology, intelligence, growth and evolution.', ...preview('services', 'Services. Newance') };

export default function Services() {
  return <><h1 className="sr">Services</h1><Rooms /></>;
}
