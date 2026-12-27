// Answers questions to a made-up lamp and homeware shop from its stock list and its rules. No AI model.
export type Item = { name: string; words: string[]; price: number; size: string; stock: number };
export type Reason = 'damage' | 'person' | 'unknown';
export type Reply = { kind: 'empty' } | { kind: 'answer'; text: string; from: string } | { kind: 'person'; reason: Reason; about: string[] };

export const items: Item[] = [
  { name: 'Brass lamp', words: ['lamp', 'brass'], price: 90, size: '48 cm tall, with a 2 m cord', stock: 6 },
  { name: 'Clay bowl', words: ['bowl', 'clay'], price: 24, size: '22 cm across', stock: 0 },
  { name: 'Linen shade', words: ['shade', 'linen'], price: 38, size: '30 cm across', stock: 3 },
  { name: 'Oak stool', words: ['stool', 'oak'], price: 120, size: '45 cm high', stock: 1 },
];
export const rules = [
  { words: ['deliver', 'delivery', 'ship', 'shipping', 'post'], text: 'We deliver on Tuesdays and Fridays. It costs $8, and nothing over $100.' },
  { words: ['return', 'exchange', 'days'], text: 'You can return anything unused within 30 days.' },
  { words: ['open', 'hour', 'close', 'closed', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday', 'today', 'tomorrow', 'weekend'], text: 'We open Tuesday to Sunday, 10 to 6. We are closed on Mondays.' },
  { words: ['pay', 'card', 'cash'], text: 'We take cards and cash.' },
];

const asks = {
  size: ['size', 'big', 'tall', 'wide', 'high', 'long', 'cord', 'large', 'small', 'measure'],
  price: ['price', 'cost', 'much'],
  stock: ['stock', 'back', 'left', 'available', 'have', 'got', 'sell', 'buy', 'get', 'any', 'keep', 'want', 'need'],
};
const damage = ['chipped', 'chip', 'broken', 'broke', 'cracked', 'crack', 'damaged', 'scratched', 'faulty', 'wrong', 'missing', 'late', 'refund'];
const human = ['person', 'human', 'someone', 'manager', 'complain', 'complaint', 'discount', 'cheaper'];
const small = new Set('a an the is are was be do does did can could will would i you we it my your our me us of for to in on at and or if yet still please hi hello thanks thank how what when which there this that these those many with one ones shop store am today cm'.split(' '));
const numbers: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const single = (w: string) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') && w !== 'brass' && w !== 'days' ? w.slice(0, -1) : w);

/** Reads the words, not the meaning. A word it doesn't know sends the question to a person, so it never guesses. */
export function answer(question: string, list: Item[] = items): Reply {
  const typed = question.match(/[\p{L}\p{N}]+/gu) ?? [], words = typed.map((w) => single(w.toLowerCase()));
  if (!words.length) return { kind: 'empty' };
  const has = (set: string[]) => words.some((w) => set.includes(w)), at = list.findIndex((i) => i.words.some((w) => words.includes(w)));
  if (has(damage)) return { kind: 'person', reason: 'damage', about: words.filter((w) => damage.includes(w)) };
  if (has(human)) return { kind: 'person', reason: 'person', about: words.filter((w) => human.includes(w)) };
  const others = list.filter((i, k) => k !== at && i.words.some((w) => words.includes(w)));
  const item = list[at];
  const rule = rules.findIndex((r) => r.words.some((w) => words.includes(w) && !(item && w === 'today')));
  const known = [...(item?.words ?? []), ...(rule >= 0 ? rules[rule].words : []), ...Object.values(asks).flat()];
  const strange = typed.filter((_, k) => { const w = words[k]; return !known.includes(w) && !small.has(w) && !Object.hasOwn(numbers, w) && !/^\d+$/.test(w); });
  if (strange.length || others.length || (!item && rule < 0)) return { kind: 'person', reason: 'unknown', about: strange };
  if (rule >= 0) return { kind: 'answer', text: rules[rule].text, from: `Shop rules, line ${rule + 1}` };
  const from = `Stock list, line ${at + 1}`, n = words.map((w) => numbers[w] ?? (/^\d+$/.test(w) ? Number(w) : 0)).find((v) => v > 0) ?? 1, it = item.name.toLowerCase();
  if (has(asks.size)) return { kind: 'answer', text: `The ${it} is ${item.size}.`, from };
  const price = n > 1 ? `${n} cost $${item.price * n}.` : `The ${it} costs $${item.price}.`;
  if (has(asks.price)) return { kind: 'answer', text: item.stock ? price : `${price} It’s sold out for now.`, from };
  if (!item.stock) return { kind: 'answer', text: `The ${it} is sold out for now.`, from };
  if (n > item.stock) return { kind: 'answer', text: `We have only ${item.stock} left, so ${n} is more than we can sell you today.`, from };
  return { kind: 'answer', text: item.stock === 1 ? `Yes, one ${it} is left. It costs $${item.price}.` : `Yes, we have ${item.stock}. The ${it} costs $${item.price}.`, from };
}
