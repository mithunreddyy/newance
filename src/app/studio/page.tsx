import { preview } from '@/data/site';
import { Before } from './Before';
import { Notice } from './Notice';
import { Ripple } from './Ripple';
import { Try } from './Try';
import { Press } from '../editions/Visit';
import { Turn } from './Turn';
import { Yours } from './Yours';

export const metadata = { title: 'Studio', description: 'Notice what others miss. How Newance turns an ordinary page into one worth remembering.', ...preview('studio', 'Notice what others miss. Newance studio') };

export default function Studio() {
  return <><Notice /><Before /><Ripple /><Try /><Yours /><Press /><Turn /></>;
}
