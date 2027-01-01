import { preview } from '@/data/site';
import { Poster } from './Poster';

export const metadata = { title: 'Your word, twelve ways', description: 'Type a word. Twelve services each draw it, and the twelve drawings make one poster to save, print or share.', ...preview('poster', 'A poster with one word drawn twelve ways', '/poster') };

export default function Page() {
  return <Poster />;
}
