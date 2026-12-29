import { test } from 'node:test';
import assert from 'node:assert/strict';
import { camera, confine, layout, elevations } from './desk.ts';

test('the cursor tracks the same place on a turned, foreshortened desk', () => {
  for (const [width, height] of [[1400,600],[390,520]]) for (const above of [false,true]) for (const angle of [-30,0,29]) {
    const v = camera(width,height,angle,above);
    const a = angle * Math.PI / 180, t = v.tilt * Math.PI / 180;
    for (let i = 0; i < 12; i++) {
      const p = layout(i,v.columns);
      const x = (p.x-.5)*v.width, y = (p.y-.5)*v.height;
      const depth = x*Math.sin(a)+y*Math.cos(a);
      const scale = v.distance / (v.distance-depth*Math.sin(t));
      const u = (x*Math.cos(a)-y*Math.sin(a))*scale, z = depth*Math.cos(t)*scale;
      assert(Math.abs(u)<width/2 && Math.abs(z)<height/2);
      const back = v.project(u,z);
      assert(Math.abs(back.x+.5-p.x)<1e-8 && Math.abs(back.y+.5-p.y)<1e-8);
    }
  }
});
test('a turned piece stays on the surface even if released outside', () => {
  const v = camera(390,540,0,true);
  const p = confine({x:-5,y:2,angle:90},100,50,v);
  assert(Math.abs(p.x*v.width-25)<1e-8);
  assert(Math.abs((1-p.y)*v.height-50)<1e-8);
});

test('a moved sheet rests on the box and returns to the desk when clear', () => {
  const view = camera(1280,720,0,true);
  const box = { pose: {x:.5,y:.5,angle:0}, size: {width:100,height:100,depth:40} };
  const sheet = { pose: {x:.5,y:.5,angle:45}, size: {width:100,height:80,depth:1} };
  assert.deepEqual(elevations([box,sheet],[1],view),[0,40.5]);
  assert.deepEqual(elevations([box,sheet],[0],view),[1.5,0]);
  sheet.pose.x = .2;
  assert.deepEqual(elevations([box,sheet],[1],view),[0,0]);
});
