type Check = 'ready' | 'timeout' | 'expired';

export function inspectRun(checks: Check[]) {
  const stop = checks.findIndex(check => check !== 'timeout');
  const attempts = stop === -1 ? checks : checks.slice(0, stop + 1);
  return { attempts, ready: attempts.at(-1) === 'ready' };
}
