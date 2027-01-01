import { articles } from '@/data/journal';
import { booking } from '@/data/booking';
import { introduction } from '@/data/answers';
import { address } from '@/data/site';
import { services } from '@/data/services';
import { studies } from '@/data/work';

export function GET() {
  const link = (title: string, path: string) => '- [' + title + '](' + address + path + ')';
  const lines = [
    '# Newance', '', '> ' + introduction, '',
    '## Services', '', 'Starting prices in USD. Hosting and third-party fees are separate.', '',
    ...services.map(s => link(s.name, '/services/' + s.slug) + ' · From ' + s.from + '. ' + s.line),
    '', '## Independent studio studies', '', ...studies.map(s => link(s.name, '/work/' + s.slug) + ' · ' + s.question),
    '', '## Working notes', '', ...articles.map(a => link(a.title, '/journal/' + a.slug)), link('Studio tools', '/studio/lab'), link('One word, twelve ways', '/poster'),
    '', '## Studio', '', link('About Newance', '/about'), link('Journal', '/journal'), link('Pricing', '/pricing'),
    link('Common questions', '/faq'), link(booking ? 'Book a call' : 'Plan a call', '/book'), link('Project brief', '/start'), link('Contact', '/contact'), '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
