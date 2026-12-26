export const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;
export type Invoice = { id: number; amount: number; day: typeof days[number] | null };

export const sample: Invoice[] = [
  { id: 37, amount: 850, day: 'Mon' },
  { id: 38, amount: 1250, day: 'Tue' },
  { id: 39, amount: 640, day: 'Wed' },
  { id: 40, amount: 1120, day: 'Thu' },
  { id: 41, amount: 980, day: 'Fri' },
  { id: 42, amount: 900, day: null },
];

export function sales(rows: Invoice[]) {
  const totals = days.map(day => rows.reduce((sum, row) => row.day === day ? sum + row.amount : sum, 0));
  return { totals, total: totals.reduce((a, b) => a + b, 0), undated: rows.filter(row => !row.day) };
}
