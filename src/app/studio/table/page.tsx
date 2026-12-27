import { Slats } from './Slats';
import { preview } from '@/data/site';
import { Table } from './Table';
import { Studies } from './Studies';
import { Press } from './Press';
import css from './table.module.css';

export const metadata = { title: 'The worktable', ...preview('worktable', 'Twelve studies for one lamp shop') };

export default function Worktable() {
  return <div className={css.room} data-form="wall-clay" data-first data-solid>
    <Table />
    <Studies />
    <Press /><Slats />
  </div>;
}
