// Things that move: engines, wagons, a horse tram, a steam lorry, ships and an airship, plus the track they run on.
// All face +z. Rail vehicles have wheels at y = 0 (the top of the rail, .155 above whatever the track lies on) and buffers that reach
// exactly to both ends of d, so vehicles placed d apart are coupled. Ships float with the waterline at y = 0.
// Track lies on the ground for rail-track and level-crossing, at 3 for rail-viaduct and at 1.2 for rail-bridge. All join end to end.
{
const K = ART.K, C = K.C, PI = Math.PI, TAU = PI * 2, SNOW = '#eef3f6', BLACK = '#37343a', CREAM = '#f3e6c8', RED = '#c23b2a', ROOF = '#68727c';
// Railway colours: one livery for the whole site, so any mix of engines and carriages matches
const livery = o => { const i = K.late(o).iron; return { body: K.shift(i, 1.45), dark: i } };
// Skin over oval rings along z, front ring first. S: [z, rx, ry, y centre]. h: colour or (ring, side) => colour. caps: 1 front, 2 back, 3 both
const loft = (g, x, S, n, h, caps = 0, capH, turn = 0) => { const P = (k, i) => { const s = S[k], a = (i % n) / n * TAU + turn; return [x + Math.cos(a) * s[1], s[3] + Math.sin(a) * s[2], s[0]] }, H = typeof h === 'function' ? h : () => h;
  for (let k = 0; k < S.length - 1; k++) for (let i = 0; i < n; i++) { if (S[k][1] < .01) g.tri(P(k, 0), P(k + 1, i), P(k + 1, i + 1), H(k, i)); else if (S[k + 1][1] < .01) g.tri(P(k, i), P(k + 1, 0), P(k, i + 1), H(k, i)); else g.quad(P(k, i), P(k + 1, i), P(k + 1, i + 1), P(k, i + 1), H(k, i)) }
  if (caps & 1) K.face(g, Array.from({ length: n }, (_, i) => P(0, i)), capH || H(0, 0), [0, 0, 1]); if (caps & 2) K.face(g, Array.from({ length: n }, (_, i) => P(S.length - 1, i)), capH || H(0, 0), [0, 0, -1]) };
// Turned shape standing up: chimneys, domes, funnels. S: [y, r, z shift], bottom first; h: colour or list per step
const lathe = (g, x, z, S, n, h, cap) => { for (let k = 0; k < S.length - 1; k++) { const A = g.ring(x, z + (S[k][2] || 0), S[k][1], n), B = g.ring(x, z + (S[k + 1][2] || 0), S[k + 1][1], n), c = Array.isArray(h) ? h[k] : h; for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = [A[i][0], S[k][0], A[i][1]], b = [A[j][0], S[k][0], A[j][1]]; if (S[k + 1][1] < .02) g.tri(a, b, [x, S[k + 1][0], z + (S[k + 1][2] || 0)], c); else g.quad(a, b, [B[j][0], S[k + 1][0], B[j][1]], [B[i][0], S[k + 1][0], B[i][1]], c) } }
  if (cap) { const s = S[S.length - 1]; K.face(g, g.ring(x, z + (s[2] || 0), s[1], n).map(p => [p[0], s[0], p[1]]), cap, [0, 1, 0]) } };
// Wheel facing out along x on side m; x is its middle. Coloured face inside a dark tyre, or real-looking spokes with sp
const wheel = (g, m, x, y, z, r, face = RED, { n = 8, sp = 0, tyre = BLACK, w = .1 } = {}) => { const P = (i, q, s) => { const a = (i + .5) / n * TAU; return [m * (x + s), y + Math.sin(a) * q, z - m * Math.cos(a) * q] }, disc = (q, s, h) => K.face(g, Array.from({ length: n }, (_, i) => P(i, q, s)), h, [m, 0, 0]);
  for (let i = 0; i < n; i++) g.quad(P(i, r, w / 2), P(i, r, -w / 2), P(i + 1, r, -w / 2), P(i + 1, r, w / 2), tyre); disc(r, w / 2, tyre);
  if (!sp) return disc(r * .74, w / 2 + .015, face);
  for (let i = 0; i < n; i++) K.face(g, [P(i, r * .9, w / 2 + .015), P(i, r * .74, w / 2 + .015), P(i + 1, r * .74, w / 2 + .015), P(i + 1, r * .9, w / 2 + .015)], face, [m, 0, 0]);
  for (let i = 0; i < sp; i++) { const a = (i + .25) / sp * PI, c = Math.cos(a), s = Math.sin(a), t = .035, q = r * .8, X = m * (x + w / 2 + .02); K.face(g, [[X, y + s * q - c * t, z + c * q + s * t], [X, y + s * q + c * t, z + c * q - s * t], [X, y - s * q + c * t, z - c * q - s * t], [X, y - s * q - c * t, z - c * q + s * t]], face, [m, 0, 0]) } };
// Flat strip on the side of a vehicle: side m, x out from the middle, from (z0, y0) to (z1, y1). 2 triangles
const side = (g, m, x, z0, y0, z1, y1, t, h) => { const l = Math.hypot(z1 - z0, y1 - y0) || 1, a = (y1 - y0) / l * t / 2, b = (z1 - z0) / l * t / 2; K.face(g, [[m * x, y0 + b, z0 - a], [m * x, y0 - b, z0 + a], [m * x, y1 - b, z1 + a], [m * x, y1 + b, z1 - a]], h, [m, 0, 0]) };
// Upright rectangle on a side (x), or on an end (z, facing s). h null: lit window
const pane = (g, m, x, z, y, w, h, c) => K.face(g, [[m * x, y, z - w / 2], [m * x, y, z + w / 2], [m * x, y + h, z + w / 2], [m * x, y + h, z - w / 2]], c, [m, 0, 0]);
const endPane = (g, s, z, x, y, w, h, c) => K.face(g, [[x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z]], c, [0, 0, s]);
// Thin rope or wire seen from both sides, 4 triangles
const rope = (g, a, b, t, h) => { const f = [[a[0], a[1] - t / 2, a[2] - t / 2], [a[0], a[1] + t / 2, a[2] + t / 2], [b[0], b[1] + t / 2, b[2] + t / 2], [b[0], b[1] - t / 2, b[2] - t / 2]]; g.quad(...f, h); g.quad(f[3], f[2], f[1], f[0], h) };
const sheet = (g, a, b, c, d, h) => { g.quad(a, b, c, d, h); g.quad(d, c, b, a, h) };
// Bowed roof along z. under: also draw the flat underside, for canopies
const bow = (g, z0, z1, w, y, h, color, { snow, seg = 5, under, stripe, lip = .06 } = {}) => { const P = i => { const t = i / seg * PI; return [-Math.cos(t) * w / 2, y + lip + Math.sin(t) * h] }, L = P(0), R = P(seg);
  for (let i = 0; i < seg; i++) { const a = P(i), b = P(i + 1), c = snow && i > 0 && i < seg - 1 ? SNOW : stripe && i % 2 ? stripe : color; K.shade(g, i % 2 ? .96 : 1.03, () => K.face(g, [[...a, z1], [...b, z1], [...b, z0], [...a, z0]], c, [a[0] + b[0], h + .1, 0])) }
  for (const m of [-1, 1]) K.face(g, [[m * w / 2, y, z0], [m * w / 2, y, z1], [m * w / 2, y + lip, z1], [m * w / 2, y + lip, z0]], color, [m, 0, 0]);
  for (const [z, s] of [[z1, 1], [z0, -1]]) K.face(g, [[-w / 2, y, z], [w / 2, y, z], ...Array.from({ length: seg + 1 }, (_, i) => [...P(seg - i), z])], K.shift(color, .9), [0, 0, s]); if (under) K.face(g, [[-w / 2, y, z0], [w / 2, y, z0], [w / 2, y, z1], [-w / 2, y, z1]], K.shift(color, .8), [0, -1, 0]) };
// Buffer beam, two buffers and a hook at one end; they stop exactly at z, facing s
const buffers = (g, z, s, beam = RED, w = 1.1) => { g.box(0, .4, z - s * .19, w, .22, .1, beam); for (const m of [-.36, .36]) K.block(g, [m, .51, z - s * .07], [.09, 0, 0], [0, .09, 0], [0, 0, .07 * s], BLACK); K.beam(g, [0, .47, z - s * .15], [0, .47, z], .07, C.steel, 1) };
// Under-frame shared by the four-wheeled vehicles: 3.4 long, coupled at both ends
const chassis = (g, L, wheels, face, beam) => { g.box(0, .4, 0, .92, .13, L - .4, BLACK); for (const m of [-1, 1]) for (const z of [-wheels, wheels]) { wheel(g, m, .47, .27, z, .27, face); K.block(g, [m * .56, .4, z], [.03, 0, 0], [0, .06, 0], [0, 0, .13], C.steelDark, m > 0 ? 'UV' : 'uV') } buffers(g, L / 2, 1, beam); buffers(g, -L / 2, -1, beam) };
const person = (g, x, y, z, coat, hat) => { g.cyl(x, y, z, .13, .1, .42, 5, coat); g.cyl(x, y + .42, z, .08, .08, .15, 5, '#e2b08c', 0); g.cyl(x, y + .56, z, .13, .13, .03, 5, hat); g.cyl(x, y + .59, z, .08, .09, .14, 5, hat) };
const lampGlow = (g, x, y, z, r) => { loft(g, x, [[z, r, r, y], [z - .14, r * .8, r * .8, y]], 6, C.brass, 2); K.face(g, Array.from({ length: 6 }, (_, i) => [x + Math.cos(i / 6 * TAU) * r * .78, y + Math.sin(i / 6 * TAU) * r * .78, z + .012]), null, [0, 0, 1]); K.face(g, Array.from({ length: 6 }, (_, i) => [x + Math.cos(i / 6 * TAU) * r, y + Math.sin(i / 6 * TAU) * r, z]), C.brass, [0, 0, 1]) };

// ---- on rails
ART.add('engine-1', { age: 4, w: 1.4, d: 4.4, budget: 600, draw(g, o) {
  const YEL = '#eab42f', L = livery(o);
  // engine: timber-lagged barrel, one big driving wheel each side, and a very tall chimney
  g.box(0, .44, 1.05, .74, .12, 2.02, BLACK); buffers(g, 2.2, 1);
  loft(g, 0, [[1.86, .37, .37, 1.02], [.42, .37, .37, 1.02]], 9, (k, i) => i % 2 ? YEL : '#f2c248', 1, BLACK);
  for (const z of [1.86, 1.17, .5]) loft(g, 0, [[z, .39, .39, 1.02], [z - .08, .39, .39, 1.02]], 9, C.brass);
  g.box(0, .56, .28, .7, .86, .34, C.copper === 0 ? C.copper : '#c4703c'); g.box(0, 1.42, .28, .5, .08, .26, C.brass); endPane(g, -1, .1, 0, .74, .34, .26, C.ember);
  lathe(g, 0, 1.68, [[1.3, .17], [1.42, .13], [2.45, .12], [2.62, .24], [2.7, .22]], 8, [C.brass, CREAM, CREAM, BLACK], C.soot); K.smoke(g, 0, 3, 1.68);
  lathe(g, 0, .85, [[1.34, .15], [1.55, .15], [1.68, .04]], 6, C.brass, C.brass);
  for (const m of [-1, 1]) { wheel(g, m, .47, .54, 1.4, .54, YEL, { n: 10, sp: 4 }); wheel(g, m, .47, .27, .42, .27, YEL); K.beam(g, [m * .5, 1.24, .2], [m * .5, 1, .68], .19, L.body, 1); K.beam(g, [m * .57, 1, .68], [m * .57, .7, 1.36], .06, C.steel, 1) }
  // tender: a plank cart with the water barrel and the driver
  g.box(0, .4, -1.18, .92, .12, 1.7, BLACK); buffers(g, -2.2, -1); K.beam(g, [0, .47, .1], [0, .47, -.4], .08, C.steel); g.box(0, .52, -1.18, 1.06, .1, 1.76, C.plank);
  for (const m of [-1, 1]) { for (const z of [-.7, -1.66]) wheel(g, m, .47, .27, z, .27, YEL); g.box(m * .5, .6, -1.5, .07, .3, 1.1, L.body) } g.box(0, .6, -2.03, 1.04, .3, .07, L.body);
  loft(g, 0, [[-1.18, .3, .3, 1.02], [-1.58, .38, .38, 1.02], [-1.98, .3, .3, 1.02]], 8, (k, i) => i % 2 ? C.log : C.plank, 3, C.logEnd);
  K.heap(g, .22, -.82, .24, .26, C.coal, .62); person(g, -.24, .62, -.6, L.dark, BLACK);
} });

ART.add('engine-2', { age: 4, w: 1.4, d: 4.4, budget: 600, draw(g, o) {
  const L = livery(o);
  g.box(0, .44, .5, .8, .24, 3.05, BLACK); buffers(g, 2.2, 1); g.box(0, .68, .5, .92, .06, 3.1, L.dark);
  loft(g, 0, [[1.42, .43, .43, 1.22], [-.55, .43, .43, 1.22]], 10, L.body); loft(g, 0, [[2.02, .45, .45, 1.22], [1.42, .45, .45, 1.22]], 10, BLACK, 1);
  for (const z of [1.44, .5]) loft(g, 0, [[z, .465, .465, 1.22], [z - .09, .465, .465, 1.22]], 10, C.brass);
  K.face(g, Array.from({ length: 8 }, (_, i) => [Math.cos(i / 8 * TAU) * .31, 1.16 + Math.sin(i / 8 * TAU) * .31, 2.035]), C.steelDark, [0, 0, 1]); endPane(g, 1, 2.05, 0, 1.13, .44, .06, C.brass);
  lampGlow(g, 0, 1.76, 2.06, .15);
  lathe(g, 0, 1.7, [[1.6, .23], [1.74, .16], [2.18, .16], [2.24, .25], [2.36, .2]], 8, [BLACK, BLACK, '#c4703c', '#c4703c'], C.soot); K.smoke(g, 0, 2.6, 1.7);
  lathe(g, 0, .78, [[1.56, .24], [1.82, .22], [1.97, .05]], 7, C.brass, C.brass); lathe(g, 0, -.1, [[1.6, .13], [1.86, .09]], 5, C.brass, C.brass);
  for (const m of [-1, 1]) {
    for (const z of [-.2, .82]) { wheel(g, m, .5, .48, z, .48, RED, { sp: 3 }); for (let i = 0; i < 4; i++) { const P = q => { const a = (.14 + q * .18) * PI; return [Math.sin(a) * .54 + .48, z + Math.cos(a) * .54] }, a = P(i), b = P(i + 1); K.face(g, [[m * .38, ...a], [m * .64, ...a], [m * .64, ...b], [m * .38, ...b]], L.body, [0, a[0] - .3, a[1] + b[1] - 2 * z]) } }
    for (const z of [1.42, 1.9]) wheel(g, m, .47, .22, z, .22, RED, { n: 7 });
    K.block(g, [m * .52, .5, 1.66], [.11, 0, 0], [0, .13, 0], [0, 0, .24], L.body, 'V'); K.beam(g, [m * .62, .36, -.2], [m * .62, .36, .82], .07, C.steel, 1); K.beam(g, [m * .66, .36, .82], [m * .6, .5, 1.45], .06, C.steel);
    // cab side, cut away at the back
    pane(g, m, .56, -.8, .5, .62, .82, L.body); pane(g, m, .56, -.56, 1.32, .14, .66, L.body); pane(g, m, .56, -.8, 1.84, .62, .14, L.body); pane(g, m, .575, -.8, 1.24, .62, .07, C.brass); K.face(g, [[m * .54, .74, -.49], [m * .54, .74, -1.11], [m * .54, 1.98, -1.11], [m * .54, 1.98, -.49]], L.dark, [-m, 0, 0]);
    K.face(g, [[m * .16, 1.62, -.475], [m * .48, 1.5, -.475], [m * .48, 1.84, -.475], [m * .2, 1.84, -.475]], null, [0, 0, 1]) }
  endPane(g, 1, -.49, 0, .5, 1.12, 1.48, L.dark); endPane(g, -1, -.53, 0, .72, 1.08, 1.26, BLACK); endPane(g, -1, -.55, 0, .86, .36, .26, C.ember);
  bow(g, -1.2, -.4, 1.28, 1.96, .2, BLACK, { snow: o.snow, seg: 4, under: 1 });
  // tender
  g.box(0, .4, -1.62, .92, .12, .98, BLACK); buffers(g, -2.2, -1); g.box(0, .5, -1.65, 1.12, .8, .86, L.body); K.heap(g, 0, -1.6, .46, .3, C.coal, 1.3);
  for (const m of [-1, 1]) { side(g, m, .575, -2.06, 1.24, -1.24, 1.24, .08, C.brass); side(g, m, .575, -2.02, .66, -1.28, .66, .05, CREAM); for (const z of [-1.42, -1.92]) wheel(g, m, .47, .22, z, .22, RED, { n: 7 }) }
} });

ART.add('carriage', { age: 4, w: 1.4, d: 3.4, budget: 300, draw(g, o) {
  const L = livery(o), lady = o.r() < .5; chassis(g, 3.4, 1.02, CREAM);
  g.box(0, .53, 0, 1.12, .58, 3.02, L.body); g.box(0, 1.11, 0, 1.12, .68, 3.02, CREAM);
  for (const m of [-1, 1]) { side(g, m, .575, -1.51, 1.11, 1.51, 1.11, .07, C.brass); for (let i = 0; i < 6; i++) pane(g, m, .58, -1.25 + i * .5, 1.24, .34, .42, null); for (const z of [-.5, .5]) for (const e of [-.27, .27]) side(g, m, .585, z + e, .56, z + e, 1.76, .04, L.dark); for (const z of [-.33, .67]) pane(g, m, .59, z, .98, .08, .07, C.brass); K.block(g, [m * .62, .5, 0], [.09, 0, 0], [0, .03, 0], [0, 0, 1.35], C.plank, m > 0 ? 'UV' : 'uV') }
  for (const s of [-1, 1]) { endPane(g, s, s * 1.525, 0, .62, .46, 1.06, L.dark); endPane(g, s, s * 1.54, 0, 1.2, .3, .38, null) }
  bow(g, -1.62, 1.62, 1.32, 1.78, .16, ROOF, { snow: o.snow }); g.box(0, 1.96, 0, .52, .13, 2.7, CREAM); g.box(0, 2.09, 0, .66, .07, 2.84, o.snow ? SNOW : lady ? L.dark : L.body);
} });

ART.add('coal-wagon', { age: 4, w: 1.4, d: 3.4, budget: 300, draw(g, o) {
  const L = livery(o), c = pick(o.r, ['#a8432f', '#8f6a45', L.body]), dk = K.shift(c, .72), z1 = -.95 + o.r() * .3; chassis(g, 3.4, .92, C.steel, dk);
  for (const m of [-1, 1]) { K.block(g, [m * .54, .9, 0], [.05, 0, 0], [0, .38, 0], [0, 0, 1.5], c, 'V'); for (const y of [.78, 1.03]) side(g, m, .605, -1.5, y, 1.5, y, .035, dk); for (const z of [-1.44, -.42, .42, 1.44]) side(g, m, .615, z, .5, z, 1.32, .1, BLACK); side(g, m, .62, .32, .62, -.32, 1.2, .11, CREAM); side(g, m, .64, -.75, .34, .6, .44, .06, CREAM) }
  for (const s of [-1, 1]) { g.box(0, .52, s * 1.46, 1.0, .76, .09, c); endPane(g, s, s * 1.515, -.34, .52, .1, .8, BLACK); endPane(g, s, s * 1.515, .34, .52, .1, .8, BLACK) }
  // coal: a lumpy ridge
  const T = [[-1.42, 1.1], [-.8, 1.44], [z1 + .8, 1.32], [.72, 1.52], [1.42, 1.12]]; for (let i = 0; i < 4; i++) for (const m of [-1, 1]) K.shade(g, i % 2 ? 1.25 : 1, () => K.face(g, [[m * .5, 1.12, T[i][0]], [m * .5, 1.12, T[i + 1][0]], [m * .08, T[i + 1][1], T[i + 1][0]], [m * .08, T[i][1], T[i][0]]], C.coal, [m, 2, 0]));
  for (let i = 0; i < 4; i++) K.face(g, [[-.08, T[i][1], T[i][0]], [.08, T[i][1], T[i][0]], [.08, T[i + 1][1], T[i + 1][0]], [-.08, T[i + 1][1], T[i + 1][0]]], o.snow ? SNOW : '#4a4750', [0, 1, 0]);
  for (const [x, z, s] of [[.28, -.35, .22], [-.26, .3, .25], [.22, 1.02, .2]]) g.box(x, 1.18, z, s, .2, s, '#403d45', .6 + z);
} });

ART.add('van', { age: 4, w: 1.4, d: 3.4, budget: 300, draw(g, o) {
  const L = livery(o), c = pick(o.r, ['#b98a4e', '#9c4a35', '#7f8d6a']), dk = K.shift(c, .7), open = o.r() < .5 ? 1 : -1; chassis(g, 3.4, .98, C.steel, dk);
  g.box(0, .53, 0, 1.12, 1.35, 3.0, c);
  for (const m of [-1, 1]) { for (const y of [.62, 1.8]) side(g, m, .575, -1.5, y, 1.5, y, .12, dk); for (const z of [-1.44, -.52, .52, 1.44]) side(g, m, .585, z, .56, z, 1.86, .11, dk); side(g, m, .58, -1.4, .68, -.56, 1.74, .09, dk); side(g, m, .58, 1.4, .68, .56, 1.74, .09, dk);
    if (m === open) { pane(g, m, .59, .14, .68, .66, 1.06, '#4a3a30'); pane(g, m, .6, .0, .68, .36, .4, C.sack); pane(g, m, .61, .29, .68, .3, .62, C.plank); K.block(g, [m * .62, 1.2, -.58], [.03, 0, 0], [0, .56, 0], [0, 0, .4], L.body, m > 0 ? 'UV' : 'uV') } else { K.block(g, [m * .6, 1.2, 0], [.03, 0, 0], [0, .56, 0], [0, 0, .44], L.body, m > 0 ? 'UV' : 'uV'); side(g, m, .64, -.32, .78, .32, 1.62, .09, CREAM); side(g, m, .64, .32, .78, -.32, 1.62, .09, CREAM) } }
  for (const s of [-1, 1]) { for (const x of [-.5, .5]) endPane(g, s, s * 1.515, x, .53, .12, 1.35, dk); endPane(g, s, s * 1.515, 0, 1.36, .5, .3, dk); endPane(g, s, s * 1.53, 0, 1.42, .4, .06, CREAM) }
  bow(g, -1.6, 1.6, 1.34, 1.88, .3, '#ddd3bd', { snow: o.snow, seg: 6 }); for (const z of [-.8, .8]) g.box(0, 2.22, z, .26, .12, .3, BLACK);
} });

// ---- on the streets
const horse = (g, x, z, coat, mane) => K.at(g, x, 0, z, 0, () => {
  loft(g, 0, [[.46, .1, .13, .88], [.3, .2, .23, .84], [-.32, .21, .22, .84], [-.48, .1, .14, .88]], 6, coat, 3);
  for (const [m, q, k] of [[-1, .3, .1], [1, .3, -.06], [-1, -.36, -.08], [1, -.36, .1]]) { K.beam(g, [m * .12, .8, q], [m * .12, .1, q + k], .1, coat); g.box(m * .12, 0, q + k, .12, .12, .13, CREAM) }
  K.beam(g, [0, .92, .32], [0, 1.36, .6], .2, coat); K.beam(g, [0, 1.36, .5], [0, 1.2, .88], .16, coat, 1); K.beam(g, [0, 1.0, .24], [0, 1.46, .52], .08, mane); K.beam(g, [0, .92, -.47], [0, .42, -.6], .09, mane); K.face(g, [[-.05, 1.46, .55], [.05, 1.46, .55], [0, 1.68, .52]], RED, [0, 0, 1]); K.face(g, [[-.05, 1.46, .55], [.05, 1.46, .55], [0, 1.68, .52]], RED, [0, 0, -1]);
  loft(g, 0, [[.36, .24, .28, .88], [.25, .25, .29, .86]], 6, RED) });
ART.add('horse-tram', { age: 4, w: 1.6, d: 4, budget: 450, draw(g, o) {
  const L = livery(o), c = pick(o.r, [L.body, '#b8452f', '#d59a2e']), dk = K.shift(c, .7), coat = pick(o.r, ['#8a5a3a', '#d9cdb8', '#5c4334']); horse(g, 0, 1.38, coat, coat === '#d9cdb8' ? '#8d8478' : '#3a2a22'); for (const m of [-1, 1]) rope(g, [m * .24, .8, 1.66], [m * .3, .45, .6], .05, C.timber);
  for (const m of [-1, 1]) for (const z of [-1.1, -.3]) wheel(g, m, .45, .24, z, .24, '#e6b84a', { n: 7 });
  g.box(0, .32, -.7, 1.06, .1, 2.6, BLACK); g.box(0, .42, -.7, 1.12, .42, 1.7, c); g.box(0, .84, -.7, 1.04, .6, 1.64, CREAM);
  for (const m of [-1, 1]) { for (let i = 0; i < 3; i++) pane(g, m, .535, -1.24 + i * .54, .9, .42, .44, null); side(g, m, .57, -1.5, .8, .1, .8, .07, C.brass); pane(g, m, .575, -.7, .5, .9, .2, CREAM) }
  // rounded dashboards at both ends
  for (const [z, s] of [[.58, 1], [-1.98, -1]]) for (const [a, b] of [[[-.52, z - s * .28], [-.26, z]], [[-.26, z], [.26, z]], [[.26, z], [.52, z - s * .28]]]) sheet(g, [a[0], .4, a[1]], [b[0], .4, b[1]], [b[0], .92, b[1]], [a[0], .92, a[1]], c);
  lampGlow(g, 0, .72, .72, .1);
  // top deck with its painted boards, bench and striped awning
  g.box(0, 1.44, -.7, 1.24, .08, 2.62, dk); for (const m of [-1, 1]) { sheet(g, [m * .6, 1.52, -1.98], [m * .6, 1.52, .58], [m * .6, 1.84, .58], [m * .6, 1.84, -1.98], CREAM); side(g, m, .615, -1.9, 1.68, .5, 1.68, .13, c) } sheet(g, [-.6, 1.52, .59], [.6, 1.52, .59], [.6, 1.84, .59], [-.6, 1.84, .59], c);
  g.box(0, 1.52, -.6, .42, .24, 1.9, C.plank); person(g, .02, 1.62, -.05, '#4c6f8c', BLACK);
  for (const m of [-.55, .55]) for (const z of [-1.86, .48]) K.beam(g, [m, 1.5, z], [m, 2.4, z], .06, C.brass); bow(g, -2, .62, 1.34, 2.38, .22, c, { stripe: CREAM, snow: o.snow, under: 1 });
  for (let i = 0; i < 3; i++) K.block(g, [.34 - i * .3, .66 + i * .28, -1.74], [.17, 0, 0], [0, .03, 0], [0, 0, .16], C.plank, 'nV');
} });

ART.add('steam-lorry', { age: 4, w: 1.5, d: 3.2, budget: 350, draw(g, o) {
  const L = livery(o), c = pick(o.r, ['#b8402c', L.body, '#d08a2a']), dk = K.shift(c, .7), load = o.r();
  for (const m of [-1, 1]) { wheel(g, m, .56, .3, 1.02, .3, CREAM, { sp: 2 }); wheel(g, m, .6, .4, -.88, .4, CREAM, { sp: 3, w: .16 }) }
  g.box(0, .4, -.1, .8, .14, 2.8, BLACK); K.beam(g, [-.55, .3, 1.02], [.55, .3, 1.02], .09, BLACK);
  // boiler, smokebox and chimney at the front, driver's roof behind
  loft(g, 0, [[1.5, .33, .33, .95], [1.18, .33, .33, .95], [.1, .3, .3, .95]], 8, k => k ? c : BLACK, 1, C.steelDark); loft(g, 0, [[1.18, .35, .35, .95], [1.1, .35, .35, .95]], 8, C.brass);
  lathe(g, 0, 1.33, [[1.22, .15], [2.12, .11], [2.18, .19], [2.28, .17]], 7, [BLACK, C.brass, C.brass], C.soot); K.smoke(g, 0, 2.5, 1.33); endPane(g, 1, 1.515, 0, .92, .36, .06, C.brass);
  wheel(g, 1, .42, 1.2, .62, .3, RED, { sp: 2, n: 9, w: .08 }); g.box(0, 1.24, .62, .3, .16, .46, BLACK);
  g.box(0, .5, .0, 1.1, .5, .56, c); endPane(g, -1, -.29, 0, .56, .6, .3, dk); for (const m of [-1, 1]) { side(g, m, .56, -.26, .9, .26, .9, .06, C.brass); for (const z of [-.3, .5]) K.beam(g, [m * .5, .96, z], [m * .5, 1.76, z], .06, C.timber) } bow(g, -.42, 1.1, 1.28, 1.74, .14, CREAM, { seg: 3, snow: o.snow, under: 1 }); g.box(0, 1, -.05, .8, .22, .24, C.plank);
  // flat bed and its load
  g.box(0, .74, -.97, 1.24, .1, 1.24, C.plank); for (const m of [-1, 1]) K.block(g, [m * .6, .92, -.97], [.03, 0, 0], [0, .09, 0], [0, 0, .62], c, 'V'); g.box(0, .83, -1.56, 1.16, .18, .06, c);
  if (load < .5) { for (const [x, z] of [[-.28, -.62], [.28, -.62], [-.28, -1.2], [.28, -1.2]]) g.cyl(x, .84, z, .24, .24, .5, 6, x * z > 0 ? C.log : C.plank); g.cyl(0, 1.34, -.92, .22, .22, .42, 6, C.log) } else { g.box(-.26, .84, -.72, .5, .5, .55, C.log); g.box(.29, .84, -.66, .44, .36, .44, C.plank); g.box(.2, .84, -1.24, .66, .56, .44, C.plank); g.box(-.3, .84, -1.26, .3, .34, .4, C.sack); g.box(-.18, 1.34, -.78, .4, .3, .36, CREAM, .3) }
} });

// ---- on the water
// Hull with bulwarks. Stations from bow to stern: [z, half-width at the water, half-width at the rail, rail height, deck height]
const hull = (g, S, { boot = '#a8432f', body, rim, deck = C.plank, inner = CREAM, keel = -.55, transom = 1 }) => { const E = S.length - 1;
  for (const m of [-1, 1]) for (let i = 0; i < E; i++) { const a = S[i], b = S[i + 1], q = (wa, ya, wb, yb, wc, yc, wd, yd, h, d) => K.face(g, [[m * wa, ya, a[0]], [m * wb, yb, b[0]], [m * wc, yc, b[0]], [m * wd, yd, a[0]]], h, d), f = .74, ra = lerp(.14, a[3], f), rb = lerp(.14, b[3], f), wa = lerp(a[1], a[2], f), wb = lerp(b[1], b[2], f);
    q(a[1] * .8, keel, b[1] * .8, keel, b[1], .14, a[1], .14, boot, [m, 0, 0]); q(a[1], .14, b[1], .14, wb, rb, wa, ra, body, [m, 0, 0]); q(wa, ra, wb, rb, b[2], b[3], a[2], a[3], rim, [m, 0, 0]);
    const t = .09, ia = Math.max(.01, a[2] - t), ib = Math.max(.01, b[2] - t); q(a[2], a[3], b[2], b[3], ib, b[3], ia, a[3], rim, [0, 1, 0]); q(ia, a[3], ib, b[3], ib, b[4], ia, a[4], inner, [-m, 0, 0]) }
  for (let i = 0; i < E; i++) { const a = S[i], b = S[i + 1]; K.face(g, [[-a[2], a[4], a[0]], [a[2], a[4], a[0]], [b[2], b[4], b[0]], [-b[2], b[4], b[0]]], i % 2 ? deck : K.shift(deck, 1.06), [0, 1, 0]) }
  if (transom) { const s = S[E]; K.face(g, [[-s[1] * .8, keel, s[0]], [s[1] * .8, keel, s[0]], [s[1], .14, s[0]], [s[2], s[3], s[0]], [-s[2], s[3], s[0]], [-s[1], .14, s[0]]], body, [0, 0, -1]); K.face(g, [[-s[2], s[3], s[0] + .07], [s[2], s[3], s[0] + .07], [s[2], s[4], s[0] + .07], [-s[2], s[4], s[0] + .07]], inner, [0, 0, 1]) } };
const flag = (g, x, y, z, c, s = 1) => { sheet(g, [x, y, z], [x, y - .34 * s, z], [x + .06, y - .4 * s, z - .34 * s], [x + .06, y - .06 * s, z - .34 * s], c); sheet(g, [x + .06, y - .06 * s, z - .34 * s], [x + .06, y - .4 * s, z - .34 * s], [x, y - .32 * s, z - .66 * s], [x, y + .02 * s, z - .66 * s], CREAM) };
const funnel = (g, z, y, top, r, c, lean = 0) => { const H = top - y, q = f => [y + H * f, r, -lean * f]; lathe(g, 0, z, [q(0), q(.5), q(.68), q(.82), [top, r * 1.08, -lean]], 9, [c, CREAM, c, BLACK], C.soot); K.smoke(g, 0, top + .3, z - lean) };

ART.add('steamship', { age: 4, w: 3, d: 9, budget: 1000, draw(g, o) {
  const L = livery(o), fun = pick(o.r, [RED, '#d8902c', '#c23b2a']), hc = pick(o.r, ['#2f4457', '#3b3a44', L.dark]);
  hull(g, [[4.5, .02, .1, 1.5, .95], [3.8, .3, .52, 1.32, .92], [2.7, .74, .88, 1.16, .84], [1.3, .96, 1.02, 1.05, .8], [-1.4, .98, 1.02, 1.03, .8], [-3, .8, .94, 1.12, .84], [-4.2, .34, .7, 1.28, .9], [-4.45, .1, .5, 1.32, .92]], { body: hc, rim: CREAM });
  // paddle boxes with painted sunbursts
  for (const m of [-1, 1]) { const R = 1.02, cy = .12, N = 8, P = (i, r = R) => { const a = i / N * PI; return [cy + Math.sin(a) * r, .1 + Math.cos(a) * r] }; for (let i = 0; i < N; i++) { const a = P(i), b = P(i + 1); K.face(g, [[m * .94, ...a], [m * 1.46, ...a], [m * 1.46, ...b], [m * .94, ...b]], o.snow && i > 1 && i < 6 ? SNOW : fun, [0, a[0] + b[0] - 2 * cy, a[1] + b[1] - .2]); const c = P(i, .24), d = P(i + 1, .24), e = P(i, .84), f = P(i + 1, .84); K.face(g, [[m * 1.46, ...a], [m * 1.46, ...b], [m * 1.46, ...f], [m * 1.46, ...e]], CREAM, [m, 0, 0]); K.face(g, [[m * 1.44, ...c], [m * 1.44, ...d], [m * 1.44, ...f], [m * 1.44, ...e]], i % 2 ? CREAM : fun, [m, 0, 0]) }
    K.face(g, Array.from({ length: 7 }, (_, i) => { const a = i / 6 * PI; return [m * 1.47, cy + Math.sin(a) * .26, .1 + Math.cos(a) * .26] }), C.brass, [m, 0, 0]); K.block(g, [m * 1.2, .05, .1], [.28, 0, 0], [0, .1, 0], [0, 0, 1.16], hc, 'V') }
  // deckhouse, promenade deck, wheelhouse
  g.box(0, .78, -.55, 1.34, .72, 4.1, '#fbf3e0'); for (const m of [-1, 1]) { for (let i = 0; i < 6; i++) if (i < 6) pane(g, m, .685, -2.25 + i * .68, 1.02, .36, .32, null); for (const z of [2.0, 2.9]) { const x = lerp(1.03, .9, (z - 1.8) / 1.1) - (z > 2.5 ? .06 : 0); pane(g, m, x - .02, z, .62, .2, .2, null) } }
  g.box(0, 1.5, -.55, 1.86, .09, 4.5, C.plank); for (const m of [-1, 1]) { for (const y of [1.72, 1.9]) rope(g, [m * .9, y, 1.66], [m * .9, y, -2.76], .05, CREAM); for (const z of [-2.72, -1.2, .3, 1.62]) K.beam(g, [m * .9, 1.55, z], [m * .9, 1.92, z], .05, CREAM); for (const z of [-2.72, 1.62]) K.beam(g, [m * .86, .9, z], [m * .86, 1.5, z], .07, C.timber) }
  g.box(0, 1.59, 1.0, 1.0, .66, .8, L.body); for (const x of [-.24, .24]) endPane(g, 1, 1.415, x, 1.82, .36, .3, null); for (const m of [-1, 1]) pane(g, m, .515, 1.0, 1.82, .5, .3, null); g.box(0, 2.25, 1.0, 1.24, .09, 1.04, o.snow ? SNOW : CREAM); endPane(g, -1, -2.615, 0, .86, .34, .56, L.body);
  funnel(g, .15, 1.58, 3.7, .27, fun, .22); funnel(g, -1.25, 1.58, 3.7, .27, fun, .22); g.box(0, 1.59, -2.1, .5, .2, .55, L.body);
  // lifeboats
  for (const m of [-1, 1]) for (const z of [-.5, -2.0]) { loft(g, m * .82, [[z + .5, .02, .02, 2.12], [z + .25, .16, .15, 2.08], [z - .25, .16, .15, 2.08], [z - .5, .02, .02, 2.12]], 5, (k, i) => i < 2 ? (o.snow ? SNOW : C.canvas) : RED, 0, 0, .2) }
  // masts, rigging and flags
  for (const [z, y] of [[2.75, 4.5], [-3.35, 4.3]]) { K.beam(g, [0, .85, z], [0, y, z - .12], .11, C.log, 1); for (const m of [-1, 1]) rope(g, [0, y - .5, z - .1], [m * .84, 1.2, z - .25], .035, C.timber) } rope(g, [0, 4.3, 2.65], [0, 1.6, 4.45], .035, C.timber);
  K.bunting(g, [0, 4.4, 2.63], [0, 4.2, -3.47], [fun, CREAM, L.body, '#e6b84a'], 10, .25); flag(g, 0, 4.86, 2.62, fun, 1); K.beam(g, [0, 4.4, 2.63], [0, 4.88, 2.62], .05, C.log); K.beam(g, [0, 1.25, -4.3], [0, 2, -4.55], .05, C.log);
  K.crate(g, .25, 2.2, .42, .84, .2); g.box(-.3, .84, 2.1, .4, .3, .5, C.plank); g.cyl(0, .9, 3.5, .16, .12, .22, 6, C.brass);
} });

ART.add('tugboat', { age: 4, w: 1.8, d: 4, budget: 450, draw(g, o) {
  const L = livery(o), c = pick(o.r, ['#b8402c', '#2f6d78', L.body]), f = c === '#b8402c' ? '#e2a83a' : RED;
  hull(g, [[2, .06, .2, 1.12, .62], [1.5, .44, .62, .98, .56], [.6, .72, .82, .8, .5], [-.8, .74, .82, .66, .48], [-1.6, .56, .7, .68, .48], [-1.96, .3, .48, .7, .48]], { body: c, rim: '#3a3238', boot: '#3a3238', inner: CREAM });
  // cabin and tall wheelhouse up front
  g.box(0, .5, -.15, .96, .56, 1.7, CREAM); g.box(0, 1.06, -.15, 1.08, .07, 1.84, c); g.box(0, 1.13, .4, .8, .72, .68, '#fbf3e0'); g.box(0, 1.85, .42, 1, .09, .92, o.snow ? SNOW : c);
  for (const m of [-1, 1]) { pane(g, m, .415, .4, 1.36, .44, .34, null); for (const z of [-.7, -.2, .3]) K.face(g, Array.from({ length: 6 }, (_, i) => [m * .495, .8 + Math.sin(i / 6 * TAU) * .12, z + Math.cos(i / 6 * TAU) * .12]), null, [m, 0, 0]); endPane(g, 1, .755, m * .19, 1.36, .3, .34, null);
    // tyres hung over the side
    for (const [z, x, y] of [[1.02, .77, .52], [.2, .85, .44], [-.65, .86, .42]]) wheel(g, m, x, y, z, .19, C.steel, { n: 7, w: .11 }) }
  K.face(g, Array.from({ length: 8 }, (_, i) => [Math.cos(i / 8 * TAU) * .13, 1.58 + Math.sin(i / 8 * TAU) * .0 , 9]).slice(0, 0).concat([[-.01, 1.86, .9], [.01, 1.86, .9], [0, 1.87, .9]]), CREAM, [0, 0, 1]);
  funnel(g, -.45, 1.12, 2.55, .25, f, .12); loft(g, 0, [[.98, .1, .1, 2.02], [.8, .08, .08, 2.02]], 6, C.brass, 3, CREAM); K.beam(g, [0, 1.9, .22], [0, 2.85, .16], .06, C.log); flag(g, 0, 2.84, .16, f, .7);
  // big bow fender, tow post and coiled rope
  loft(g, 0, [[2.02, .24, .13, .98], [1.86, .36, .16, .98]], 7, C.sack, 1); g.box(0, .48, -1.25, .13, .42, .13, C.timber); g.box(0, .74, -1.25, .42, .1, .1, C.timber); g.cyl(.3, .48, -1.5, .2, .17, .14, 7, C.sack); g.box(0, .5, -1.02, .1, .1, .04, C.brass);
} });

ART.add('barge', { age: 4, w: 1.8, d: 6, budget: 400, draw(g, o) {
  const L = livery(o), c = pick(o.r, [L.body, '#a63c2e', '#2f6d78']), gold = '#e6b84a', load = o.r();
  hull(g, [[3, .06, .16, .82, .42], [2.3, .56, .66, .68, .4], [1.5, .78, .82, .58, .34], [-1.9, .78, .82, .56, .34], [-2.6, .56, .7, .62, .4], [-2.95, .22, .42, .68, .42]], { body: '#3a3238', rim: c, boot: '#3a3238', deck: C.plank, inner: C.log });
  // painted cabin at the stern, with rose panels, a stove pipe and flowers on the roof
  g.box(0, .36, -1.65, 1.24, .82, 1.3, c); g.box(0, 1.18, -1.65, 1.36, .08, 1.44, o.snow ? SNOW : K.shift(c, .75));
  for (const m of [-1, 1]) { for (const z of [-2.02, -1.28]) { pane(g, m, .635, z, .62, .56, .46, gold); pane(g, m, .65, z, .66, .48, .38, z < -1.5 ? null : CREAM) } K.face(g, [[m * .66, .7, -1.28], [m * .66, .85, -1.12], [m * .66, 1, -1.28], [m * .66, .85, -1.44]], RED, [m, 0, 0]); }
  endPane(g, -1, -2.315, 0, .42, .42, .7, gold); endPane(g, -1, -2.33, 0, .46, .34, .62, RED); lathe(g, -.36, -1.25, [[1.24, .09], [1.72, .09], [1.76, .14], [1.84, .02]], 6, [BLACK, gold, BLACK]); K.smoke(g, -.36, 2, -1.25);
  g.box(.32, 1.26, -1.95, .24, .16, .5, C.timber); for (const [z, h] of [[-2.1, RED], [-1.95, gold], [-1.8, '#d86a8a']]) g.cyl(.32, 1.42, z, .1, 0, .2, 4, h); g.cyl(.3, 1.26, -1.35, .1, .13, .2, 6, RED);
  K.beam(g, [0, .1, -2.96], [0, 1.0, -2.85], .1, C.timber); K.beam(g, [0, 1, -2.98], [.1, 1.12, -2.3], .07, gold, 1);
  // hold: canvas over hoops, then an open end with cargo
  const P = i => { const a = i / 5 * PI; return [-Math.cos(a) * .72, .5 + Math.sin(a) * .62] }, z0 = -.9, z1 = .85; for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) { const a = P(i), b = P(i + 1), u = lerp(z0, z1, j / 3), v = lerp(z0, z1, (j + 1) / 3); K.shade(g, j % 2 ? .9 : 1.03, () => K.face(g, [[...a, u], [...b, u], [...b, v], [...a, v]], o.snow && i > 0 && i < 4 ? SNOW : C.canvas, [a[0] + b[0], .6, 0])) } for (const [z, s] of [[z0, -1], [z1, 1]]) K.face(g, Array.from({ length: 6 }, (_, i) => [...P(i), z]), '#a08a64', [0, 0, s]);
  if (load < .5) { K.heap(g, 0, 1.6, .62, .6, C.coal, .34); K.heap(g, .1, 1.15, .4, .5, '#3b3840', .34) } else { g.box(-.3, .34, 1.2, .54, .5, .54, C.plank); g.box(.32, .34, 1.25, .5, .4, .6, C.log); g.box(.05, .34, 1.82, .7, .46, .46, C.plank, .1); g.box(-.1, .84, 1.3, .46, .34, .42, '#c9a06a', .2); K.sack(g, .38, 1.35, .74, .9) }
  g.box(0, .42, 2.45, .12, .42, .12, C.timber); lampGlow(g, 0, .98, 2.52, .12);
} });

// ---- in the air
ART.add('airship', { age: 4, w: 3.5, d: 9, budget: 700, draw(g, o) {
  const L = livery(o), c = pick(o.r, [RED, L.body, '#d8902c']), n = 12, Y = 2.78, R = 1.58, dk = K.shift(c, .72);
  // the great envelope: striped gores, a brass nose and two brass belts
  const prof = [[4.45, 0], [4.25, .4], [3.55, .92], [2.5, 1.33], [1.3, 1.54], [1.18, 1.56], [-.1, R], [-1.2, 1.52], [-1.32, 1.5], [-2.5, 1.17], [-3.55, .7], [-4.2, .3], [-4.42, 0]]; loft(g, 0, prof.map(([z, r]) => [z, r, r, Y]), n, (k, i) => k === 0 || k === 11 ? C.brass : k === 4 || k === 7 ? C.brass : Math.floor(i / 1) % 2 ? C.canvas : c, 0, 0, TAU / 24);
  // tail fins, thin wedges
  for (let i = 0; i < 4; i++) { const a = i * PI / 2, u = Math.cos(a), v = Math.sin(a), P = (z, r, e) => [u * r - v * e, Y + v * r + u * e, z], F = [[-2.55, 1.05], [-3.5, 1.68], [-4.4, 1.68], [-4.3, .2]]; for (const s of [-1, 1]) { K.face(g, F.map(([z, r]) => P(z, r, s * .05)), c, [-v * s, u * s, 0]); K.face(g, [[-3.62, 1.58], [-3.95, 1.58], [-3.95, .72], [-3.42, 1.0]].map(([z, r]) => P(z, r, s * .065)), CREAM, [-v * s, u * s, 0]) } for (let j = 0; j < 3; j++) { const [p, q] = [F[j], F[j + 1]]; g.quad(P(...p, .05), P(...p, -.05), P(...q, -.05), P(...q, .05), dk); g.quad(P(...q, .05), P(...q, -.05), P(...p, -.05), P(...p, .05), dk) } }
  // gondola: a little wooden boat with a glazed cabin
  const S = [[1.75, .05, .1, .86], [1.3, .28, .42, .72], [.5, .42, .54, .62], [-1.1, .42, .54, .62], [-1.6, .3, .42, .66]]; for (let i = 0; i < 4; i++) { const a = S[i], b = S[i + 1]; for (const m of [-1, 1]) { K.face(g, [[m * a[1] * .6, i ? 0 : .3, a[0]], [m * b[1] * .6, 0, b[0]], [m * b[2], b[3], b[0]], [m * a[2], a[3], a[0]]], C.log, [m, 0, 0]); K.face(g, [[m * (a[2] + .03), a[3] - .14, a[0]], [m * (b[2] + .03), b[3] - .14, b[0]], [m * (b[2] + .03), b[3], b[0]], [m * (a[2] + .03), a[3], a[0]]], C.brass, [m, 0, 0]) } K.face(g, [[-a[2], a[3], a[0]], [a[2], a[3], a[0]], [b[2], b[3], b[0]], [-b[2], b[3], b[0]]], C.plank, [0, 1, 0]); K.face(g, [[-a[1] * .6, i ? 0 : .3, a[0]], [a[1] * .6, i ? 0 : .3, a[0]], [b[1] * .6, 0, b[0]], [-b[1] * .6, 0, b[0]]], C.timber, [0, -1, 0]) } K.face(g, [[-.18, 0, -1.6], [.18, 0, -1.6], [.42, .66, -1.6], [-.42, .66, -1.6]], C.log, [0, 0, -1]);
  g.box(0, .6, .0, .84, .52, 1.6, CREAM); g.box(0, 1.1, .0, .98, .09, 1.8, dk); for (const m of [-1, 1]) for (let i = 0; i < 4; i++) pane(g, m, .435, -.58 + i * .39, .74, .27, .28, null); for (const s of [-1, 1]) endPane(g, s, s * .815, 0, .74, .56, .28, null);
  for (const m of [-1, 1]) for (const [z, q] of [[1.2, 1.9], [.45, .8], [-.5, -.8], [-1.45, -2]]) { const r = 1.42; rope(g, [m * .46, .66, z], [m * .95, Y - 1.12 + Math.abs(q) * .06, q], .05, C.timber) }
  // steam engine and propellers out on brass arms
  g.cyl(0, .64, -1.25, .17, .17, .42, 7, '#c4703c'); g.box(0, .28, -1.72, .2, .22, .3, BLACK); for (const m of [-1, 1]) { K.beam(g, [m * .4, .5, -.95], [m * .98, .72, -.95], .08, C.brass); loft(g, m * 1.0, [[-.62, .06, .06, .74], [-.75, .15, .15, .74], [-1.2, .1, .1, .74]], 6, c, 2, BLACK); for (let i = 0; i < 2; i++) { const a = .5 + i * PI / 2 + m * .3, u = Math.cos(a), v = Math.sin(a), q = .46, t = .07, z = -1.24; sheet(g, [m + u * q - v * t, .74 + v * q + u * t, z], [m + u * q + v * t, .74 + v * q - u * t, z], [m - u * q + v * t, .74 - v * q - u * t, z + .05], [m - u * q - v * t, .74 - v * q + u * t, z + .05], C.logEnd) } } K.smoke(g, 0, .9, -1.9);
  lampGlow(g, 0, .98, 1.72, .12); K.bunting(g, [0, .95, 1.7], [0, Y - 1.02, 3.1], [c, CREAM], 4, .1);
} });

// ---- track
// Stones, tufts and other small differences between lengths of track
const tuft = (g, x, y, z, h) => { for (let i = 0; i < 2; i++) { const a = i * 1.7 + z; sheet(g, [x - Math.cos(a) * .1, y - .05, z - Math.sin(a) * .1], [x + Math.cos(a) * .1, y - .05, z + Math.sin(a) * .1], [x + Math.cos(a) * .16, y + .22, z + Math.sin(a) * .16], [x - Math.cos(a) * .05, y + .28, z], h) } };
// Gravel bed following the ground, w wide at the top
const bed = (g, H, z0, z1, n = 4) => { for (let i = 0; i < n; i++) { const a = lerp(z0, z1, i / n), b = lerp(z0, z1, (i + 1) / n), P = (x, y, z) => [x, H(x, z) + y, z]; K.shade(g, i % 2 ? .97 : 1.02, () => { g.quad(P(-.74, .025, b), P(.74, .025, b), P(.74, .025, a), P(-.74, .025, a), C.gravel); for (const m of [-1, 1]) K.face(g, [P(m * .74, .025, a), P(m * .74, .025, b), P(m * .84, -.3, b), P(m * .84, -.3, a)], C.gravel, [m, .3, 0]) }) } };
ART.add('rail-track', { age: 4, w: 1.6, d: 4, budget: 180, draw(g, o) {
  bed(g, o.H, -2, 2); K.track(g, 0, -2, 0, 2, o.H); const gr = o.clime.grass;
  for (let i = 0; i < 3; i++) { const m = o.r() < .5 ? -1 : 1, z = -1.6 + i * 1.3 + o.r() * .5, x = m * .72, y = o.H(x, z); if (i === 1) g.box(x * .96, y, z, .16, .11, .13, '#7d756c', z); else tuft(g, m * .79, y, z, o.snow ? '#c9b68a' : gr[1 % gr.length]) }
} });

const masonry = o => { const p = K.late(o); return p };
ART.add('rail-viaduct', { age: 4, w: 2.4, d: 6, budget: 500, draw(g, o) {
  const p = masonry(o), W = 2.0, D = 3, ring = (z, m) => { const r = 1.24, sp = 2.62 - r - .22, seg = 6, P = (i, q) => { const a = i / seg * PI; return [m * (W / 2 + .03), sp + Math.sin(a) * q, z + Math.cos(a) * q] }; for (let i = 0; i < seg; i++) K.face(g, [P(i, r - .02), P(i + 1, r - .02), P(i + 1, r + .19), P(i, r + .19)], p.brickTrim, [m, 0, 0]) };
  K.at(g, -W / 2, 0, 0, -PI / 2, () => K.arcade(g, { w: 6, h: 2.62, n: 2, d: W, pier: .52, color: p.brick, base: o.base }));
  for (const m of [-1, 1]) { for (const z of [-1.5, 1.5]) ring(z, m);
    // pale springers, a pilaster over each pier, and the parapet
    for (const [z, l] of [[-2.87, .26], [0, .52], [2.87, .26]]) { const e = z ? .02 : .05; g.box(m * .98, 1.04, z + (z ? -Math.sign(z) * .02 : 0), .2, .14, l + e * 2 - (z ? .04 : 0) - (z ? .0 : 0), p.brickTrim) }
    K.block(g, [m * 1.03, 1.95, 0], [.09, 0, 0], [0, .78, 0], [0, 0, .22], p.brickDark, m > 0 ? 'UV' : 'uV');
    K.block(g, [m * 1.03, 2.99, 0], [.15, 0, 0], [0, .29, 0], [0, 0, 3], p.brick, 'vV'); K.block(g, [m * 1.04, 2.68, 0], [.18, 0, 0], [0, .06, 0], [0, 0, 3], p.brickTrim); K.block(g, [m * 1.03, 3.33, 0], [.19, 0, 0], [0, .05, 0], [0, 0, 3], o.snow ? SNOW : p.brickTrim, 'V');
    g.box(m * 1.03, 2.74, 0, .4, .76, .5, p.brickDark); g.box(m * 1.03, 3.5, 0, .48, .09, .58, o.snow ? SNOW : p.brickTrim) }
  g.quad([-.9, D + .02, 3], [.9, D + .02, 3], [.9, D + .02, -3], [-.9, D + .02, -3], C.gravel); for (const s of [-1, 1]) endPane(g, s, s * 3, 0, 2.72, 1.8, .3, p.brickDark); K.track(g, 0, -3, 0, 3, () => D);
} });

ART.add('rail-bridge', { age: 4, w: 2.4, d: 8, budget: 600, draw(g, o) {
  const p = masonry(o), D = 1.2, c = K.shift(p.iron, 1.5), dk = p.iron, X = 1.02, N = 8, T = i => { const f = i / N; return [D + .12 + Math.sin(f * PI) * 1.55, lerp(3.72, -3.72, f)] };
  // half a stone pier at each end, so two bridges share a whole one
  for (const s of [-1, 1]) { g.box(0, o.base, s * 3.72, 2.5, .72 - o.base, .56, o.stone); g.box(0, .72, s * 3.7, 2.66, .14, .6, p.brickTrim); for (const m of [-1, 1]) { g.box(m * X, .86, s * 3.78, .36, .86, .44, o.stone); g.box(m * X, 1.72, s * 3.78, .46, .1, .44, o.snow ? SNOW : p.brickTrim) } }
  for (const m of [-1, 1]) { const x = m * X; K.block(g, [x, D - .06, 0], [.08, 0, 0], [0, .15, 0], [0, 0, 4], c);
    for (let i = 0; i < N; i++) { const a = T(i), b = T(i + 1); K.beam(g, [x, ...a], [x, ...b], .17, c); if (i) K.beam(g, [x, D, a[1]], [x, ...a], .09, c); if (i > 0 && i < N - 1) { const up = i < N / 2, q = up ? [D + .1, a[1]] : [a[0], a[1]], r = up ? [b[0], b[1]] : [D + .1, b[1]]; const l = Math.hypot(r[0] - q[0], r[1] - q[1]), u = (r[1] - q[1]) / l * .035, v = (r[0] - q[0]) / l * .035; sheet(g, [x, q[0] - u, q[1] + v], [x, q[0] + u, q[1] - v], [x, r[0] + u, r[1] - v], [x, r[0] - u, r[1] + v], dk) } } }
  g.box(0, D - .16, 0, 1.9, .13, 8, C.timber); K.track(g, 0, -4, 0, 4, () => D);
} });

ART.add('level-crossing', { age: 4, w: 3, d: 4, budget: 300, draw(g, o) {
  const H = o.H, P = (x, y, z) => [x, H(x, z) + y, z], slab = (x0, x1, z0, z1, y, h) => { g.quad(P(x0, y, z1), P(x1, y, z1), P(x1, y, z0), P(x0, y, z0), h); for (const [z, s] of [[z0, -1], [z1, 1]]) K.face(g, [P(x0, y, z), P(x1, y, z), P(x1, -.3, z), P(x0, -.3, z)], h, [0, 0, s]) };
  bed(g, H, -2, 2, 2); K.track(g, 0, -2, 0, 2, H);
  // road up to the rails, planks between them
  for (const m of [-1, 1]) { K.face(g, [P(m * 1.5, .03, -.95), P(m * 1.5, .03, .95), P(m * .55, .13, .95), P(m * .55, .13, -.95)], o.clime.road, [0, 1, 0]); for (const s of [-1, 1]) K.face(g, [P(m * 1.5, .03, s * .95), P(m * .55, .13, s * .95), P(m * .55, -.3, s * .95), P(m * 1.5, -.3, s * .95)], C.gravel, [0, 0, s]) }
  for (let i = 0; i < 4; i++) slab(-.36, .36, -.94 + i * .48, -.52 + i * .48, .14 - i % 2 * .012, i % 2 ? C.plank : C.log);
  // striped arms, raised, with a lamp and a crossed sign
  for (const s of [-1, 1]) { const x = s * 1.22, z = -s * 1.3, y = H(x, z); g.box(x, y - .3, z, .24, 1.12, .24, RED); g.box(x, y + .82, z, .3, .08, .3, o.snow ? SNOW : CREAM); const dy = .92, dz = .39 * s, A = t => [x + s * .02, y + .74 + dy * t, z + dz * t]; for (let i = 0; i < 5; i++) K.beam(g, A(-.25 + i * .5 - (i ? .0 : 0)), A(-.25 + (i + 1) * .5), .1, i % 2 ? RED : '#fbf3e0', i === 4); K.block(g, A(-.3), [.1, 0, 0], [0, .12, 0], [0, 0, .1], BLACK, 'V');
    const q = [x, H(x, s * 1.3), s * 1.3]; g.box(q[0], q[1] - .3, q[2], .09, 1.95, .09, '#fbf3e0'); for (const f of [1, -1]) K.at(g, q[0], q[1] + 1.4, q[2], s * PI / 2 + (f < 0 ? PI : 0), () => { K.strip(g, 0, .07, -.32, -.2, .32, .2, .13, '#fbf3e0'); K.strip(g, 0, .085, -.32, .2, .32, -.2, .13, RED) }) }
} });
}
