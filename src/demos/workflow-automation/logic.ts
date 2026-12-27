// Matches a payout file to orders. Amounts are whole dollars.
export type Order = { id: string; item: string; total: number };
export type Row = { order: string; amount: number } | { bad: string };
export type Nuance = { kind: 'unreadable' | 'orphan' | 'duplicate' | 'amount' | 'missing'; order: string; amount?: number; text: string; choices: string[] };

export const orders: Order[] = [
  { id: '1041', item: 'Brass lamp', total: 2400 }, { id: '1042', item: 'Two tea bowls', total: 1180 },
  { id: '1043', item: 'Cotton throw', total: 1850 }, { id: '1044', item: 'Serving tray', total: 960 },
  { id: '1045', item: 'Dinner set', total: 5200 }, { id: '1046', item: 'Table runner', total: 740 },
  { id: '1047', item: 'Six glasses', total: 1500 }, { id: '1048', item: 'Wall hook', total: 320 },
];
export const FEE = 0.02;
export const dollars = (n: number) => `$${n.toLocaleString('en-US')}`;
export const net = (total: number) => Math.round(total * (1 - FEE));
export const samplePayout = `order,amount
1042,1156
1041,2352
1043,1813
1044,941
1045,5096
1045,5096
1046,725
1047,980
1052,1470`;

export function parsePayout(text: string): Row[] {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (/^order\s*,\s*amount$/i.test(lines[0] ?? '')) lines.shift();
  return lines.map((line) => {
    const m = line.match(/^#?(\d+)\s*,\s*\$?\s*(\d+(?:\.\d{1,2})?)$/);
    return m ? { order: m[1], amount: Number(m[2]) } : { bad: line };
  });
}

export function reconcile(rows: Row[], list: Order[] = orders) {
  const matched: (Order & { amount: number })[] = [], nuances: Nuance[] = [], seen = new Set<string>();
  for (const r of rows) {
    if ('bad' in r) { nuances.push({ kind: 'unreadable', order: r.bad, text: `“${r.bad}” isn’t an order number and an amount.`, choices: ['Skip this line', 'Ask the payment company'] }); continue; }
    const o = list.find((x) => x.id === r.order);
    if (!o) nuances.push({ kind: 'orphan', order: r.order, amount: r.amount, text: 'Money arrived for an order that isn’t in your shop.', choices: ['Hold the money aside', 'Ask the payment company'] });
    else if (seen.has(r.order)) nuances.push({ kind: 'duplicate', order: r.order, amount: r.amount, text: `Paid twice for the ${o.item.toLowerCase()}.`, choices: ['Report the second payment', 'Keep it until they ask'] });
    else if (Math.abs(r.amount - net(o.total)) > 1) nuances.push({ kind: 'amount', order: r.order, amount: r.amount, text: `You were due ${dollars(net(o.total))} after the fee and got ${dollars(r.amount)}. It may be a part refund.`, choices: ['Record a part refund', 'Dispute the difference'] });
    else matched.push({ ...o, amount: r.amount });
    if (o) seen.add(r.order);
  }
  for (const o of list) if (!seen.has(o.id)) nuances.push({ kind: 'missing', order: o.id, amount: 0, text: `No payment yet for the ${o.item.toLowerCase()}.`, choices: ['Check again tomorrow', 'Ask the payment company'] });
  return { matched, nuances };
}
