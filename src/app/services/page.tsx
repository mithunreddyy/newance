import { address, preview } from '@/data/site';
import { services } from '@/data/services';
import { Structured, offer } from '@/components/Structured';
import { Rooms } from '@/stage/Rooms';
import { Strips } from './Strips';

export const metadata = { title: 'Design, software and AI services', description: 'Explore Newance services from brand identity and website design to full-stack development, AI agents and workflow automation.', ...preview('services', 'Services. Newance') };

export default function Services() {
  return <>
    <Structured data={{ '@type': 'OfferCatalog', name: 'Newance services', url: address + '/services', itemListElement: services.map(s => ({
      ...offer(s), itemOffered: { '@type': 'Service', name: s.name, description: s.line, url: address + '/services/' + s.slug },
    })) }} />
    <Strips />
    <Rooms />
  </>;
}
