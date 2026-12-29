import {Mesh,type Point} from './mesh';

const cream='#fff2d6', pine='#234638',brass='#dba650';
function studio(ground:string,pitch:number,center:number,width=6.3) {
  const m=new Mesh();
  Object.assign(m,{ground,pitch,center,width});
  m.box([0,-.08,0],50,.15,50,ground);
  return m;
}

export function kiln(index:number,color:string,name:string) {
  const m=studio('#ebdcc0',.44,2.5,5.75);
  m.disk([0,0,0],3.6,.8,'#cfb793',56);
  m.disk([0,.8,0],3.44,.12,cream,56);
  const profiles=[
    [[0,0],[1.58,0],[1.86,.65],[1.94,1.7],[1.82,2.55],[1.22,3.18],[.98,3.4],[.98,4.65],[1.08,4.76]],
    [[0,0],[1.14,0],[1.14,.24],[1.92,.58],[2.63,1.22],[2.96,1.91],[3.02,2.34]],
    [[0,0],[1.12,0],[1.68,.58],[1.86,1.48],[1.73,2.21],[1.19,2.87],[.67,3.45],[.66,4.03],[1.12,5.04]]
  ];
  const outer=profiles[index];
  const inner=outer.slice(1).reverse().map(([r,y])=>[r-.15,Math.max(y,.23)]);
  m.lathe([0,.92,0],[...outer,...inner,[0,.23]],color,56);
  if(!index)for(let i=0;i<18;i++){
    const handle=(k:number):Point=>[1.1+1.61*Math.sin(k*Math.PI/18),3.63+1.35*Math.cos(k*Math.PI/18),0];
    m.rod(handle(i),handle(i+1),.17,color,12);
  }
  const [r,y]=outer.at(-1)!;
  // Finish the rim as an open ring.
  m.lathe([0,.92+y+.02,0],[[r,0],[r-.15,0]],cream,56);
  m.box([0,.52,3.68],4.5,1,.18,pine);
  m.text([0,.52,3.79],Math.min(4,name.length*.45),.69,name,cream);
  return m;
}

export function fan(angle:number) {
  const m=studio('#513348',.57,2.16,6.1);
  const point=(k:number,r:number):Point=>{
    const a=(k-12.5)*angle*Math.PI/4500;
    return [Math.sin(a)*r,.71+Math.cos(a)*r,(k%2?.32:-.32)*r/4.75+k*.004];
  };
  for(let i=0;i<25;i++){
    const panel=(a:number,b:number,c:string)=>m.face(point(i,a),point(i+1,a),point(i+1,b),c,point(i,b));
    panel(.1,3.86,i%2?'#efc68d':'#ffe3ae');panel(3.86,4.8,i%2?'#ba462a':'#ed7440');
    m.rod(point(i,0),point(i,4.79),.026,'#915532',5);
  }
  m.box([0,.21,0],3.9,.42,1.82,'#321e29');
  m.rod([0,.7,-.28],[0,.7,.38],.24,brass,24);
  return m;
}

