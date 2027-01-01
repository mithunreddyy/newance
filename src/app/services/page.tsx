import { address, preview } from '@/data/site';
import { services } from '@/data/services';
import { Structured, offer } from '@/components/Structured';
import Link from 'next/link';
import { Shelf } from '@/apps/Shelf';
import { Big, Scene } from '@/stage/Scene';
import { Strips } from './Strips';

export const metadata = { title: 'Design, software and AI services', description: 'Explore Newance services from brand identity and website design to full-stack development, AI agents and workflow automation.', ...preview('services', 'Services. Newance') };

export default function Services() {
  return <>
    <Structured data={{ '@type': 'OfferCatalog', name: 'Newance services', url: address + '/services', itemListElement: services.map(s => ({
      ...offer(s), itemOffered: { '@type': 'Service', name: s.name, description: s.line, url: address + '/services/' + s.slug },
    })) }} />
    <Strips />
    <Shelf />
    <Scene form="growth">
      <span id="growth" /><span id="evolution" />
      <Big lines={['Growth and', 'evolution']} />
      <p>Search, analytics, hosting and looking after what we made. These have no set price yet.</p>
      <Link className="btn decide" href="/start">Write to us</Link>
    </Scene>
  </>;
}
