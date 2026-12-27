#version 300 es
precision highp float; precision highp int;
uniform ivec2 size; uniform int seed; uniform int day; uniform int spp; out vec4 o;
uint S; float rnd(){S=S*747796405u+2891336453u;uint w=((S>>((S>>28u)+4u))^S)*277803737u;return float((w>>22u)^w)/4294967296.;}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=0.,k=.5;for(int i=0;i<5;i++){a+=k*ns(p);p=p*2.03+7.1;k*=.5;}return a;}
float n3(vec3 p){return (ns(p.xy)+ns(p.yz+9.)+ns(p.zx+17.))/3.;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float seg(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r1,r2,h);}
const float WALL=-1.05,Y0=1.32,Y1=1.604,R0=.22,R1=.13;
float shell(vec3 p){vec2 q=vec2(length(p.xz),p.y),a=vec2(R0,Y0),d=vec2(R1-R0,Y1-Y0);float h=clamp(dot(q-a,d)/dot(d,d),0.,1.);return length(q-a-d*h)-.0022;}
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
// 1 wall 2 floor 3 shade 4 brass 5 velvet 6 pillow 7 legs 8 rug 9 cord 10 plate 11 skirting 12 piping 13 bulb
vec2 U(vec2 a,float d,float m){return d<a.x?vec2(d,m):a;}
vec3 cl(vec3 p){vec3 q=p-vec3(-.525,0,-.36);q.xz=rot(q.xz,.36);return q;}
vec2 chair(vec3 p){vec3 q=cl(p);float bound=box(q-vec3(0,.5,0),vec3(.47,.52,.5),.0);if(bound>.12)return vec2(bound,5);
 float base=box(q-vec3(0,.255,0),vec3(.33,.085,.35),.035);
 vec3 a=vec3(abs(q.x)-.325,q.y-.375,q.z-.0);a.y-=-.04*smoothstep(-.3,.4,q.z);float arm=box(a,vec3(.075,.205,.37),.07);
 vec3 b=q-vec3(0,.62,-.27);b.yz=rot(b.yz,.2);b.z+=.10*b.x*b.x/.09*.25;float back=box(b,vec3(.285-.05*smoothstep(-.1,.35,b.y),.36,.085),.08);
 float body=smin(smin(base,arm,.03),back,.035);
 vec3 c=q-vec3(0,.405,.055);c.y-=.022*(1.-c.x*c.x/.06)*(1.-c.z*c.z/.1);float cush=box(c,vec3(.243,.075,.315),.05);
 vec3 e=q-vec3(0,.68,-.165);e.yz=rot(e.yz,.2);e.z-=.03*(1.-e.x*e.x/.06)*(1.-e.y*e.y/.07);float pad=box(e,vec3(.225,.235,.05),.048);
 vec2 r=vec2(min(body,min(cush,pad)),5);
 vec3 l=vec3(abs(q.x)-.27,q.y,abs(q.z)-.27);r=U(r,seg(l,vec3(0,.18,0),vec3(.03,.008,.03),.02,.011),7.);
 vec3 w=q-vec3(-.075,.60,-.035);w.xy=rot(w.xy,.22);w.yz=rot(w.yz,.38);vec2 k=min(abs(w.xy)/.168,1.);float t=max(0.,1.-k.x*k.x)*max(0.,1.-k.y*k.y),in_=.014*((1.-k.y*k.y)*k.x*k.x+(1.-k.x*k.x)*k.y*k.y);
 r=U(r,box(w,vec3(.168-in_,.168-in_,.008+.066*pow(t,.45)),.008)*.6,6.);return r;}
float cord(vec3 p){if(p.y>.45||p.x>.1)return max(p.y-.4,p.x-.05);
 vec3 P[9]=vec3[9](vec3(-.12,.021,.05),vec3(-.24,.0185,.2),vec3(-.45,.0185,.31),vec3(-.72,.0185,.34),vec3(-1.0,.006,.26),vec3(-1.24,.006,.02),vec3(-1.36,.006,-.35),vec3(-1.44,.006,-.75),vec3(-1.5,.006,-1.0));
 float d=1e3;vec3 a=P[0];for(int i=0;i<8;i++){vec3 c=i<7?mix(P[i+1],P[i+1],.5):P[8],A=i==0?P[0]:.5*(P[i]+P[i+1]),B=P[i+1],C=i==7?P[8]:.5*(P[i+1]+P[min(i+2,8)]);vec3 l=A;for(int j=1;j<=5;j++){float t=float(j)/5.;vec3 n=mix(mix(A,B,t),mix(B,C,t),t);d=min(d,seg(p,l,n,.0045,.0045));l=n;}}
 vec3 l=P[8];for(int j=1;j<=5;j++){float t=float(j)/5.;vec3 n=mix(mix(P[8],vec3(-1.5,.006,-1.04),t),mix(vec3(-1.5,.006,-1.04),vec3(-1.5,.28,-1.02),t),t);d=min(d,seg(p,l,n,.0045,.0045));l=n;}return d;}
vec2 map(vec3 p){vec2 r=vec2(p.z-WALL,1);r=U(r,p.y,2.);r=U(r,box(p-vec3(0,.05,WALL),vec3(9,.065,.018),.004),11.);
 r=U(r,shell(p),3.);
 float L=length(p.xz);r=U(r,max(L-.0085,abs(p.y-.76)-.74),4.);vec2 q=vec2(L-.142,abs(p.y-.026)-.004);r=U(r,length(max(q,0.))+min(max(q.x,q.y),0.)-.007,4.);
 r=U(r,seg(p,vec3(0,.034,0),vec3(0,.064,0),.022,.009),4.);r=U(r,length(p-vec3(0,Y1+.012,0))-.011,4.);
 r=U(r,seg(p,vec3(-R1,Y1-.004,0),vec3(R1,Y1-.004,0),.0025,.0025),4.);
 if(day==0){r=U(r,box(p-vec3(-1.5,.3,WALL),vec3(.043,.043,.008),.006),10.);r=U(r,box(p-vec3(-1.5,.3,WALL+.02),vec3(.016,.02,.022),.007),10.);
 r=U(r,cord(p),9.);}
 if(day==0){vec2 c=chair(p);if(c.x<r.x)r=c;vec2 g=vec2(length(p.xz-vec2(-.3,-.22))-.80,abs(p.y)-.009);float ru=length(max(g,0.))+min(max(g.x,g.y),0.)-.004;if(ru<.03)ru+=.0006*sin(length(p.xz-vec2(-.3,-.22))*260.);r=U(r,ru*.9,8.);}
 return r;}
vec3 nrm(vec3 p){vec2 e=vec2(1,-1)*.0007;return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
bool march(vec3 ro,vec3 rd,float far,out float t,out float m){t=.0015;for(int i=0;i<170;i++){vec2 h=map(ro+rd*t);if(h.x<.00035*(1.+t*.3)){m=h.y;return true;}t+=h.x*.93;if(t>far)return false;}m=map(ro+rd*t).y;return map(ro+rd*t).x<.01;}
bool clear(vec3 a,vec3 b){vec3 d=b-a;float l=length(d);d/=l;float t=.003;for(int i=0;i<120;i++){float h=map(a+d*t).x;if(h<.0004)return false;t+=max(h*.95,.0006);if(t>l-.005)return true;}return true;}
vec3 cosd(vec3 n){float a=6.2831853*rnd(),z=1.-2.*rnd(),r=sqrt(max(0.,1.-z*z));return normalize(n*1.0001+vec3(r*cos(a),r*sin(a),z));}
const vec3 WARM=vec3(1.,.70,.42);
vec3 shadeL(vec3 p,bool inner){float y=(p.y-Y0)/(Y1-Y0),a=atan(p.z,p.x);float g=exp(-pow((y-.36)/.42,2.));float lin=.9+.12*ns(vec2(a*70.,p.y*30.))+.06*ns(vec2(a*20.,p.y*420.))-.08;float rim=smoothstep(.0,.045,y)*smoothstep(1.,.955,y);
 vec3 c=mix(vec3(1.,.60,.30),vec3(1.,.78,.50),g);return c*(inner?6.2:(2.15*(.34+.66*g)*lin*mix(.42,1.,rim)));}
const float BI=9.5;const vec3 BP=vec3(0,1.425,0);
vec3 light(vec3 p,vec3 n){if(day==1)return vec3(0);vec3 L=vec3(0);
 {vec3 b=BP+normalize(vec3(rnd(),rnd(),rnd())*2.-1.+1e-4)*.034;vec3 d=b-p;float r2=dot(d,d);d/=sqrt(r2);float c=dot(n,d);if(c>0.&&clear(p+n*.001,b))L+=WARM*1.7*BI*c/(r2*12.566);}
 {float s=rnd(),y=1.-sqrt(1.-s*(1.-pow(R1/R0,2.)));y=y/(1.-R1/R0);float R=mix(R0,R1,y),a=6.2831853*rnd(),sl=length(vec2(R0-R1,Y1-Y0)),A=3.14159*(R0+R1)*sl;vec3 q=vec3(R*cos(a),mix(Y0,Y1,y),R*sin(a)),m=normalize(vec3(cos(a),(R0-R1)/(Y1-Y0),sin(a)));vec3 d=q-p;float r2=dot(d,d);d/=sqrt(r2);float c=dot(n,d),k=-dot(m,d);if(c>0.){bool inr=k<0.;vec3 e=q+m*(inr?-.003:.003);if(clear(p+n*.001,e))L+=shadeL(q,inr)*c*abs(k)*A/(max(r2,.004)*3.14159);}}
 return L;}
vec3 env(vec3 d){if(day==1)return vec3(1.,.99,.96)*(.38+2.6*pow(max(0.,dot(d,normalize(vec3(-.75,.55,.45)))),5.)+.25*d.y);return vec3(.016,.021,.027)*(1.+.8*d.z);}
vec3 path(vec3 ro,vec3 rd){vec3 L=vec3(0),T=vec3(1);bool spec=true,soft=false;for(int b=0;b<5;b++){float t,m;if(!march(ro,rd,14.,t,m)){L+=T*env(rd);break;}vec3 p=ro+rd*t,n=nrm(p);if(dot(n,rd)>0.)n=-n;
  vec3 al=vec3(.5);float gl=0.,ro_=.3;
  if(m<1.5){float f=fbm(p.xy*3.),g=ns(p.xy*190.);al=day==1?vec3(.63,.66,.635):vec3(.150,.186,.178)*(.93+.14*f);n=normalize(n+vec3((ns(p.xy*46.)-.5)*.035+(g-.5)*.02,(ns(p.yx*46.+5.)-.5)*.035,0));}
  else if(m<2.5){float W=.145,i=floor(p.x/W+.31),u=fract(p.x/W+.31),z=p.z+h2(vec2(i,3.))*3.,j=floor(z/1.9);float k=h2(vec2(i,j));vec2 g=vec2(p.x*34.+k*40.,z*1.7+k*9.);float gr=fbm(g+vec2(fbm(g*.35)*2.6,0)),fi=ns(vec2(p.x*420.,z*7.));al=mix(vec3(.30,.175,.092),vec3(.43,.275,.155),gr)*(.78+.42*k)*(.93+.12*fi);float gap=min(min(u,1.-u)*W,min(fract(z/1.9),1.-fract(z/1.9))*1.9);al*=mix(.28,1.,smoothstep(.0007,.0022,gap));if(day==1)al=vec3(.40,.385,.35)*(.94+.08*gr)*mix(.8,1.,smoothstep(.0007,.0022,gap));gl=.035+.55*pow(1.-max(0.,-dot(rd,n)),5.);ro_=.16+.12*gr;n=normalize(n+vec3((ns(vec2(p.x*60.,p.z*5.))-.5)*.02,0,(ns(p.xz*3.)-.5)*.01));}
  else if(m<3.5){if(day==0){if(spec){bool inr=length(p.xz)<mix(R0,R1,clamp((p.y-Y0)/(Y1-Y0),0.,1.));vec3 sh=shadeL(p,inr);if(b==0)sh*=inr?vec3(.4):vec3(.40,.345,.285)*(.72+.4*smoothstep(-.2,1.,dot(n,-rd)));if(!soft)L+=T*sh;}break;}float a=atan(p.z,p.x);al=vec3(.36,.29,.20)*(.9+.14*ns(vec2(a*70.,p.y*30.))+.06*ns(vec2(a*20.,p.y*420.)));}
  else if(m<4.5){al=day==1?vec3(.30,.31,.30):vec3(.88,.66,.36);gl=rnd()<.4?0.:1.;ro_=day==1?.35:.3;}
  else if(m<5.5){vec3 q=cl(p);float f=n3(q*9.),g=n3(q*420.);float v=1.-max(0.,-dot(rd,n));al=vec3(.052,.098,.082)*(.66+.7*f)*(.74+.52*g);al+=vec3(.035,.065,.052)*pow(v,2.5);n=normalize(n+(vec3(n3(q*24.),n3(q*24.+4.),n3(q*24.+8.))-.5)*.16+(vec3(n3(q*300.),n3(q*300.+4.),n3(q*300.+8.))-.5)*.3);}
  else if(m<6.5){vec3 q=cl(p);float we=.5+.25*sin(q.x*900.)+.25*sin(q.y*900.);al=vec3(.60,.50,.36)*(.84+.2*we);n=normalize(n+(vec3(n3(q*30.),n3(q*30.+4.),n3(q*30.+8.))-.5)*.22);}
  else if(m<7.5){al=vec3(.20,.105,.05);gl=.05;ro_=.25;}
  else if(m<8.5){float g=ns(p.xz*300.);al=vec3(.56,.50,.40)*(.78+.3*g)*(.86+.14*smoothstep(-.9,.3,sin(length(p.xz-vec2(-.3,-.22))*260.)))*(.92+.14*fbm(p.xz*5.));}
  else if(m<9.5)al=day==1?vec3(.55):vec3(.62,.47,.26);
  else if(m<10.5){al=vec3(.72,.70,.65);gl=.04;}
  else if(m<11.5)al=day==1?vec3(.68,.70,.68):vec3(.160,.196,.188);
  if(rnd()<(gl>=1.?1.:gl)){vec3 r=reflect(rd,n);vec3 h=normalize(vec3(rnd(),rnd(),rnd())*2.-1.);r=normalize(r+h*ro_*sqrt(rnd()));if(dot(r,n)<=0.)r=reflect(r,n);if(gl>=1.)T*=al;rd=r;ro=p+n*.0015;spec=true;}
  else{T*=al;L+=T*light(p,n);rd=cosd(n);ro=p+n*.0015;spec=false;soft=true;}
  if(b>2){float q=clamp(max(T.x,max(T.y,T.z))*1.6,.08,1.);if(rnd()>q)break;T/=q;}}
 return min(L,vec3(14.));}
void main(){S=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(seed)*26699u;S^=S<<13;rnd();rnd();vec3 c=vec3(0);
 // One unit is one unit of the page’s picture: 2200 wide from -600, 920 high from -260. The lens is shifted, so upright things stay upright.
 for(int i=0;i<spp;i++){vec2 u=vec2(gl_FragCoord.x+rnd()-.5,float(size.y)-gl_FragCoord.y+rnd()-.5)/vec2(size)*vec2(2200,920)+vec2(-600,-260);vec3 e=vec3(0,1.15,5.),q=vec3((u.x-500.)/337.5,1.15-(u.y-218.)/337.5,0);c+=path(e,normalize(q-e));}
 o=vec4(c,float(spp));}
