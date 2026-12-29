import { findBerths } from './logic';

export function GET(request: Request) {
  const size = new URL(request.url).searchParams.get('size');
  if (!size || !/^[1-5]$/.test(size)) return Response.json({error:'Choose one to five travelers.'},{status:400});
  return Response.json(findBerths(Number(size)));
}
