export type Shared = { service: string; answers: Record<string, string> };

/** The brief, folded into the end of a link. Browsers never send that part to a server. */
export function fold(brief: Shared) {
  const bytes = new TextEncoder().encode(JSON.stringify([brief.service, brief.answers]));
  return btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Opens a folded brief. Anything that isn't one gives null. */
export function unfold(text: string): Shared | null {
  try {
    const bytes = Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    const [service, answers] = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    if (typeof service !== 'string' || !answers || typeof answers !== 'object') return null;
    const said = Object.entries(answers).filter((e): e is [string, string] => typeof e[1] === 'string');
    return said.length ? { service, answers: Object.fromEntries(said) } : null;
  } catch { return null; }
}
