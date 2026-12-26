import Link from 'next/link';
import { Big, Scene } from '@/stage/Scene';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <Scene form="lost" first>
      <Big as="h1" lines={['Nothing', 'built', 'here']} />
      <p>The address may be mistyped, or the page has moved.</p>
      <Link className="btn decide" href="/">Go to the home page</Link>
    </Scene>
  );
}
