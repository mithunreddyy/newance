export type Dish = { id: number; name: string; text: string; price: number; part: 'Morning' | 'Noon' | 'Cake'; out?: boolean };
export type Site = { headline: string; note: string; open: string; order: ('Morning' | 'Noon' | 'Cake')[]; dishes: Dish[] };
export const site: Site = {
  headline: 'Toast, mostly.', note: 'Eleven seats and a good oven. We don’t take bookings, and nobody has ever waited long.', open: 'Open today until four', order: ['Morning', 'Noon', 'Cake'],
  dishes: [
    { id: 1, name: 'Marrow on toast', text: 'Parsley, lemon, a lot of salt', price: 12, part: 'Morning' }, { id: 2, name: 'Two eggs', text: 'However you like them', price: 8, part: 'Morning' }, { id: 3, name: 'Pancakes', text: 'Brown butter, pear', price: 11, part: 'Morning' },
    { id: 4, name: 'Bean stew', text: 'Since six this morning', price: 13, part: 'Noon' }, { id: 5, name: 'Cheese toastie', text: 'Three cheeses, one pickle', price: 10, part: 'Noon' }, { id: 6, name: 'Plum cake', text: 'By the slice, while it lasts', price: 5, part: 'Cake' },
  ],
};
/** What a visitor can’t see yet, said in words. Ignores fields that were changed and changed back. */
export function changes(live: Site, draft: Site): string[] {
  const out: string[] = [];
  if (live.headline !== draft.headline) out.push('The headline');
  if (live.note !== draft.note) out.push('The note');
  if (live.open !== draft.open) out.push('The opening hours');
  if (live.order.join() !== draft.order.join()) out.push('The order of the menu');
  for (const d of draft.dishes) { const was = live.dishes.find((x) => x.id === d.id); if (!was) out.push(`${d.name || 'A dish with no name'} is new`); else if (!!was.out !== !!d.out) out.push(d.out ? `${d.name} is sold out` : `${d.name} is back`); else if (was.name !== d.name || was.text !== d.text || was.price !== d.price || was.part !== d.part) out.push(d.name || 'A dish with no name'); }
  for (const d of live.dishes) if (!draft.dishes.some((x) => x.id === d.id)) out.push(`${d.name} is gone`);
  return out;
}
/** Why it can’t go out yet. */
export function stop(s: Site): string | null {
  if (!s.headline.trim()) return 'The headline is empty.';
  const bare = s.dishes.find((d) => !d.name.trim()); if (bare) return 'One dish has no name.';
  const free = s.dishes.find((d) => !(d.price > 0)); if (free) return `${free.name} has no price.`;
  return null;
}
export const change = (s: Site, id: number, c: Partial<Dish>): Site => ({ ...s, dishes: s.dishes.map((d) => (d.id === id ? { ...d, ...c } : d)) });
export const add = (s: Site, part: Dish['part']): Site => ({ ...s, dishes: [...s.dishes, { id: Math.max(0, ...s.dishes.map((d) => d.id)) + 1, name: '', text: '', price: 0, part }] });
export const swap = <T,>(a: T[], i: number, by: number) => { const k = i + by; if (k < 0 || k >= a.length) return a; const b = [...a]; [b[i], b[k]] = [b[k], b[i]]; return b; };
