import { preview } from '@/data/site';
import YourPage from './YourPage';

export const metadata = { title: 'Your page', description: 'Mark up to three things that bother you on a page you have today, and see it stand in the studio. The picture stays in your browser.', ...preview('your-page', 'Now your page. Newance') };
export default function Page() { return <YourPage />; }
