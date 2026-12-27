// Rules for Pull. A line of shapes shares one length: when one takes more, the others give it up.
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
/** Sizes that always add up to `room`. Each part is e to the power of its own number, so none can reach zero. */
export const share=(s,room)=>{const m=Math.max(...s),e=s.map(v=>Math.exp(v-m)),t=e.reduce((a,b)=>a+b,0);return e.map(v=>v/t*room)};
/** One axis of an outline at weight `w` (0 to 3) and width `d` (0 to 1). */
const axis=(g,d,w,o)=>{const i=Math.min(2,Math.floor(w)),t=w-i;return g[0][0].map((_,l)=>{const a=g[0][i][l],b=g[0][i+1][l],c=g[1][i][l],e=g[1][i+1][l],r=[];for(let k=o;k<a.length;k+=2)r.push(mix(mix(a[k],b[k],t),mix(c[k],e[k],t),d));return r})};
const ends=ls=>{let a=1e9,b=-1e9;for(const l of ls)for(const v of l){if(v<a)a=v;if(v>b)b=v}return[a,b]};
// Thinner than 0 is possible, but the parts of a letter come apart there.
const solve=(f,want)=>{let a=0,b=3;if(f(0)>=want)return 0;if(f(3)<=want)return 3;for(let i=0;i<14;i++){const m=(a+b)/2;f(m)<want?a=m:b=m}return(a+b)/2};
/** Thickness of an upright and of a bar, read from H, in font units. */
export const upright=(H,d,w)=>{const[a,b]=ends([axis(H,d,w,0)[0]]);return b-a};
export const barOf=(H,d,w)=>{const y=axis(H,d,w,1),t=y.map(l=>ends([l])).map(([a,b])=>b-a);return Math.min(...t)};
/** A letter drawn to fill w by h exactly, with strokes near `stroke` whatever its proportions. */
export const letter=(font,ch,w,h,stroke)=>{const g=font[ch],H=font.H,flat=ends(axis(g,0,1,0)),wide=ends(axis(g,1,1,0)),asp=w/h*660,d=clamp((asp-(flat[1]-flat[0]))/(wide[1]-wide[0]-flat[1]+flat[0]),0,1);
 const sx=k=>{const[a,b]=ends(axis(g,d,k,0));return w/(b-a)},sy=k=>{const[a,b]=ends(axis(g,d,k,1));return h/(b-a)};
 const across=Math.min(stroke,w*(ch==='M'?.17:ch==='N'?.21:.31)),down=Math.min(stroke*.9,h*.2);
 const wx=solve(k=>upright(H,d,k)*sx(k),across),wy=solve(k=>barOf(H,d,k)*sy(k),down);
 const X=axis(g,d,wx,0),Y=axis(g,d,wy,1),[x0]=ends(X),[y0,y1]=ends(Y),kx=sx(wx),ky=sy(wy);
 return{loops:X.map((l,i)=>l.flatMap((x,k)=>[(x-x0)*kx,(y1-Y[i][k])*ky])),wx,wy,across:upright(H,d,wx)*kx,down:barOf(H,d,wy)*ky}};

/** A row of parts between two fixed walls. `e` are the edges, `v` their speeds, `rest` the sizes the parts want to be. */
export const chain=(s,room)=>{const rest=share(s,room);let t=0;return{e:[0,...rest.map(r=>t+=r)],v:Array(s.length+1).fill(0),rest,room}};
export const parts=c=>c.rest.map((_,i)=>c.e[i+1]-c.e[i]);
export const least=c=>c.room/c.rest.length*.2;
/** Moves the edges on by `dt`. Each part pulls back when stretched and pushes back when squeezed, harder the further it goes. */
export const step=(c,dt,pins={},k=300,rub=11)=>{const n=c.rest.length,K=k*c.room/n,min=least(c)*.6,pull=c.rest.map((r,i)=>Math.log(Math.max(min*.5,c.e[i+1]-c.e[i])/r)*K);
 for(let i=1;i<n;i++){if(i in pins){c.v[i]=(pins[i]-c.e[i])/dt;c.e[i]=pins[i]}else{c.v[i]+=(pull[i]-pull[i-1]-rub*c.v[i])*dt;c.e[i]+=c.v[i]*dt}}
 for(let i=1;i<n;i++)if(!(i in pins)&&c.e[i]<c.e[i-1]+min){c.e[i]=c.e[i-1]+min;c.v[i]=Math.max(0,c.v[i])}
 for(let i=n-1;i>0;i--)if(!(i in pins)&&c.e[i]>c.e[i+1]-min){c.e[i]=c.e[i+1]-min;c.v[i]=Math.min(0,c.v[i])}};
/** The two edges of part `i` that can move (a wall can't), nearest to `at` first, each with the edge across from it. */
export const grips=(c,i,at)=>{const n=c.rest.length,r=[];if(i<n-1)r.push({i,edge:i+1,far:i});if(i>0)r.push({i,edge:i,far:i+1});return r.sort((a,b)=>Math.abs(c.e[a.edge]-at)-Math.abs(c.e[b.edge]-at))};
/** How far an edge may go: the part keeps some size, takes no more than `most`, and the others keep theirs. Where it is now always counts. */
export const reach=(c,g,most)=>{const m=least(c),n=c.rest.length,f=c.e[g.far],y=c.e[g.edge],[a,b]=g.edge>g.far?[f+m,Math.min(f+most*c.room,c.room-m*(n-g.edge))]:[Math.max(f-most*c.room,m*g.edge),f-m];return[Math.min(a,y),Math.max(b,y)]};
const travel=(c,g,dir,most)=>{const[a,b]=reach(c,g,most),y=c.e[g.edge];return dir>0?b-y:y-a};
/** The edge a pull takes hold of: the nearest one, unless it is stuck that way and the other isn't. */
export const grip=(c,i,at,dir,most)=>{const[a,b]=grips(c,i,at);if(!b)return a;const t=travel(c,a,dir,most);return t<least(c)*.5&&travel(c,b,dir,most)>t?b:a};
/** The edge with the most room to make part `i` bigger. */
export const roomy=(c,i,most)=>grips(c,i,0).sort((a,b)=>travel(c,b,b.edge>b.far?1:-1,most)-travel(c,a,a.edge>a.far?1:-1,most))[0];
/** Moves `d` from `y`. Follows the hand exactly, then gives less and less near the end of its reach. */
export const soft=(y,d,[lo,hi])=>{const far=d>0?hi-y:y-lo,z=Math.min((hi-lo)*.12,far),q=Math.abs(d);if(far<.01)return y;return y+Math.sign(d)*(q<=far-z?q:far-z*Math.exp(-(q-far+z)/z))};
/** Lets go: the held part keeps the size it was given, and the others settle into what is left. */
export const keep=(c,g)=>{const a=Math.min(g.edge,g.far),fit=(from,to,room)=>{const t=c.rest.slice(from,to).reduce((p,q)=>p+q,0);for(let i=from;i<to;i++)c.rest[i]*=room/t};fit(0,a,c.e[a]);c.rest[a]=c.e[a+1]-c.e[a];fit(a+1,c.rest.length,c.room-c.e[a+1])};
export const calm=c=>{const w=parts(c);return c.v.every(v=>Math.abs(v)<3)&&w.every((x,i)=>Math.abs(x-c.rest[i])<.4)};
export const rest=c=>{let t=0;c.e=[0,...c.rest.map(r=>t+=r)];c.v.fill(0)};
export const refit=(c,room)=>{const k=room/c.room;c.e=c.e.map(v=>v*k);c.rest=c.rest.map(v=>v*k);c.room=room};
/** Where the words break, by the shape of the sheet. */
export const lines=(w,h)=>w/h>1.9?['PULL ONE','THEY ALL MOVE']:w/h>.95?['PULL ONE','THEY ALL','MOVE']:['PULL','ONE','THEY','ALL','MOVE'];
