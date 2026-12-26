import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { checks } from '@/demos/checks';
import { BuiltSheet } from './BuiltSheet';

/** "See how it's built": the real rules file, read when the site is built, and checks that run in the visitor's browser. */
export async function Built({ slug }: { slug: string }) {
  if (!checks[slug]) return null;
  const source = await readFile(join(process.cwd(), 'src/demos', slug, 'logic.ts'), 'utf8');
  return <BuiltSheet slug={slug} source={source.trimEnd()} />;
}
