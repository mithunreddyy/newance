export const scope = ['Catalogue', 'Editor', 'Online payments', 'Existing brand', 'Stock connection'];
export const inks = { Pine: '#21392f', Ink: '#18211d', Mist: '#ccd5cf' };
export type Project = {
  name: string; hotels: boolean; count: number; ink: keyof typeof inks; size: number; radius: number; gap: number; speed: number; ease: boolean;
  features: string[]; pages: number; left: boolean; stock: number;
};
export const initial: Project = {
  name: 'Oak & Brass', hotels: false, count: 1, ink: 'Pine', size: 32, radius: 12, gap: 16, speed: 450, ease: true,
  features: [], pages: 1, left: false, stock: 6,
};

export const phoneButton = { width: 220, scale: 0.75 };
export function plan(p: Project, labelWidth = 0) {
  const quantity = p.count * (p.hotels ? 12 : 1);
  const action = p.hotels ? 'Request a quote' : p.features.includes('Online payments') ? 'Pay now' : 'Enquire';
  const issue = p.ink === 'Mist' ? 'White letters disappear on mist. Choose a darker ink.' :
    labelWidth + 2 * p.gap > phoneButton.width ? 'The label is too wide for the phone. Reduce the type or spacing.' : '';
  const review = quantity > p.stock;
  return { quantity, action, issue, review, total: quantity * 90, name: p.name.trim() || initial.name,
    audience: p.hotels ? 'Hotels' : 'Homes', result: review ? 'Check stock with the shop' : p.hotels ? 'Prepare a quote' : 'Reserve the lamps' };
}

export function scopeText(p: Project) {
  return [p.pages + (p.pages === 1 ? ' page' : ' pages'), ...p.features].join(', ');
}
export function summary(p: Project, q: ReturnType<typeof plan>) {
  return [q.name + ' · ' + q.audience, scopeText(p), p.ink + ' ink, ' + p.size + ' px type, ' + p.gap + ' px spacing, ' + p.radius + ' px corners',
    p.speed + (p.ease ? ' ms eased' : ' ms linear') + ' motion, controls on the ' + (p.left ? 'left' : 'right'), q.quantity + (q.quantity === 1 ? ' lamp, ' : ' lamps, ') + p.stock + ' available. ' + q.result + '.', q.issue].filter(Boolean).join('\n');
}

export function readProject(text: string): Project | undefined {
  try {
    const p = JSON.parse(text);
    const range = (v: number, a: number, b: number) => Number.isInteger(v) && v >= a && v <= b;
    if (!p || typeof p.name !== 'string' || p.name.length > 32 || !Object.hasOwn(inks, p.ink) || typeof p.ink !== 'string' ||
        [p.hotels,p.left,p.ease].some(v => typeof v !== 'boolean') || !Array.isArray(p.features) ||
        p.features.length > scope.length || !p.features.every((v: string) => scope.includes(v)) ||
        !range(p.count,1,6) || !range(p.stock,0,36) || !range(p.pages,1,12) || !range(p.size,18,44) ||
        !range(p.radius,0,34) || !range(p.gap,6,34) || !range(p.speed,150,1200)) return;
    return Object.fromEntries(Object.keys(initial).map(key => [key,p[key]])) as Project;
  } catch { return; }
}
