// Next can use the internal server name in request.url behind a proxy.
export function sameOrigin(request: Request) {
  const host = request.headers.get('host');
  const origin = request.headers.get('origin');
  if (!host || !origin) return false;
  if (origin === 'https://' + host) return true;
  return /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) && origin === 'http://' + host;
}
