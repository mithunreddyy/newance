// Coordinates in studio units. Y is up, positive Z faces the visitor.
export type Point = [number,number,number];
export const tau=Math.PI*2;
export function plus(a:Point,b:Point):Point {return [a[0]+b[0],a[1]+b[1],a[2]+b[2]]}
function minus(a:Point,b:Point):Point {return [a[0]-b[0],a[1]-b[1],a[2]-b[2]]}
function cross([x,y,z]:Point,[a,b,c]:Point):Point {return [y*c-z*b,z*a-x*c,x*b-y*a]}
function unit(a:Point):Point {
  const n=Math.hypot(...a)||1;
  return [a[0]/n,a[1]/n,a[2]/n];
}
function times(a:Point,n:number):Point {return [a[0]*n,a[1]*n,a[2]*n]}
export function rgb(color:string) {
  return [1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255);
}

export class Mesh {
  vertices:number[]=[];
  labels:string[]=[];
  pitch=.55;
  ground='#e4d8c3';
  center=1.5;
  width=6.3;
  face(a:Point,b:Point,c:Point,color:string,d?:Point,label=-1) {
    const n=unit(cross(minus(b,a),minus(c,a)));
    const fill=rgb(color);
    const point=(p:Point,u:number,v:number)=>this.vertices.push(...p,...n,...fill,u,label<0?-1:(label+v)/16);
    point(a,0,1);point(b,1,1);point(c,1,0);
    if(d){point(a,0,1);point(c,1,0);point(d,0,0)}
  }
  text(p:Point,w:number,h:number,line:string,color:string,flat=false) {
    if(!line || this.labels.length>=16) return;
    const corner=(x:number,y:number)=>plus(p,flat?[x*w/2,0,-y*h/2]:[x*w/2,y*h/2,0]);
    this.face(corner(-1,-1),corner(1,-1),corner(1,1),color,corner(-1,1),this.labels.push(line)-1);
  }
  box(p:Point,w:number,h:number,d:number,color:string,yaw=0) {
    const s=Math.sin(yaw),c=Math.cos(yaw);
    const ring=(y:number)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>plus(p,[(x*w*c+z*d*s)/2,y,(-x*w*s+z*d*c)/2]));
    const lo=ring(-h/2),hi=ring(h/2);
    this.face(lo[0],lo[1],lo[2],color,lo[3]);
    this.face(hi[3],hi[2],hi[1],color,hi[0]);
    lo.forEach((v,i)=>{const j=(i+1)%4;this.face(v,hi[i],hi[j],color,lo[j])});
  }
  // Revolve a cross section around the vertical axis, including the inner wall.
  lathe(p:Point,profile:number[][],color:string,segments=32) {
    const ring=(i:number)=>profile.map(([r,y])=>plus(p,[r*Math.cos(tau*i/segments),y,r*Math.sin(tau*i/segments)]));
    let a=ring(0);
    for(let i=1;i<=segments;i++){
      const b=ring(i);
      for(let k=1;k<a.length;k++){
        if(profile[k-1][0]===0) this.face(a[k-1],a[k],b[k],color);
        else if(profile[k][0]===0) this.face(a[k-1],a[k],b[k-1],color);
        else this.face(a[k-1],a[k],b[k],color,b[k-1]);
      }
      a=b;
    }
  }
  disk(p:Point,r:number,h:number,color:string,n=32) {
    this.lathe(p,[[0,0],[r,0],[r,h],[0,h]],color,n);
  }
  ball(p:Point,r:number,color:string,ratio=1,n=14) {
    this.lathe(p,Array.from({length:9},(_,i)=>[i===0||i===8?0:r*Math.sin(i*Math.PI/8),-ratio*r*Math.cos(i*Math.PI/8)]),color,n);
  }
  rod(a:Point,b:Point,r:number,color:string,n=8) {
    const axis=unit(minus(b,a));
    const u=unit(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])), v=cross(axis,u);
    const rim=(i:number)=>plus(times(u,r*Math.cos(tau*i/n)),times(v,r*Math.sin(tau*i/n)));
    for(let i=0;i<n;i++) {
      const l=rim(i),h=rim(i+1);
      this.face(plus(a,l),plus(a,h),plus(b,h),color,plus(b,l));
      this.face(a,plus(a,h),plus(a,l),color);
      this.face(b,plus(b,l),plus(b,h),color);
    }
  }
}
