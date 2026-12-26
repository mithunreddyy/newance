import type { Service } from '@/data/services';

export function Price({ s }: { s: Service }) {
  return <span className="num">From {s.from}</span>;
}
