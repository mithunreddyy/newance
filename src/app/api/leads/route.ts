import { authorized, withDesk } from './store';
import { sameOrigin } from '../origin';

export async function POST(request: Request) {
  if (!sameOrigin(request) || !authorized(request.headers.get('authorization'))) return new Response(null,{status:404});
  if (Number(request.headers.get('content-length') || Infinity) > 512) return new Response(null,{status:413});
  const body = await request.json().catch(() => null);
  if (!body || !['list','update','delete'].includes(body.action)) return new Response(null,{status:400});
  if (body.action !== 'list' && (typeof body.ref !== 'string' || !/^[a-f0-9]{10}$/.test(body.ref))) return new Response(null,{status:400});
  if (body.action === 'update' && (!['New','Replied','Proposal','Closed'].includes(body.stage) ||
    typeof body.followup !== 'string' || !/^(\d{4}-\d{2}-\d{2})?$/.test(body.followup))) return new Response(null,{status:400});
  const rows = withDesk(db => {
    if (body.action === 'delete') db.prepare('DELETE FROM leads WHERE ref=?').run(body.ref);
    if (body.action === 'update') db.prepare('UPDATE leads SET stage=?,followup=? WHERE ref=?').run(body.stage,body.followup,body.ref);
    return db.prepare('SELECT * FROM leads ORDER BY created DESC').all();
  });
  return Response.json(rows,{headers:{'Cache-Control':'no-store'}});
}
