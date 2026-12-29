import { Copies } from './Copies';
import { Slats } from './Slats';
import { preview } from '@/data/site';
import { Table } from './Table';
import { Studies } from './Studies';
import { Press } from './Press';
import css from './table.module.css';

export const metadata = { title: 'The worktable', description: 'Try twelve studies for one fictional lamp shop, from its name to its stock checks.', ...preview('worktable', 'Twelve studies for one lamp shop') };

export default function Worktable() {
  return <div className={css.room} data-form="wall-clay" data-first data-solid>
    <Table />
    <Copies />
    <Studies />
    <Press /><Slats />
  </div>;
}
