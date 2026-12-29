import { servicePose } from './serviceMotion';
import { corner, formOf, paint, type Board } from './forms';
import { lightAt } from './light';

// Thin boards hanging at different depths. From one point in the room they line up into a finished picture,
// and from anywhere else you see the pieces. A change of form swings the camera off that point and back.

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 corner; layout(location=1) in vec3 normal;
layout(location=2) in vec3 at; layout(location=3) in vec3 size; layout(location=4) in vec4 turn;
layout(location=5) in vec3 fill; layout(location=6) in vec4 crop; layout(location=7) in vec4 art; // layer, how far printed, corner radius, edge
uniform mat4 view, light; uniform bool shadow;
out vec3 N, W, C; out vec2 T, P; flat out vec4 A; flat out vec2 S; flat out float front; out vec4 L;
vec3 spin(vec3 v, vec4 q) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  front = normal.z > .5 ? 1. : 0.;
  vec3 p = spin(corner * size * .5, turn) + at;
  if (art.z != 0. && front < .5) p = at; // a rounded board or a cut letter is a single sheet
  N = spin(normal, turn); W = p; C = fill; A = art; S = size.xy * .5; P = corner.xy * S;
  T = crop.xy + (corner.xy * vec2(.5, -.5) + .5) * crop.zw; L = light * vec4(p, 1.);
  gl_Position = (shadow ? light : view) * vec4(p, 1.);
}`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow; precision highp sampler2D; precision mediump sampler2DArray;
in vec3 N, W, C; in vec2 T, P; flat in vec4 A; flat in vec2 S; flat in float front; in vec4 L; out vec4 o;
uniform vec3 sun, ground; uniform sampler2DShadow map; uniform sampler2D depth; uniform sampler2DArray pics; uniform bool shadow, wall; uniform float texel; uniform vec3 tint; uniform vec4 pane; // lean, strength, across, lamp
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); } // even noise: hides sampling in shadows and steps in flat colour
float lit() { // the further a board is from what it shades, the softer its shadow
  vec3 s = L.xyz * .5 + .5; if (any(lessThan(s, vec3(0.))) || any(greaterThan(s, vec3(1.)))) return 1.;
  float a = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.283, near = 0., hits = 0., bias = .0016;
  for (int i = 0; i < 32; i++) { float r = sqrt((float(i) + .5) / 32.) * 74., t = float(i) * 2.4 + a, d = texture(depth, s.xy + vec2(cos(t), sin(t)) * r * texel).r; if (d < s.z - bias) { near += d; hits++; } }
  if (hits < 1.) return 1.;
  float wide = clamp((s.z - near / hits) * 760., 1.5, 74.), sum = 0.;
  for (int i = 0; i < 64; i++) { float r = sqrt((float(i) + .5) / 64.) * wide, t = float(i) * 2.4 + a; sum += texture(map, vec3(s.xy + vec2(cos(t), sin(t)) * r * texel, s.z - bias)); }
  return sum / 64.;
}
// Light from a window with six panes, or at night from one lamp. It lies on the wall and on the boards alike.
vec3 room(vec3 w) {
  vec2 p = vec2(w.x - pane.z + pane.x * (w.y + w.z * .5), w.y - 4. - w.z * .3), q = abs(vec2(mod(p.x + 81., 54.) - 27., mod(p.y + 74., 74.) - 37.));
  float soft = 1.6, glass = smoothstep(25.5 + soft, 25.5 - soft, q.x) * smoothstep(35.5 + soft, 35.5 - soft, q.y) * step(abs(p.x), 81.) * step(abs(p.y), 74.);
  float lamp = 1. - smoothstep(20., 210., length((w.xy - vec2(-30., 40.)) * vec2(.8, 1.)));
  return mix(vec3(1.), tint, .55) * (1. - .05 * pane.y - .2 * pane.w) + tint * (glass * pane.y * .16 + lamp * pane.w * .24);
}
void main() {
  float cover = 1.;
  if (A.z < 0.) { if (front < .5) discard; float m = texture(pics, vec3(T, A.x)).a; cover = clamp((m - .5) * 1.5 + .5, 0., 1.) * A.y; if (cover < .02) discard; } // cut to the shape of its letter
  if (A.z > 0.) { vec2 q = abs(P) - S + A.z; vec2 k = max(q, 0.); k *= k; float d = sqrt(length(k)) + min(max(q.x, q.y), 0.) - A.z; cover = clamp(.5 - d / max(fwidth(d), 1e-4), 0., 1.); if (cover < .02) discard; }
  if (shadow) { if (cover < .5) discard; o = vec4(1.); return; }
  if (wall) { float s = lit(), far = length((W.xy - vec2(-40., 50.)) / vec2(300., 210.)); o = vec4(pow(lin(ground) * room(W) * mix(.58, 1., s) * mix(1.03, .92, smoothstep(.1, 1., far)), vec3(1. / 2.2)) + (grain(gl_FragCoord.yx + 41.) - .5) / 255., 1.); return; }
  vec3 n = normalize(N), a = lin(C);
  if (A.z >= 0. && front > .5) a = mix(a, lin(texture(pics, vec3(T, A.x)).rgb), A.y);
  else if (A.z >= 0.) a = mix(a * .8, lin(vec3(.93, .376, .22)), A.w);
  float key = pow(max(dot(n, sun), 0.) / sun.z, 1.5), sky = n.y * .5 + .5;
  o = vec4(pow(a * room(W) * (mix(.3, .46, sky) + .6 * key * mix(.45, 1., lit())), vec3(1. / 2.2)), cover);
}`;

type M = Float32Array;
const mul = (a: M, b: M) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const norm = (v: number[]) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const look = (e: number[], t: number[]) => {
  const z = norm(e.map((v, i) => v - t[i])), x = norm(cross([0, 1, 0], z)), y = cross(z, x), d = (a: number[]) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, d(x), d(y), d(z), 1]);
};
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

/** Where the picture sits on screen: centre from -1 to 1, size as a share of the window. */
export type Place = { x: number; y: number; w: number; h: number };
/** The eye stands here and nowhere else when a picture is lined up. */
const EYE = 215, PIVOT = 12, MAX = 26, V = 7, F = 21, LAYERS = 4;

export function createStage(canvas: HTMLCanvasElement, opts: { calm: boolean; onGround: (css: string, dark: boolean) => void }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const small = Math.min(innerWidth, innerHeight) < 600, MAPSIZE = small ? 1024 : 2048, dense = devicePixelRatio > 1.4, TW = small ? 1408 : dense ? 3072 : 2048, TH = small ? 1056 : dense ? 1792 : 1536;

  const shader = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn(gl.getProgramInfoLog(prog)); return null; }
  gl.useProgram(prog);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const U = { view: u('view'), light: u('light'), shadow: u('shadow'), sun: u('sun'), ground: u('ground'), wall: u('wall'), texel: u('texel'), tint: u('tint'), pane: u('pane') };
  gl.uniform1i(u('map'), 0); gl.uniform1i(u('depth'), 1); gl.uniform1i(u('pics'), 2);

  const box: number[] = [];
  for (const a of [0, 1, 2]) for (const s of [1, -1]) {
    const n = [0, 0, 0], p = (i: number, j: number) => { const v = [0, 0, 0]; v[a] = s; v[(a + 1) % 3] = i; v[(a + 2) % 3] = j; return v; }; n[a] = s;
    for (const [i, j] of s > 0 ? [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] : [[-1, -1], [1, 1], [1, -1], [-1, -1], [-1, 1], [1, 1]]) box.push(...p(i, j), ...n);
  }
  const vao = gl.createVertexArray(), vertices = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(box), gl.STATIC_DRAW);
  [0, 1].forEach((i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); });
  const data = new Float32Array((MAX + 1) * F), inst = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  const aim = (from: number) => [[2, 3, 0], [3, 3, 3], [4, 4, 6], [5, 3, 10], [6, 4, 13], [7, 4, 17]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, F * 4, (from * F + o) * 4); gl.vertexAttribDivisor(l, 1); });

  const depth = gl.createTexture(), fbo = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, depth); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, MAPSIZE, MAPSIZE);
  // The same depths are read two ways: compared, for the shadow, and plain, for how far away its caster is.
  const reader = (unit: number, compare: boolean) => {
    const s = gl.createSampler()!, f = compare ? gl.LINEAR : gl.NEAREST;
    gl.samplerParameteri(s, gl.TEXTURE_MIN_FILTER, f); gl.samplerParameteri(s, gl.TEXTURE_MAG_FILTER, f);
    gl.samplerParameteri(s, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.samplerParameteri(s, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (compare) gl.samplerParameteri(s, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.bindSampler(unit, s);
    return s;
  };
  const samplers = [reader(0, true), reader(1, false)];
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0); gl.drawBuffers([gl.NONE]);

  const pics = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D_ARRAY, pics);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 5, gl.RGBA8, TW, TH, LAYERS);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const sharp = gl.getExtension('EXT_texture_filter_anisotropic'); if (sharp) gl.texParameterf(gl.TEXTURE_2D_ARRAY, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);

  // A board is x y z, width, height, and its lean both ways. Each value is on its own spring.
  const pos = new Float32Array(MAX * V), vel = new Float32Array(MAX * V), to = new Float32Array(MAX * V), wait = new Float32Array(MAX);
  type Print = { layer: number; crop: number[]; r: number; edge: number; cut?: string };
  const blank: Print = { layer: 0, crop: [0, 0, 0, 0], r: 0, edge: 0 };
  const has: Print[] = Array(MAX).fill(blank), wants: Print[] = Array(MAX).fill(blank), ink = new Float32Array(MAX), fill = new Float32Array(MAX * 3), fillTo = new Float32Array(MAX * 3);

  let ground = [0, 0, 0], groundTo = [0, 0, 0], form = '', place: Place = { x: 0, y: 0, w: 0.8, h: 0.8 }, at = { ...place };
  let size = { w: 1, h: 1 }, frameTo = { w: 120, h: 90 }, framed = { ...frameTo }, sweep = 0, sweepAt = 0, up = 0, rest = [0, 0], side = 1, held = 0;
  // Refresh daylight even if the visitor leaves the same sheet open.
  const clock = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  let hour: number | null = null, lit = lightAt(opts.calm ? clock() : 12);
  const swing = [0, 0], speed = [0, 0], mouse = { x: 9, y: 9, on: 0 };
  let raf = 0, last = 0, awake = 0, dead = false, view: M = new Float32Array(16);
  const wake = (s = 1.2) => { awake = Math.max(awake, s); if (!raf && !dead && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };

  // Pictures are drawn once and kept until their layer is needed.
  const sheet = document.createElement('canvas'), kept: { name: string; prints: Print[] }[] = Array.from({ length: LAYERS }, () => ({ name: '', prints: [] })), recent: number[] = kept.map((_, i) => i);
  sheet.width = TW; sheet.height = TH; const pen = sheet.getContext('2d')!;
  function print(name: string) {
    let l = kept.findIndex((k) => k.name === name);
    if (l < 0) {
      l = recent.find((i) => !has.some((p, k) => p.layer === i && ink[k] > 0)) ?? recent[0];
      const crops = paint(pen, name, TW, TH);
      kept[l] = { name, prints: formOf(name).boards.map((b, i) => ({ layer: l, crop: crops[i], r: b.cut ? -1 : corner(b) / 10, edge: b.edge ?? 0, cut: b.cut })) };
      gl!.activeTexture(gl!.TEXTURE2); gl!.texSubImage3D(gl!.TEXTURE_2D_ARRAY, 0, 0, 0, l, TW, TH, 1, gl!.RGBA, gl!.UNSIGNED_BYTE, sheet); gl!.generateMipmap(gl!.TEXTURE_2D_ARRAY);
    }
    recent.splice(recent.indexOf(l), 1); recent.push(l);
    return kept[l].prints;
  }

  // On replay, pull the boards back on their existing springs before releasing them.
  let rewind: Float32Array | undefined;
  let release = 0;
  function assemble(entering = false) {
    if (opts.calm || !form) return;
    const start = to.slice();
    formOf(form).boards.forEach((_,i) => {
      const o = i * V;
      const [x,y,z,pitch,yaw,delay] = servicePose(form,i,to[o],to[o+1]);
      start[o] += x; start[o+1] += y; start[o+2] += z;
      start[o+5] += pitch; start[o+6] += yaw;
      wait[i] = Math.max(0,delay);
    });
    if (entering) {
      pos.set(start);
      vel.fill(0);
    } else {
      rewind = start;
      release = .38;
    }
    wake(1.9);
  }

  function go(name: string, now = false) {
    if (name === form) return;
    rewind = undefined;
    const first = !form, f = formOf(name); form = name;
    groundTo = rgb(f.ground); frameTo = { w: f.w / 10, h: f.h / 10 }; rest = f.view ?? [0, 0]; opts.onGround(f.ground, !!f.dark);
    // Empty walls have only a subpixel placeholder. Avoid repainting the
    // texture atlas and regenerating every mip level for a ground change.
    const bare = name === 'wall' || name.startsWith('wall-');
    const prints = bare ? [blank] : print(name.startsWith('call-') ? 'call-6' : name.startsWith('lost-') ? 'lost' : name), n = f.boards.length;
    for (let i = 0; i < MAX; i++) {
      const o = i * V, used = !bare && i < n, b: Board = f.boards[i % n], s = (EYE - b.z) / EYE; // nearer boards are smaller, so from the eye every edge meets
      to.set([((b.x + b.w / 2 - f.w / 2) / 10) * s, ((f.h / 2 - b.y - b.h / 2) / 10) * s, used ? b.z : b.z - 2, used ? (b.w / 10) * s : 0, used ? (b.h / 10) * s : 0, b.lean?.[1] ?? 0, b.lean?.[0] ?? 0], o);
      wants[i] = used ? prints[i] : blank; if (wants[i].cut && wants[i].cut === has[i].cut) has[i] = wants[i]; /* the same letter stays up */ if (used) fillTo.set(rgb(b.fill), i * 3);
      // Keep the whole stack within one short handoff, even in a 26-board room.
      wait[i] = now || !used ? 0 : Math.min(i * 0.014, 0.12);
      if (now) { pos.set(to.subarray(o, o + V), o); vel.fill(0, o, o + V); fill.set(fillTo.subarray(i * 3, i * 3 + 3), i * 3); has[i] = wants[i]; ink[i] = used ? 1 : 0; }
      else if (first) { pos.set(to.subarray(o, o + V), o); pos[o + 2] += 26 + i * 5; pos[o + 1] -= 8; fill.set(fillTo.subarray(i * 3, i * 3 + 3), i * 3); has[i] = wants[i]; ink[i] = used ? 1 : 0; }
      else if (!pos[o + 3] && used) { pos.set(to.subarray(o, o + 3), o); pos[o + 2] -= 6; fill.set(fillTo.subarray(i * 3, i * 3 + 3), i * 3); }
    }
    if (first || opts.calm) ground = [...groundTo];
    if (first || now) { framed = { ...frameTo }; swing[0] = rest[0]; swing[1] = rest[1]; }
    if (!now && !name.startsWith('lost-')) { side = -side; if (first) { swing[0] = -0.75; swing[1] = 0.16; } else { speed[0] += side * 2.4; speed[1] += 0.45; } }
    wake(now ? 0 : 1.2);
  }

  function frame(t: number) {
    raf = 0;
    const dt = last ? Math.min((t - last) / 1000, 1 / 30) : 1 / 60; last = t; awake -= dt; held -= dt;
    const ease = (k: number) => (opts.calm ? 1 : 1 - Math.exp(-dt * k)), n = Math.ceil(dt * 120), h = dt / n;
    for (let i = 0; i < 3; i++) ground[i] += (groundTo[i] - ground[i]) * ease(5);
    at.x += (place.x - at.x) * ease(5); at.y += (place.y - at.y) * ease(5); at.w += (place.w - at.w) * ease(5); at.h += (place.h - at.h) * ease(5);
    framed.w += (frameTo.w - framed.w) * ease(5); framed.h += (frameTo.h - framed.h) * ease(5); sweepAt += (sweep - sweepAt) * ease(13);
    if (rewind && (release -= dt) <= 0) rewind = undefined;
    const target = rewind ?? to;
    let still = !rewind;
    const sun = lightAt(hour ?? clock()), was = lit; lit = lit.map((v, i) => v + (sun[i] - v) * ease(2.2)) as typeof lit;
    if (lit.some((v, i) => Math.abs(v - was[i]) > 0.0004)) still = false;
    // Near-critical damping for the eye and a faster, critically damped board spring.
    for (let a = 0; a < 2; a++) {
      const goal = held > 0 ? (a ? 0.2 : side * 0.66) : rest[a];
      if (opts.calm) swing[a] = rest[a];
      else for (let s = 0; s < n; s++) { speed[a] += ((goal - swing[a]) * 42 - speed[a] * 13) * h; swing[a] += speed[a] * h; }
      if (Math.abs(speed[a]) + Math.abs(goal - swing[a]) > 0.0006 || held > 0) still = false;
    }

    // The eye keeps its distance, so the picture always meets. Only the lens changes, to fit it to its place on the page.
    const wide = size.w / size.h, ry = swing[0] + sweepAt, rx = swing[1], R = EYE - PIVOT;
    const eye = [Math.sin(ry) * Math.cos(rx) * R, Math.sin(rx) * R, Math.cos(ry) * Math.cos(rx) * R + PIVOT];
    const f = Math.min((at.w * wide) / framed.w, at.h / framed.h) * 2 * EYE * 0.94, near = 40, far = 900;
    view = mul(new Float32Array([f / wide, 0, 0, 0, 0, f, 0, 0, -at.x, -at.y - up, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]), look(eye, [0, 0, PIVOT]));

    // Furthest first, so soft edges blend with what is behind them.
    const rank: number[] = []; Array.from({ length: MAX }, (_, i) => i).sort((a, b) => pos[a * V + 2] - pos[b * V + 2]).forEach((i, k) => { rank[i] = k; });
    for (let i = 0; i < MAX; i++) {
      const o = i * V, q = rank[i] * F, w = wants[i];
      if (opts.calm) pos.set(to.subarray(o, o + V), o);
      else for (let s = 0; s < n; s++) {
        if (!rewind) { wait[i] -= h; if (wait[i] > 0) continue; }
        for (let a = 0; a < V; a++) { vel[o + a] += ((target[o + a] - pos[o + a]) * 100 - vel[o + a] * 20) * h; pos[o + a] += vel[o + a] * h; }
      }
      if (Math.abs(vel[o]) + Math.abs(vel[o + 1]) + Math.abs(vel[o + 2]) + Math.abs(vel[o + 3]) > 0.02 || wait[i] > 0) still = false;
      // A board goes blank before it takes a new picture, so nothing is seen stretched.
      if (has[i] !== w) { ink[i] = opts.calm ? 0 : Math.max(0, ink[i] - dt * 7); if (!ink[i]) has[i] = w; still = false; }
      else if (ink[i] < 1 && w !== blank) { if (Math.abs(to[o + 3] - pos[o + 3]) + Math.abs(to[o + 4] - pos[o + 4]) < 5) ink[i] = Math.min(1, ink[i] + (opts.calm ? 1 : dt * 5)); still = false; }
      for (let a = 0; a < 3; a++) { fill[i * 3 + a] += (fillTo[i * 3 + a] - fill[i * 3 + a]) * ease(7); data[q + 10 + a] = fill[i * 3 + a]; data[q + a] = pos[o + a]; }
      const seen = pos[o + 3] > 0.2 && pos[o + 4] > 0.2, sx = Math.sin(pos[o + 5] / 2), cx = Math.cos(pos[o + 5] / 2), sy = Math.sin(pos[o + 6] / 2), cy = Math.cos(pos[o + 6] / 2), p = has[i];
      data.set([seen ? pos[o + 3] : 0, seen ? pos[o + 4] : 0, seen ? 0.9 : 0, sx * cy, cx * sy, -sx * sy, cx * cy], q + 3);
      data.set([...p.crop, p.layer, ink[i], p.r, p.edge], q + 13);
    }
    data.set([0, 0, -13, 2400, 2400, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0], MAX * F); // the wall
    draw();
    const moving = Math.abs(place.x - at.x) + Math.abs(place.y - at.y) + Math.abs(place.w - at.w) + Math.abs(place.h - at.h) > 0.0005;
    const settling = moving || Math.abs(frameTo.h - framed.h) > 0.02 || Math.abs(groundTo[0] - ground[0]) + Math.abs(groundTo[2] - ground[2]) > 0.002 || Math.abs(sweep - sweepAt) > 0.0008 || Math.abs(frameTo.w - framed.w) > 0.02;
    if ((awake > 0 || !still || settling) && !document.hidden) raf = requestAnimationFrame(frame);
  }

  function draw() {
    if (!gl) return;
    const sun = norm(lit.slice(0, 3)), z = sun, x = norm(cross([0, 1, 0], z)), y = cross(z, x), s = 118, D = 150;
    const light = mul(new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -1 / D, 0, 0, 0, -1, 1]), new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, 0, 0, -D, 1]));
    gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
    gl.uniformMatrix4fv(U.light, false, light); gl.uniformMatrix4fv(U.view, false, view); gl.uniform1f(U.texel, 1 / MAPSIZE); gl.uniform3fv(U.sun, sun); gl.uniform3fv(U.tint, lit.slice(3, 6)); gl.uniform4fv(U.pane, lit.slice(6)); gl.uniform3fv(U.ground, ground);
    const bind = (t: WebGLTexture | null) => [gl.TEXTURE0, gl.TEXTURE1].forEach((k) => { gl.activeTexture(k); gl.bindTexture(gl.TEXTURE_2D, t); });
    bind(null); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, MAPSIZE, MAPSIZE); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniform1i(U.shadow, 1); gl.uniform1i(U.wall, 0); aim(0); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, MAX);
    bind(depth); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(ground[0], ground[1], ground[2], 1); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
    gl.uniform1i(U.shadow, 0); gl.uniform1i(U.wall, 1); aim(MAX); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, 1);
    gl.enable(gl.BLEND); gl.uniform1i(U.wall, 0); aim(0); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, MAX); gl.disable(gl.BLEND);
  }

  const resize = () => {
    size = { w: canvas.clientWidth || 1, h: canvas.clientHeight || 1 }; const scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5e6 / (size.w * size.h)));
    canvas.width = Math.round(size.w * scale); canvas.height = Math.round(size.h * scale); wake(0.3);
  };
  const seen = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else wake(0.5); };
  const daylight = setInterval(() => { if (hour === null) wake(0.2); }, 300000);
  const watch = new ResizeObserver(resize); watch.observe(canvas); document.addEventListener('visibilitychange', seen); resize();

  return {
    assemble,
    go: (name: string, immediate = false) => go(name, opts.calm || immediate),
    place: (p: Place, now = false) => {
      if (!now && p.x === place.x && p.y === place.y && p.w === place.w && p.h === place.h) return;
      place = p; if (now) at = { ...p }; wake(1);
    },
    /** How far the page has scrolled past the point where the picture lines up, from -1 to 1. */
    sweep: (v: number) => {
      const next = opts.calm ? 0 : Math.sign(v) * Math.max(0, Math.abs(v) - 0.12) * 0.95;
      if (next !== sweep) { sweep = next; wake(0.2); }
    },
    /** Carries the picture with the page, 1:1. After a change of scene it stays where it is and eases over. */
    lift: (v: number, changed = false) => { if (changed && !opts.calm) at.y += up - v; if (v !== up) { up = v; wake(0.1); } },
    /** A moving pointer pushes the eye off its spot. It drifts back when the pointer rests. */
    point: (x: number, y: number) => {
      if (opts.calm) return;
      if (x < 5 && mouse.x < 5) { speed[0] += Math.max(-0.12, Math.min(0.12, (x - mouse.x) * 1.5)); speed[1] += Math.max(-0.06, Math.min(0.06, (mouse.y - y) * 0.7)); }
      mouse.x = x; mouse.y = y; wake(0.8);
    },
    /** Light the room for this hour, or for the real time again with null. */
    hour: (h: number | null) => { hour = h; wake(0.2); },
    /** Walks round to the side for a moment, then back to the spot. */
    walk: () => { if (opts.calm) return; side = -side; held = 1.25; wake(3); },
    destroy: () => {
      clearInterval(daylight); dead = true; cancelAnimationFrame(raf);
      watch.disconnect(); document.removeEventListener('visibilitychange', seen);
      // Safari can retain the context across a reduced-motion change.
      sheet.width = sheet.height = 0;
      gl.deleteFramebuffer(fbo); gl.deleteTexture(depth); gl.deleteTexture(pics);
      samplers.forEach(sampler => gl.deleteSampler(sampler));
      gl.deleteVertexArray(vao); gl.deleteBuffer(vertices); gl.deleteBuffer(inst);
      gl.getAttachedShaders(prog)?.forEach(shader => gl.deleteShader(shader));
      gl.useProgram(null); gl.deleteProgram(prog);
    },
  };
}
export type StageEngine = NonNullable<ReturnType<typeof createStage>>;
