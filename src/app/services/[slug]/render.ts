import {rgb,type Mesh} from './mesh';

const vertex=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in vec2 tex;
out vec3 N,C,L,V;
out vec2 uv;
uniform vec4 eye;
uniform float center;
uniform bool shadow;
vec3 view(vec3 p,vec3 dir){
  vec3 right=normalize(cross(vec3(0,1,0),dir));
  return vec3(dot(right,p),dot(cross(dir,right),p),-dot(dir,p));
}
void main(){
  vec3 p=pos-vec3(0,center,0);
  L=view(p,normalize(vec3(-.52,1.,.45)))/10.;
  gl_Position=vec4(shadow?L:view(p,eye.xyz)*vec3(1.,1.12,.18)/eye.w,1.);
  N=normal;C=color;uv=tex;V=eye.xyz;
}`;
const fragment=`#version 300 es
precision highp float;
uniform bool shadow;
uniform sampler2D letters;
uniform highp sampler2DShadow depth;
in vec3 N,C,L,V;
in vec2 uv;
out vec4 outputColor;
void main(){
  if(uv.y>=0. && texture(letters,uv).a<.45)discard;
  if(shadow)return;
  vec3 n=dot(N,V)<0.?-N:N;
  vec3 t=L*.5+.5;
  float light=0.;
  if(max(abs(L.x),abs(L.y))<.98){
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)
      light+=texture(depth,vec3(t.xy+vec2(i,j)*.00135,t.z-.0025))/9.;
  }else light=1.;
  float key=max(0.,dot(n,normalize(vec3(-.52,1.,.45))));
  vec3 col=C*(.70+.09*n.y+.35*key*(.12+.88*light));
  outputColor=vec4(uv.y>=0.?C:col,1.);
}`;

// One static light pass per model. Orbiting only redraws the camera pass.
export function renderer(canvas:HTMLCanvasElement) {
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:false});
  if(!gl)return;
  const program=gl.createProgram()!;
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const) {
    const shader=gl.createShader(type)!;
    gl.shaderSource(shader,source);gl.compileShader(shader);
    gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return}
  gl.useProgram(program);
  const loc=(name:string)=>gl.getUniformLocation(program,name);
  const eye=loc('eye'),center=loc('center'),shadow=loc('shadow');
  gl.enable(gl.DEPTH_TEST);
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  [3,3,3,2].forEach((size,i)=>{
    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,gl.FLOAT,false,44,i*12);
  });
  const atlas=document.createElement('canvas');
  atlas.width=512;atlas.height=1024;
  const ctx=atlas.getContext('2d')!;
  const labels=gl.createTexture(),map=gl.createTexture(),pass=gl.createFramebuffer();
  const target=gl.TEXTURE_2D;
  gl.activeTexture(gl.TEXTURE1);
  gl.uniform1i(loc('depth'),1);
  gl.bindTexture(target,map);
  gl.texStorage2D(target,1,gl.DEPTH_COMPONENT24,768,768);
  gl.texParameteri(target,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.bindFramebuffer(gl.FRAMEBUFFER,pass);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,target,map,0);
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(target,labels);
  gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  let count=0, last='';
  return {
    upload(m:Mesh) {
      const key=JSON.stringify(m.labels);
      if(last!==key) {
        last=key;
        ctx.clearRect(0,0,512,1024);
        ctx.font='bold 52px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
        m.labels.forEach((line,i)=>{
          ctx.save();ctx.translate(256,32+64*i);ctx.scale(486/Math.max(1,ctx.measureText(line).width),1);
          ctx.fillText(line,0,0);ctx.restore();
        });
        gl.texImage2D(target,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
      }
      const [r,g,b]=rgb(m.ground);
      gl.clearColor(r,g,b,1);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.vertices),gl.DYNAMIC_DRAW);
      count=m.vertices.length/11;
      gl.uniform1f(center,m.center);
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(target,null);
      gl.bindFramebuffer(gl.FRAMEBUFFER,pass);
      gl.viewport(0,0,768,768);gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform1i(shadow,1);gl.drawArrays(gl.TRIANGLES,0,count);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.bindTexture(target,map);gl.activeTexture(gl.TEXTURE0);
    },
    draw(m:Mesh,angle:number) {
      const c=Math.cos(m.pitch);
      gl.uniform4f(eye,c*Math.sin(angle),Math.sin(m.pitch),c*Math.cos(angle),m.width);
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform1i(shadow,0);gl.drawArrays(gl.TRIANGLES,0,count);
    },
    dispose() {
      gl.deleteBuffer(buffer);gl.deleteTexture(labels);gl.deleteTexture(map);
      gl.deleteFramebuffer(pass);gl.deleteProgram(program);
    }
  };
}
