export type Role = 'guest' | 'cook';
export type Dish = { id: string; name: string; text: string; price: number; uses: Record<string, number> };
export type Order = { no: number; table: number; items: Record<string, number>; total: number; state: 'new' | 'cooking' | 'ready' };
export type Db = { dishes: Dish[]; stock: Record<string, number>; full: Record<string, number>; orders: Order[]; next: number };
export type Ask = { as: Role; method: 'GET' | 'POST' | 'PATCH'; path: string; body?: Record<string, unknown> };
export type Reply = { status: 200 | 201 | 400 | 403 | 404 | 409; body: unknown };
export const db: Db = {
  dishes: [
    { id: 'miso', name: 'Miso', text: 'Egg, corn, spring onion', price: 12, uses: { noodles: 1, broth: 1, eggs: 1 } },
    { id: 'plain', name: 'Plain and hot', text: 'Just broth and noodles', price: 8, uses: { noodles: 1, broth: 1 } },
    { id: 'double', name: 'Double egg', text: 'For a bad day', price: 14, uses: { noodles: 1, broth: 1, eggs: 2 } },
    { id: 'egg', name: 'An egg', text: 'Soy, six minutes', price: 2, uses: { eggs: 1 } },
  ],
  stock: { noodles: 9, broth: 11, eggs: 4 }, full: { noodles: 20, broth: 20, eggs: 12 },
  orders: [{ no: 70, table: 7, items: { miso: 1, double: 1 }, total: 26, state: 'cooking' }, { no: 71, table: 4, items: { plain: 2, egg: 1 }, total: 18, state: 'new' }], next: 72,
};
export const needs = (d: Db, items: Record<string, number>) => { const out: Record<string, number> = {}; for (const [id, n] of Object.entries(items)) for (const [k, v] of Object.entries(d.dishes.find((x) => x.id === id)?.uses ?? {})) out[k] = (out[k] ?? 0) + v * n; return out; };
/** What is missing for these dishes. */
export const short = (d: Db, items: Record<string, number>) => Object.entries(needs(d, items)).filter(([k, n]) => n > (d.stock[k] ?? 0)).map(([k]) => k);

/**
 * The server. It gets the data and one request, and gives back new data and a reply.
 * It never trusts the screen: prices, stock and who may do what are all checked here.
 */
export function serve(d: Db, a: Ask): [Db, Reply] {
  const no = (status: Reply['status'], error: string): [Db, Reply] => [d, { status, body: { error } }];
  if (a.method === 'GET' && a.path === '/menu') return [d, { status: 200, body: d.dishes.map((x) => ({ id: x.id, price: x.price, left: !short(d, { [x.id]: 1 }).length })) }];
  if (a.method === 'POST' && a.path === '/orders') {
    const items = Object.fromEntries(Object.entries((a.body?.items ?? {}) as Record<string, number>).filter(([id, n]) => d.dishes.some((x) => x.id === id) && Number.isInteger(n) && n > 0)), table = Number(a.body?.table);
    if (!Object.keys(items).length) return no(400, 'The order is empty');
    if (!(table >= 1 && table <= 9)) return no(400, 'There is no such table');
    const out = short(d, items); if (out.length) return no(409, `Not enough ${out.join(' or ')}`);
    const stock = { ...d.stock }; for (const [k, n] of Object.entries(needs(d, items))) stock[k] -= n;
    const order: Order = { no: d.next, table, items, total: Object.entries(items).reduce((t, [id, n]) => t + d.dishes.find((x) => x.id === id)!.price * n, 0), state: 'new' };
    return [{ ...d, stock, next: d.next + 1, orders: [...d.orders, order] }, { status: 201, body: { no: order.no, total: order.total } }];
  }
  const at = a.path.match(/^\/orders\/(\d+)$/);
  if (a.method === 'PATCH' && at) {
    if (a.as !== 'cook') return no(403, 'Only the kitchen can do that');
    const o = d.orders.find((x) => x.no === +at[1]); if (!o) return no(404, 'No order with that number');
    const state = o.state === 'new' ? 'cooking' : 'ready';
    return [{ ...d, orders: d.orders.map((x) => (x === o ? { ...o, state } : x)) }, { status: 200, body: { no: o.no, state } }];
  }
  if (a.method === 'PATCH' && a.path === '/stock') return a.as !== 'cook' ? no(403, 'Only the kitchen can do that') : [{ ...d, stock: { ...d.full } }, { status: 200, body: d.full }];
  return no(404, 'Nothing lives there');
}
