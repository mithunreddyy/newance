import type { Sheet } from './paper';

const VERTEX = `#version 300 es
in vec3 p; in vec3 n; in vec4 b; in float y;
uniform vec2 room; uniform vec2 mid; uniform vec2 turn; uniform vec2 up; uniform float wide; uniform float thick;
out vec3 N; out float side;
void main() {
  vec3 q = vec3(mix(b.x, b.y, p.x) * wide, y + (p.y - .5) * thick, mix(b.z, b.w, p.z) * wide);
  vec3 r = vec3(q.x * turn.x + q.z * turn.y, q.y, -q.x * turn.y + q.z * turn.x);
  N = vec3(n.x * turn.x + n.z * turn.y, n.y, -n.x * turn.y + n.z * turn.x);
  side = abs(n.x) > .5 ? 1. : n.y != 0. ? 2. : 0.;
  gl_Position = vec4((vec2(r.x, r.y * up.x - r.z * up.y) + mid) / room, -(r.z * up.x + r.y * up.y) / 4000., 1);
}`;
// Pine from the front, a deep orange from the side, and paper on top.
const FRAGMENT = `#version 300 es
precision highp float; in vec3 N; in float side; out vec4 o;
void main() {
  vec3 c = side < .5 ? vec3(.129, .224, .184) : side < 1.5 ? vec3(.761, .255, .047) : vec3(.965, .953, .918);
  o = vec4(c * (side > 1.5 ? (N.y > 0. ? 1. : .62) : .8 + .2 * clamp(N.z, 0., 1.)), 1);
}`;
const FACES = [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]];
const cube = new Float32Array(FACES.flatMap(([n, a, b]) => [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].flatMap(([i, j]) => [...n.map((v, k) => (v > 0 ? 1 : 0) + a[k] * i + b[k] * j), ...n])));

/** Draws stacks of thin sheets. Null where the browser can’t. */
export function stack(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s); }
  gl.linkProgram(program); gl.useProgram(program); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
  const u = (n: string) => gl.getUniformLocation(program, n), [room, mid, turn, up, wide, thick] = ['room', 'mid', 'turn', 'up', 'wide', 'thick'].map(u), [p, n, b, y] = ['p', 'n', 'b', 'y'].map((k) => gl.getAttribLocation(program, k));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, cube, gl.STATIC_DRAW);
  [p, n].forEach((a, i) => { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 24, i * 12); });
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); [b, y].forEach((a) => { gl.enableVertexAttribArray(a); gl.vertexAttribDivisor(a, 1); });
  let from: number[] = [], many: number[] = [];
  return {
    size(W: number, H: number, D: number, w: number, rise: number, count: number, runs: Sheet[][]) {
      gl.viewport(0, 0, W * D, H * D); gl.uniform2f(room, W / 2, H / 2); gl.uniform1f(wide, w); gl.uniform1f(thick, rise - Math.max(1, Math.round(rise * D * 0.45)) / D);
      many = runs.map((r) => r.length); from = many.map((_, i) => many.slice(0, i).reduce((t, v) => t + v, 0));
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(runs.flat().flatMap((s) => [s[0], s[1], s[2], s[3], (count / 2 - 0.5 - s[4]) * rise])), gl.STATIC_DRAW);
    },
    clear() { gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); },
    letter(i: number, angle: number, lean: number, x: number, at: number) {
      gl.uniform2f(mid, x, at); gl.uniform2f(turn, Math.cos(angle), -Math.sin(angle)); gl.uniform2f(up, Math.cos(lean), Math.sin(lean));
      gl.vertexAttribPointer(b, 4, gl.FLOAT, false, 20, from[i] * 20); gl.vertexAttribPointer(y, 1, gl.FLOAT, false, 20, from[i] * 20 + 16); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, many[i]);
    },
    free() { gl.deleteProgram(program); },
  };
}
export type Stack = NonNullable<ReturnType<typeof stack>>;
