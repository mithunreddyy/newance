import { impose } from '../../services/[slug]/logic';

export function GET(request:Request) {
  const query = new URL(request.url).searchParams;
  const run = impose(Number(query.get('width')),Number(query.get('height')),Number(query.get('copies')));
  if (!run) return Response.json({error:'Check sheet size and quantity.'},{status:400});
  if (query.get('file')!=='1') return Response.json(run);

  const {sheets,capacity,spare,w,h,columns}=run;
  const pages=Array.from({length:sheets},(_,page)=>{
    const copies=capacity-(page===sheets-1?spare:0);
    const pieces=Array.from({length:copies},(_,i)=>{
      const x=i%columns*w, y=Math.floor(i/columns)*h;
      return `<rect x="${x+.2}" y="${y+.2}" width="${w-.4}" height="${h-.4}" fill="#24367b"/>
        <circle cx="${x+w/2}" cy="${y+h/2}" r="${Math.min(w,h)*.3}" fill="#f8cc85"/>`;
    });
    return `<svg viewBox="0 0 42 60">${pieces.join('')}</svg>`;
  });
  return new Response(`<!doctype html><title>Cutline</title>
    <style>@page{size:42cm 60cm;margin:0}body{margin:0}svg{display:block;width:42cm;height:60cm;break-after:page}svg:last-child{break-after:auto}@media screen{svg{width:min(100%,700px);height:auto;margin:1rem auto;border:1px solid}}</style>
    ${pages.join('')}`,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Disposition':'attachment; filename="Cutline.html"'}});
}
