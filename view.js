// Everything drawn: terrain, streets, buildings made from code, light, smoke and people.
const V = {}; {
const T3 = THREE, CC = {}, col = h => CC[h] || (CC[h] = new T3.Color(h));
const HOT = new Set(['#ff8a30', '#ffc84a', '#ffdf6b', '#ff7a22']); // fire: always bright, whatever the light
class Geo { // collects coloured triangles in world space
  constructor(x = 0, y = 0, z = 0, a = 0) { this.p = []; this.c = []; this.w = []; this.f = []; this.fc = []; this.smoke = []; this.set(x, y, z, a); this.k = 1 }
  set(x, y, z, a) { this.x = x; this.y = y; this.z = z; this.ca = Math.cos(a); this.sa = Math.sin(a) }
  v(out, q) { out.push(this.x + q[0] * this.ca + q[2] * this.sa, this.y + q[1], this.z - q[0] * this.sa + q[2] * this.ca) }
  tri(a, b, c, h) { const hot = HOT.has(h), o = hot ? this.f : this.p, oc = hot ? this.fc : this.c, m = col(h), k = hot ? 1 : this.k; this.v(o, a); this.v(o, b); this.v(o, c); for (let i = 0; i < 3; i++) oc.push(m.r * k, m.g * k, m.b * k) }
  quad(a, b, c, d, h) { this.tri(a, b, c, h); this.tri(a, c, d, h) }
  prism(pts, y0, y1, h, top = 1) { // footprint polygon, counter-clockwise seen from above
    const n = pts.length; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], h) }
    if (top) for (let i = 1; i < n - 1; i++) this.tri([pts[0][0], y1, pts[0][1]], [pts[i][0], y1, pts[i][1]], [pts[i + 1][0], y1, pts[i + 1][1]], h)
  }
  box(x, y, z, w, H, d, h, a = 0) { const c = Math.cos(a), s = Math.sin(a), f = (u, v) => [x + u * c + v * s, z - u * s + v * c]; w /= 2; d /= 2; this.prism([f(-w, d), f(w, d), f(w, -d), f(-w, -d)], y, y + H, h) }
  ring(x, z, r, n, o = 0) { return Array.from({ length: n }, (_, i) => { const a = -i / n * 6.2832 + o; return [x + Math.cos(a) * r, z + Math.sin(a) * r] }) }
  cyl(x, y, z, r0, r1, H, n, h, top = 1) { const A = this.ring(x, z, r0, n), B = this.ring(x, z, r1, n); for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (r1 < .02) this.tri([A[i][0], y, A[i][1]], [A[j][0], y, A[j][1]], [x, y + H, z], h); else this.quad([A[i][0], y, A[i][1]], [A[j][0], y, A[j][1]], [B[j][0], y + H, B[j][1]], [B[i][0], y + H, B[i][1]], h) } if (top && r1 >= .02) for (let i = 1; i < n - 1; i++) this.tri([B[0][0], y + H, B[0][1]], [B[i][0], y + H, B[i][1]], [B[i + 1][0], y + H, B[i + 1][1]], h) }
  dome(x, y, z, r, H, n, h) { let a = r, b = 0; for (let i = 1; i <= 4; i++) { const t = i / 4 * Math.PI / 2, r1 = Math.cos(t) * r, y1 = Math.sin(t) * H; this.cyl(x, y + b, z, a, i === 4 ? 0 : r1, y1 - b, n, h, 0); a = r1; b = y1 } }
  ball(x, y, z, r, h, sq = 1) { this.cyl(x, y - r * .75 * sq, z, r * .55, r, r * .6 * sq, 7, h); this.cyl(x, y - r * .15 * sq, z, r, r * .82, r * .5 * sq, 7, h); this.cyl(x, y + r * .35 * sq, z, r * .82, .3 * r, r * .5 * sq, 7, h) }
  // gable roof with real thickness; alongX: ridge runs along the street
  gable(x, y, z, w, H, d, h, wall, alongX, ov = .28) {
    const P = (a, b, c) => alongX ? [x + c, y + b, z - a] : [x + a, y + b, z + c], s = (alongX ? d : w) / 2, l = (alongX ? w : d) / 2, k = H / s, t = .16, e = s + ov, L = l + ov;
    if (wall) { this.tri(P(-s, 0, l), P(s, 0, l), P(0, H, l), wall); this.tri(P(s, 0, -l), P(-s, 0, -l), P(0, H, -l), wall) }
    const yb = -ov * k; for (const m of [1, -1]) {
      const q = (a, b, c, d2, hh) => m > 0 ? this.quad(a, b, c, d2, hh) : this.quad(d2, c, b, a, hh);
      const A = P(m * e, yb + t, L), B = P(m * e, yb + t, -L), C = P(0, H + t, -L), D = P(0, H + t, L), A0 = P(m * e, yb, L), B0 = P(m * e, yb, -L), C0 = P(0, H, -L), D0 = P(0, H, L);
      q(A, B, C, D, h); this.k *= .72; q(A0, A, D, D0, h); q(B, B0, C0, C, h); q(B0, B, A, A0, h); q(D0, C0, B0, A0, h); this.k /= .72;
    }
  }
  hip(x, y, z, w, H, d, h, ov = .25, ridge = .35) { const a = w / 2 + ov, b = d / 2 + ov, r = Math.max(0, (Math.max(w, d) - Math.min(w, d)) / 2 + ridge * Math.min(w, d) * .3), X = w > d ? r : 0, Z = w > d ? 0 : r, q = (u, v) => [x + u, y, z + v], R1 = [x - X, y + H, z + Z], R2 = [x + X, y + H, z - Z]; if (w > d) { this.quad(q(-a, b), q(a, b), R2, R1, h); this.quad(q(a, -b), q(-a, -b), R1, R2, h); this.tri(q(a, b), q(a, -b), R2, h); this.tri(q(-a, -b), q(-a, b), R1, h) } else { this.quad(q(a, b), q(a, -b), R2, R1, h); this.quad(q(-a, -b), q(-a, b), R1, R2, h); this.tri(q(-a, b), q(a, b), R1, h); this.tri(q(a, -b), q(-a, -b), R2, h) } }
  // window or door on a wall; f: 0 front, 1 right, 2 back, 3 left; s along it
  win(f, s, y, off, w = .42, h = .56, frame = '#4a382c', lit = 1) {
    const P = (u, v, o) => f === 0 ? [u, v, off + o] : f === 1 ? [off + o, v, -u] : f === 2 ? [-u, v, -off - o] : [-off - o, v, u], g = (e, o, out) => { const a = P(s - w / 2 - e, y - e, o), b = P(s + w / 2 + e, y - e, o), c = P(s + w / 2 + e, y + h + e, o), d = P(s - w / 2 - e, y + h + e, o); if (out) for (const q of [a, b, c, a, c, d]) this.v(out, q); else this.quad(a, b, c, d, frame) };
    g(.08, .025); if (lit) g(0, .05, this.w);
  }
  door(f, s, off, h) { const y = 0; this.win(f, s, y, off, .56, 1.02, h, 0) }
  chim(x, y, z, H, h) { this.box(x, y, z, .42, H, .42, h); this.box(x, y + H, z, .54, .12, .54, '#5a4d47'); const o = []; this.v(o, [x, y + H + .3, z]); this.smoke.push(o) }
}
V.Geo = Geo; // for the art files and the gallery

// Which art piece draws a building. Homes vary by a hash of the building's own number, so a street is mixed.
const HOMES = [['hut-long', 'hut-round', 'hut-long'], ['cottage', 'cottage-lean', 'cottage-yard', 'cottage'], ['timber-house', 'timber-shop', 'timber-house'], ['stone-house', 'stone-hall', 'stone-house'], ['town-house', 'merchant-house', 'town-house'], ['ren-house', 'ren-shop', 'ren-house', 'ren-tall', 'ren-gable'], ['ind-terrace', 'ind-corner', 'ind-tenement', 'ind-narrow', 'ind-terrace']], WIDE_HOMES = ['ren-palazzo', 'ren-villa'], WIDE_BRICK = ['ind-row', 'ind-mansion'], TRADEART = ['wood', 'farm', 'mill', 'smith', 'merchant', 'mason', 'scholar', 'weaver', 'shipwright', 'printer', 'banker', 'architect', 'miner', 'millhand', 'railway', 'engineer', 'industrialist'];
function pieceOf(b) {
  if (b.kind === 'h') { const L = HOMES[b.level]; if (b.tent) return 'tent'; if (b.wide) return (b.level > 5 ? WIDE_BRICK : WIDE_HOMES)[b.v < .6 ? 0 : 1]; if (!b.level && site.round) return b.v * 97 % 1 < .7 ? 'hut-round' : 'hut-long'; return L[Math.floor(b.v * 9973 % 1 * L.length)] }
  if (b.kind === 'm') return 'mark-' + b.id; if (b.kind[0] === 't') return TRADEART[+b.kind.slice(1)] + '-' + (b.tier || TIER0[+b.kind.slice(1)]); return b.id;
}

let rd, scene, cam, sun, hemi, mat, matW, town, site, C, batches, dirty = new Set, geos = new Map, pops = [], trees, treeMat, infra, infraW, terrain, sails = [], walkers, wk = [], smoke, sm = [], boats = [], shadowT = 0, group, gust = 0, fireMesh, wallFire = [[], []], hearth, lamp, halo, heat = 0, sparks, sp = [], waves = [], matF;
const D3 = new T3.Object3D(), NB = 12;
const orbit = { az: .7, pol: .98, dist: 90, want: 90, tx: 0, tz: 0, user: 0, ty: 1 };
const mesh = (g, m, sh = 1) => { const o = new T3.Mesh(g, m); o.castShadow = !!sh; o.receiveShadow = true; return o };
const buf = (p, c) => { const g = new T3.BufferGeometry; g.setAttribute('position', new T3.BufferAttribute(p instanceof Float32Array ? p : new Float32Array(p), 3)); if (c) g.setAttribute('color', new T3.BufferAttribute(c instanceof Float32Array ? c : new Float32Array(c), 3)); g.computeVertexNormals(); return g };

V.init = (canvas, still) => {
  rd = new T3.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' }); rd.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); rd.shadowMap.enabled = true; rd.shadowMap.type = T3.PCFSoftShadowMap; rd.shadowMap.autoUpdate = false;
  scene = new T3.Scene; scene.background = new T3.Color('#9fd0c8'); cam = new T3.PerspectiveCamera(30, 1, 5, 700);
  hemi = new T3.HemisphereLight('#fff', '#888', 1.5); scene.add(hemi); sun = new T3.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const c = sun.shadow.camera; c.left = c.bottom = -66; c.right = c.top = 66; c.near = 10; c.far = 260; sun.shadow.bias = -.0006; sun.shadow.normalBias = .12; scene.add(sun, sun.target);
  mat = new T3.MeshLambertMaterial({ vertexColors: true }); matW = new T3.MeshBasicMaterial({ color: '#3d4650' }); matF = new T3.MeshBasicMaterial({ vertexColors: true, side: T3.DoubleSide }); group = new T3.Group; scene.add(group); controls(canvas);
};
V.load = (t) => { // draw a whole town at once
  town = t; site = t.site; { const c = sun.shadow.camera; c.left = c.bottom = -t.rad - 6; c.right = c.top = t.rad + 6; c.updateProjectionMatrix() } C = CLIMES[site.clime]; group.traverse(o => { if (o.geometry) o.geometry.dispose() }); group.clear(); geos.clear(); pops = []; sails = []; dirty.clear(); sm = []; wk = []; boats = []; waves = []; sp = []; infra = null; fleet = []; lanes = null; home = 0; track = null; cars = [];
  land(); plant(); batches = Array.from({ length: NB }, () => { const a = mesh(buf([], []), mat), b = mesh(buf([]), matW, 0); group.add(a, b); return [a, b] });
  fireMesh = mesh(buf([], []), matF, 0); group.add(fireMesh); hearth = null; for (const b of t.b) addB(b, false); kindle(false); for (let i = 0; i < NB; i++) bake(i); roads(); fires(); hideTrees(); glow();
  const pg = new Geo; pg.cyl(0, 0, 0, .17, .12, .5, 6, '#ffffff'); pg.k = 1; pg.cyl(0, .5, 0, .13, .1, .22, 6, '#e8b894'); walkers = new T3.InstancedMesh(buf(pg.p, pg.c), mat, 80); walkers.castShadow = true; walkers.frustumCulled = false; walkers.count = 0; const cs = ['#b8402e', '#2f6f86', '#d9a137', '#6d4c86', '#4f7a42', '#e8dcc4', '#7c4a30']; for (let i = 0; i < 80; i++) walkers.setColorAt(i, col(cs[i % 7])); group.add(walkers);
  smoke = new T3.InstancedMesh(new T3.IcosahedronGeometry(.42, 0), new T3.MeshLambertMaterial({ color: '#fff', transparent: true, opacity: .55, depthWrite: false }), 60); smoke.frustumCulled = false; smoke.count = 0; group.add(smoke);
  if (site.land !== 'hill' && site.land !== 'vale') { const r = RNG(site.seed ^ 5); for (let i = 0, k = 0; i < 200 && k < 4; i++) { const a = r() * 6.28, R = 10 + r() * (t.rad - 16), x = Math.cos(a) * R, z = Math.sin(a) * R; if (t.h(x, z) < -1.2) { k++; const g = new Geo; const P = [[-1.1, 0], [-.6, .45], [.8, .4], [1.2, 0], [.8, -.4], [-.6, -.45]]; g.prism(P, -.1, .35, '#7a5236'); g.box(0, .3, 0, .08, 2, .08, '#5c3d28'); g.tri([0, .6, .02], [1, .7, .02], [0, 2.2, .02], '#f4ead5'); g.tri([0, 2.2, -.02], [1, .7, -.02], [0, .6, -.02], '#f4ead5'); const m = mesh(buf(g.p, g.c), mat); m.position.set(x, 0, z); m.rotation.y = r() * 6; m.userData.p = r() * 6; group.add(m); boats.push(m) } } }
  orbit.user = 0; orbit.want = fit(); rd.shadowMap.needsUpdate = true;
};
const fit = () => { const a = cam.aspect || 1, far = town.age ? Math.sqrt(town.b.reduce((m, b) => Math.max(m, b.x * b.x + b.z * b.z), 0)) + 9 : 99, R = Math.min(town.rad * .8, town.size + 5, Math.max(17, far)); return R * 3.9 * Math.max(1, .92 / a) };
function land() {
  const H = town.h, N = 168, M = Math.round(town.rad * 1.1), RAD = town.rad, p = [], c = [], n = mkNoise(site.seed ^ 99), pt = (i, j) => { const R = i / M * RAD, a = j / N * 6.28318; const x = Math.cos(a) * R, z = Math.sin(a) * R; return [x, H(x, z), z] };
  const rock = col(C.earth[0]).clone().lerp(col('#b7aea4'), .35), sand = col(C.sand), G = C.grass.map(col), t = new T3.Color;
  const face = (a, b, d) => { p.push(...a, ...b, ...d); const x = (a[0] + b[0] + d[0]) / 3, y = (a[1] + b[1] + d[1]) / 3, z = (a[2] + b[2] + d[2]) / 3, k = n(x * .09, z * .09), sl = (Math.max(a[1], b[1], d[1]) - Math.min(a[1], b[1], d[1])); t.copy(G[k < .42 ? 0 : k < .58 ? 1 : 2]); if (y < .72) t.copy(sand); else if (sl > 1.5) t.lerp(rock, .75); const j = .97 + n(x * 3, z * 3) * .06; for (let i = 0; i < 3; i++) c.push(t.r * j, t.g * j, t.b * j) };
  let prev = Array.from({ length: N }, () => pt(0, 0)); for (let i = 1; i <= M; i++) { const cur = Array.from({ length: N }, (_, j) => pt(i, j)); for (let j = 0; j < N; j++) { const k = (j + 1) % N; if (i > 1) face(prev[j], prev[k], cur[j]); face(prev[k], cur[k], cur[j]) } prev = cur }
  const e = C.earth.map(col), W = col(C.water), Q = (a, b, y0a, y0b, y1a, y1b, h) => { p.push(b[0], y0b, b[2], a[0], y0a, a[2], a[0], y1a, a[2], b[0], y0b, b[2], a[0], y1a, a[2], b[0], y1b, b[2]); for (let i = 0; i < 6; i++) c.push(h.r, h.g, h.b) };
  const under = W.clone().multiplyScalar(.55); for (let j = 0; j < N; j++) { const a = prev[j], b = prev[(j + 1) % N], f = v => Math.max(v, -2.2); Q(a, b, f(a[1]) - 1.4, f(b[1]) - 1.4, f(a[1]), f(b[1]), e[0]); Q(a, b, -5.4 + Math.sin(j) * .25, -5.4 + Math.sin(j + 1) * .25, f(a[1]) - 1.4, f(b[1]) - 1.4, e[1]); Q(a, b, -8, -8, -5.4 + Math.sin(j) * .25, -5.4 + Math.sin(j + 1) * .25, under.clone().lerp(e[1], .7)); if (a[1] < 0 || b[1] < 0) Q(a, b, Math.min(0, a[1]), Math.min(0, b[1]), Math.max(0, Math.min(0, a[1])), 0, W) }
  terrain = mesh(buf(p, c), mat, 1); group.add(terrain);
  const w = new T3.Mesh(new T3.CircleGeometry(town.rad - .02, 90), new T3.MeshLambertMaterial({ color: C.water, transparent: true, opacity: .86, emissive: C.water, emissiveIntensity: .12 })); w.rotation.x = -Math.PI / 2; w.position.y = .02; w.receiveShadow = true; group.add(w);
}
let tp = [];
function plant() {
  const r = RNG(site.seed ^ 3), H = town.h, n = mkNoise(site.seed ^ 21); const RAD = town.rad, big = (RAD / 60) ** 2; tp = []; for (let i = 0; i < 2600 * big && tp.length < (620 * C.dens + 60) * (big > 1 ? 1.15 : 1); i++) { const a = r() * 6.283, R = Math.sqrt(r()) * (RAD - 1.5), x = Math.cos(a) * R, z = Math.sin(a) * R; if (H(x, z) < .8 || n(x * .06, z * .06) < .62 - C.dens * .3) continue; tp.push({ x, z, y: H(x, z), s: .75 + r() * .75, pine: r() < C.pine, c: C.trees[Math.floor(r() * C.trees.length)], a: r() * 6, on: 1 }) }
  const A = new Geo; A.cyl(0, -.5, 0, .2, .14, 1.5, 5, '#5d4431'); A.ball(0, 1.75, 0, 1.05, '#ffffff', .95); A.ball(.45, 1.35, .3, .62, '#e9e9e9'); const B = new Geo; B.cyl(0, -.5, 0, .18, .14, 1.1, 5, '#5d4431'); B.cyl(0, .5, 0, 1, .3, 1.3, 7, '#e6e6e6'); B.cyl(0, 1.3, 0, .8, .2, 1.1, 7, '#f4f4f4'); B.cyl(0, 2, 0, .55, 0, 1.3, 7, '#ffffff');
  trees = [A, B].map((g, k) => { const L = tp.filter(t => t.pine === !!k), m = new T3.InstancedMesh(buf(g.p, g.c), mat, Math.max(1, L.length)); m.count = L.length; L.forEach((t, i) => { t.m = m; t.i = i; D3.position.set(t.x, t.y, t.z); D3.rotation.set(0, t.a, 0); D3.scale.set(t.s, t.s * (.9 + (t.a % 1) * .3), t.s); D3.updateMatrix(); m.setMatrixAt(i, D3.matrix); m.setColorAt(i, col(t.c)) }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; group.add(m); return m });
}
function hideTrees() { D3.scale.set(0, 0, 0); D3.position.set(0, -50, 0); D3.updateMatrix(); for (const t of tp) if (t.on) { const o = { x: t.x, z: t.z, a: 0, w: 1.5, d: 1.5 }; if (town.b.some(b => hit(o, b, .1)) || town.segs.some(s => hit(o, s.rect, .1)) || town.ring && town.ring.some(s => hit(o, s, .3))) { t.on = 0; t.m.setMatrixAt(t.i, D3.matrix); t.m.instanceMatrix.needsUpdate = true } } }
const sector = b => Math.floor((Math.atan2(b.x, b.z) / 6.2832 + 1) * NB) % NB;
function make(b) { const g = new Geo(b.x, b.y, b.z, b.a); b.sails = null; ART.draw(pieceOf(b), g, b, site, town.h); return { f: g.f, fc: g.fc, p: new Float32Array(g.p), c: new Float32Array(g.c), w: new Float32Array(g.w), smoke: g.smoke } }
function addB(b, anim) {
  const old = geos.get(b), G = make(b); G.s = sector(b); geos.set(b, G); const had = sails.findIndex(s => s.b === b); if (had >= 0) { const s = sails.splice(had, 1)[0]; group.remove(s.h); s.m.geometry.dispose() }
  if (b.sails) { const g = new Geo; ART.sails(g, { wood: site.wood }); const m = mesh(buf(g.p, g.c), mat), h = new T3.Group; h.position.set(b.x, b.y, b.z); h.rotation.y = b.a; m.position.set(0, b.sails.y, b.sails.z); h.add(m); group.add(h); sails.push({ b, m, h }) }
  if (anim) { G.pop = 1; if (old) { dirty.add(G.s) } const a = mesh(buf(G.p, G.c), mat), w = mesh(buf(G.w), matW, 0), f = mesh(buf(G.f, G.fc), matF, 0), o = new T3.Group; a.position.set(-b.x, -b.y, -b.z); w.position.copy(a.position); f.position.copy(a.position); o.add(a, w, f); o.position.set(b.x, b.y, b.z); group.add(o); pops.push({ b, G, o, t: 0, from: old ? .55 : 0 }); puff(b) }
}
function dropB(b) { const G = geos.get(b), h = sails.findIndex(s => s.b === b); if (h >= 0) { const s = sails.splice(h, 1)[0]; group.remove(s.h); s.m.geometry.dispose() } waves = waves.filter(w => w.b !== b); if (!G) return; geos.delete(b); for (let i = pops.length - 1; i >= 0; i--) if (pops[i].b === b) { group.remove(pops[i].o); pops[i].o.children.forEach(m => m.geometry.dispose()); pops.splice(i, 1) } dirty.add(G.s); puff(b) }
// all the fires in town are one mesh
function fires() { const p = [...wallFire[0]], c = [...wallFire[1]]; for (const G of geos.values()) if (!G.pop && G.f.length) { for (const v of G.f) p.push(v); for (const v of G.fc) c.push(v) } fireMesh.geometry.dispose(); fireMesh.geometry = buf(p, c); fireMesh.visible = p.length > 0 }
// the hearth at the first crossroads. Towns from before it existed get one if nothing was built in the way
function kindle(anim) {
  const id = 'hearth-' + (town.age === 4 ? 5 : town.age === 3 ? 4 : town.age === 1 ? town.b.length > 16 ? 2 : 1 : 3); if (hearth && hearth.id === id) return; const y = town.h(0, 0), b = hearth || { x: 0, z: 0, y, a: town.a0, w: 3.6, d: 3.6, lo: y - .5, v: .37, kind: 'f', name: 'The hearth' };
  if (!hearth && !town.hearth && town.b.some(q => hit(b, q, -.3))) return; b.id = id; hearth = b; addB(b, anim);
}
let haloTex; function glow() {
  if (!haloTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,190,90,1)'); q.addColorStop(.35, 'rgba(255,130,40,.38)'); q.addColorStop(1, 'rgba(255,100,20,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); haloTex = new T3.CanvasTexture(c) }
  sparks = new T3.InstancedMesh(new T3.TetrahedronGeometry(.13), new T3.MeshBasicMaterial({ color: '#ffd76a' }), 90); sparks.count = 0; sparks.frustumCulled = false; group.add(sparks); lamp = halo = null; if (!hearth) return;
  lamp = new T3.PointLight('#ff9a48', 0, 34, 1.6); lamp.position.set(0, hearth.y + 3.4, 0); halo = new T3.Sprite(new T3.SpriteMaterial({ map: haloTex, blending: T3.AdditiveBlending, depthWrite: false, transparent: true })); halo.position.set(0, hearth.y + 1.6, 0); group.add(lamp, halo);
}
// a shower of sparks from the hearth; warm (0 to 1) is how well stoked it is
V.stoke = n => { if (hearth) for (let i = 0; i < n && sp.length < 90; i++) { const a = Math.random() * 6.283, v = .5 + Math.random() * 1.6; sp.push({ x: 0, y: hearth.y + 1.4, z: 0, vx: Math.cos(a) * v, vy: 3.5 + Math.random() * 3.5, vz: Math.sin(a) * v, t: 0, l: .8 + Math.random() * .7 }) } };
V.warm = v => { heat = v }; V.cheer = () => { const b = pick(Math.random, town.b); if (b) for (let i = 0; i < 7 && sp.length < 90; i++) sp.push({ x: b.x, y: b.y + 3, z: b.z, vx: (Math.random() - .5) * 4, vy: 3 + Math.random() * 3, vz: (Math.random() - .5) * 4, t: 0, l: 1.3 }) };
function bake(i) { const L = []; let n = 0, m = 0; for (const G of geos.values()) if (G.s === i && !G.pop) { L.push(G); n += G.p.length; m += G.w.length } const p = new Float32Array(n), c = new Float32Array(n), w = new Float32Array(m); n = m = 0; for (const G of L) { p.set(G.p, n); c.set(G.c, n); w.set(G.w, m); n += G.p.length; m += G.w.length } const [a, b] = batches[i]; a.geometry.dispose(); b.geometry.dispose(); a.geometry = buf(p, c); b.geometry = buf(w); a.visible = n > 0; b.visible = m > 0 }
// Towns from before map 4 can have two bridges leaving one corner almost together. A close pair is drawn as one bridge with a path between the far ends, a wider pair as a fork without railings across the way
let shut = new Set, spans = [];
function pairs() {
  shut = new Set; spans = town.segs.filter(s => s.bridge); const out = [], N = town.nodes;
  for (let i = 1; i < spans.length; i++) for (let j = 0; j < i; j++) { const a = spans[j], b = spans[i], n = [b.p, b.q].find(n => n === a.p || n === a.q); if (n === undefined || shut.has(a) || shut.has(b)) continue; const e = N[a.p === n ? a.q : a.p], f = N[b.p === n ? b.q : b.p], c = N[n]; if (Math.cos(Math.atan2(e.x - c.x, e.z - c.z) - Math.atan2(f.x - c.x, f.z - c.z)) < .93 || Math.hypot(e.x - f.x, e.z - f.z) > 7 || town.h((e.x + f.x) / 2, (e.z + f.z) / 2) < .4) continue; shut.add(b); if (e !== f) out.push({ p: N.indexOf(e), q: N.indexOf(f), w: 1.7, rect: segRect(e, f, 1.7) }) }
  spans = spans.filter(s => !shut.has(s)); return out;
}
const onSpan = (s, x, z) => spans.some(o => { if (o === s || ![o.p, o.q].some(n => n === s.p || n === s.q)) return false; const p = town.nodes[o.p], q = town.nodes[o.q], dx = q.x - p.x, dz = q.z - p.z, L = Math.hypot(dx, dz), f = ((x - p.x) * dx + (z - p.z) * dz) / L; return f > 0 && f < L && Math.abs((x - p.x) * dz - (z - p.z) * dx) / L < o.w / 2 - .02 });
function roads() {
  if (infra) { group.remove(infra, infraW); infra.geometry.dispose(); infraW.geometry.dispose() } const g = new Geo, H = town.h, st = site.stone, paved = town.b.length > 55, late = town.age >= 3, PAVE = town.age > 3 ? 56 : late ? 44 : 24, y = (x, z) => H(x, z) + .13;
  const strip = (s, col1, wd, lift) => { const p = town.nodes[s.p], q = town.nodes[s.q], n = Math.max(3, Math.ceil(s.rect.d / 1)), nx = Math.cos(s.rect.a) * wd / 2, nz = -Math.sin(s.rect.a) * wd / 2; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, P = (t, m) => { const x = lerp(p.x, q.x, t) + nx * m, z = lerp(p.z, q.z, t) + nz * m; return [x, y(x, z) + lift, z] }; for (const [u, v] of [[-1, 0], [0, 1]]) g.quad(P(a, u), P(b, u), P(b, v), P(a, v), col1) } };
  const pv = new T3.Color(site.stone).lerp(new T3.Color(C.road), .45).getHex(), pc = '#' + pv.toString(16).padStart(6, '0');
  const put = (id, x, z, a, w, d, v) => { let lo = 1e9; const o = { x, z, a, w, d, y: H(x, z), v }; for (const c of corners(o)) lo = Math.min(lo, H(c[0], c[1])); o.lo = Math.min(lo, o.y); g.set(x, o.y, z, a); ART.draw(id, g, o, site, H); g.set(0, 0, 0, 0) };
  for (const s of pairs()) strip(s, C.road, s.w, 0);
  town.segs.forEach((s, i) => { if (shut.has(s)) return;
    const p = town.nodes[s.p], q = town.nodes[s.q], near = Math.hypot(s.rect.x, s.rect.z) < PAVE;
    if (s.bridge) { const n = Math.max(4, Math.round(s.rect.d / .9)), y0 = H(p.x, p.z) + .15, y1 = H(q.x, q.z) + .15; for (let k = 0; k < n; k++) { const a = (k + .5) / n, x = lerp(p.x, q.x, a), z = lerp(p.z, q.z, a), Y = lerp(y0, y1, a) + Math.sin(a * Math.PI) * 1.1; g.set(x, Y, z, s.rect.a); g.box(0, -.45, 0, s.w, .45, s.rect.d / n + .12, st); for (const m of [-1, 1]) if (!onSpan(s, x + Math.cos(s.rect.a) * m * s.w / 2, z - Math.sin(s.rect.a) * m * s.w / 2)) g.box(m * s.w / 2, -.45, 0, .22, 1, s.rect.d / n + .12, st); if (k % 4 === 2) { g.box(0, -Y - 2.4, 0, s.w - .2, Y + 2, .8, st) } } g.set(0, 0, 0, 0) }
    else { strip(s, paved && near ? pc : C.road, s.w, 0) }
    if (paved && i % (late ? 4 : 2) === 0 && near && !s.bridge) { const x = s.rect.x + Math.cos(s.rect.a) * (s.w / 2 + .1), z = s.rect.z - Math.sin(s.rect.a) * (s.w / 2 + .1); if (late) { put(town.age > 3 ? 'lamp-4' : 'lamp-3', x, z, s.rect.a, 1, 1, .3); return } g.set(x, H(x, z), z, s.rect.a); g.box(0, 0, 0, .1, 1.5, .1, '#3d322c'); g.box(0, 1.5, 0, .3, .08, .3, '#3d322c'); for (let f = 0; f < 4; f++) g.win(f, 0, 1.6, .1, .2, .28, '#3d322c'); g.box(0, 1.9, 0, .32, .1, .32, '#3d322c'); g.set(0, 0, 0, 0) }
  });
  for (const nd of town.nodes) { if (H(nd.x, nd.z) < .5) continue; const R = nd === town.nodes[0] ? 1.9 : nd.k > 2 ? 1.25 : .95, c = paved && Math.hypot(nd.x, nd.z) < PAVE ? pc : C.road, A = g.ring(nd.x, nd.z, R, 9); for (let i = 0; i < 9; i++) { const a = A[i], b = A[(i + 1) % 9]; g.tri([nd.x, y(nd.x, nd.z) + .012, nd.z], [a[0], y(a[0], a[1]) + .012, a[1]], [b[0], y(b[0], b[1]) + .012, b[1]], c) } }
  if (town.ring) { // art pieces: +x faces out, d runs along the wall
    const [wa, ga, to, gd] = town.ringKind === 3 ? ['ren-wall', 'ren-gate', 'ren-bastion', 5] : town.ringKind === 1 ? ['palisade', 'palisade-gate', 'palisade-tower', 4.4] : ['stone-wall', 'stone-gate', 'stone-tower', 5];
    const gates = new Set(town.ring.filter(R => town.segs.some(s => hit(R, s.rect, 0))));
    if (town.ringKind === 3) { let last = -9; for (const R of [...gates].sort((a, b) => a.i - b.i)) { if (R.i - last < 4) { gates.delete(R); R.open = 1 } else { last = R.i; R.open = 0 } } } // streets too close to the last gate just pass through a gap
    for (const R of town.ring) { if (R.open && town.ringKind === 3 && !gates.has(R)) continue; const a = R.a + Math.PI, v = (R.i * .618 + .1) % 1; if (!gates.has(R)) put(wa, R.x, R.z, a, 1.6, R.d + .15, v); else { put(ga, R.x, R.z, a, 2, gd, v); const rest = (R.d - gd) / 2; if (rest > .4) for (const m of [-1, 1]) { const k = m * (gd / 2 + rest / 2); put(wa, R.x + Math.sin(R.a) * k, R.z + Math.cos(R.a) * k, a, 1.6, rest + .1, v) } }
      if (R.i % 5 === 0 && ![...gates].some(q => Math.hypot(q.x - R.p.x, q.z - R.p.z) < gd * .8)) put(to, R.p.x, R.p.z, a, 2.4, 2.4, v) }
  }
  wallFire = [g.f, g.fc];
  const gm = buf(g.p, g.c); // roads always face up
  infra = mesh(gm, V.two || (V.two = new T3.MeshLambertMaterial({ vertexColors: true, side: T3.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }))); infraW = mesh(buf(g.w), matW, 0); group.add(infra, infraW);
}
function puff(b) { for (let i = 0; i < 6; i++) sm.push({ x: b.x + (Math.random() - .5) * b.w, y: b.y + .3, z: b.z + (Math.random() - .5) * b.d, t: 0, l: 1.1, s: 1.5, up: .9 }) }
V.change = (list) => { let rd2 = 0; for (const c of list) { if (c.k === 'road' || c.k === 'wall') rd2 = 1; if (c.wait) waves.push({ t: c.wait, b: c.b }); else if (c.k === 'gone') dropB(c.b); else if (c.k === 'add' || c.k === 'up') addB(c.b, true) } kindle(true); if (rd2 || town.b.length === 56) { roads(); fires() } hideTrees(); if (!orbit.user) orbit.want = fit(); rd.shadowMap.needsUpdate = true };
let clock = .3; V.time = v => { if (v !== undefined) clock = v; return clock };
const N1c = new T3.Color('#2a3f6e'), DU = new T3.Color('#f08a5a'), tmp = new T3.Color, tmp2 = new T3.Color;
function sky() {
  const a = clock * 6.2832, e = Math.sin(a), day = smooth(-.12, .3, e), dusk = Math.exp(-((e - .06) ** 2) / .03) * .75; tmp.copy(col(C.sky)).lerp(DU, dusk * .55); tmp2.copy(N1c); scene.background.copy(tmp2).lerp(tmp, day);
  const night = 1 - day, A = a * .5 + .5; const el = Math.max(.42, Math.abs(e)); sun.position.set(Math.cos(clock * 6.2832 * .5 + .4) * 90, 40 + el * 75, 60 + Math.sin(a) * 10); sun.color.set('#fff3dc').lerp(DU, dusk * .7).lerp(tmp2.set('#7f9be0'), night); sun.intensity = lerp(1.7, 3.1, day); hemi.intensity = lerp(1.5, 1.55, day); hemi.color.set('#e9f3ff').lerp(tmp2.set('#6d85c9'), night); hemi.groundColor.set(C.grass[0]).lerp(tmp2.set('#1d2740'), night * .7); matW.color.set('#46525c').lerp(tmp2.set('#ffc45a'), smooth(.35, -.02, 0) * 0 + (1 - smooth(-.02, .34, e)));
}
V.frame = (dt, live = 1) => {
  clock = (clock + dt / 260 * (Math.sin(clock * 6.2832) < 0 ? 1.7 : 1)) % 1; sky(); gust += dt;
  for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt / .85; const t = Math.min(1, p.t), s = 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2, k = p.from + (1 - p.from) * Math.max(.01, s); p.o.scale.set(lerp(.8, 1, Math.min(1, t * 2)), k, lerp(.8, 1, Math.min(1, t * 2))); if (t >= 1) { group.remove(p.o); p.o.children.forEach(m => m.geometry.dispose()); pops.splice(i, 1); if (geos.get(p.b) === p.G) { p.G.pop = 0; dirty.add(p.G.s) } } rd.shadowMap.needsUpdate = true }
  if (dirty.size) { for (const i of dirty) bake(i); dirty.clear(); fires() } for (let i = waves.length - 1; i >= 0; i--) if ((waves[i].t -= dt) <= 0) { addB(waves[i].b, true); V.stoke(2); waves.splice(i, 1) }
  if (hearth) { const night = 1 - smooth(-.12, .3, Math.sin(clock * 6.2832)), fl = V.calm ? 1 : .88 + Math.sin(gust * 9) * .06 + Math.sin(gust * 23) * .06; lamp.intensity = (night * 130 + heat * 45) * fl; halo.scale.setScalar((6 + night * 7 + heat * 5) * fl); halo.material.opacity = .22 + night * .5 + heat * .25 }
  sp = sp.filter(p => (p.t += dt) < p.l); sp.forEach((p, i) => { p.vy -= dt * 4.5; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; D3.position.set(p.x, p.y, p.z); D3.rotation.set(p.t * 9, i, 0); D3.scale.setScalar(1.3 * (1 - p.t / p.l) + .05); D3.updateMatrix(); sparks.setMatrixAt(i, D3.matrix) }); sparks.count = sp.length; sparks.instanceMatrix.needsUpdate = true;
  for (const s of sails) s.m.rotation.z += dt * .7;
  // people
  const want = Math.min(80, Math.floor(town.b.length * .55) + 3); while (wk.length < want) { const s = pick(Math.random, town.segs.filter(s => !shut.has(s))); wk.push({ s, d: 1, t: Math.random(), v: .8 + Math.random() * .6, o: (Math.random() - .5) * .9, r: Math.random() * 6 }) }
  wk.forEach((w, i) => { w.t += dt * w.v / w.s.rect.d; if (w.t >= 1) { const at = w.d > 0 ? w.s.q : w.s.p, L = town.segs.filter(s => (s.p === at || s.q === at) && s !== w.s && !shut.has(s)), n = L.length ? pick(Math.random, L) : w.s; w.d = n.p === at ? 1 : -1; w.s = n; w.t = 0 } const p = town.nodes[w.s.p], q = town.nodes[w.s.q], t = w.d > 0 ? w.t : 1 - w.t, a = w.s.rect.a; let x = lerp(p.x, q.x, t) + Math.cos(a) * w.o, z = lerp(p.z, q.z, t) - Math.sin(a) * w.o; const near = Math.hypot(x, z); if (hearth && near < 2.3) { const f = 2.3 / (near || 1); x = near ? x * f : 2.3; z *= f } let y = town.h(x, z); if (w.s.bridge) y = lerp(town.h(p.x, p.z), town.h(q.x, q.z), t) + Math.sin(t * Math.PI) * 1.1; D3.position.set(x, y + .14 + Math.abs(Math.sin(gust * 7 * w.v + w.r)) * .07, z); D3.rotation.set(0, 0, 0); D3.scale.setScalar(1.15); D3.updateMatrix(); walkers.setMatrixAt(i, D3.matrix) }); walkers.count = wk.length; walkers.instanceMatrix.needsUpdate = true;
  // smoke
  if (live && Math.random() < dt * 9) { const G = pick(Math.random, [...geos.values()].filter(g => g.smoke.length)); if (G && sm.length < 55) { const q = pick(Math.random, G.smoke); sm.push({ x: q[0], y: q[1], z: q[2], t: 0, l: 4.5, s: 1, up: 1 }) } }
  sm = sm.filter(p => (p.t += dt) < p.l); sm.slice(0, 60).forEach((p, i) => { const k = p.t / p.l; D3.position.set(p.x + k * p.up * 1.6, p.y + k * p.up * 3.2, p.z + k * .6); D3.rotation.set(k * 2, i, 0); D3.scale.setScalar(p.s * Math.sin(Math.min(1, k * 1.15 + .12) * Math.PI) * .95 + .01); D3.updateMatrix(); smoke.setMatrixAt(i, D3.matrix) }); smoke.count = Math.min(60, sm.length); smoke.instanceMatrix.needsUpdate = true;
  for (const b of boats) { b.position.y = -.05 + Math.sin(gust * 1.3 + b.userData.p) * .07; b.rotation.z = Math.sin(gust + b.userData.p) * .05 }
  sail(dt);
  if ((shadowT += dt) > .6) { shadowT = 0; rd.shadowMap.needsUpdate = true }
  if (film) { shoot(dt); rd.render(scene, cam); return }
  const O = orbit; if (gust - (O.last || -9) > 6 && !V.calm) O.az += dt * .025; O.dist += (O.want - O.dist) * Math.min(1, dt * 2.5); const y = town.h(O.tx, O.tz); O.ty += (Math.max(0, y) - O.ty) * Math.min(1, dt * 3); cam.position.set(O.tx + Math.sin(O.az) * Math.sin(O.pol) * O.dist, O.ty + Math.cos(O.pol) * O.dist, O.tz + Math.cos(O.az) * Math.sin(O.pol) * O.dist); cam.lookAt(O.tx, O.ty + 1, O.tz); rd.render(scene, cam);
};
// ---- ships and caravans. V.fleet(n) is how many are at home; more or fewer than last time and one is seen coming or going
let fleet = [], lanes = null, home = 0;
const vessel = () => { const g = new Geo, id = lanes.sea ? town.age > 3 ? 'steamship' : 'galleon' : 'coach', P = ART.list[id]; ART.draw(id, g, { x: 0, y: 0, z: 0, a: 0, w: P.w, d: P.d, lo: 0, v: .2 + fleet.length * .23 }, site, () => 0); const m = mesh(buf(g.p, g.c), mat); if (!lanes.sea) m.scale.setScalar(1.15); group.add(m); return m };
// where they wait and the way out of the picture: open water if a ship can get anywhere, otherwise the longest road
function findLanes() {
  const R = town.rad, H = town.h, wet = (x, z, k = 2.2) => { for (let a = 0; a < 6; a += 1.05) if (H(x + Math.cos(a) * k, z + Math.sin(a) * k) > -.7) return false; return true }, bridges = town.segs.filter(s => s.bridge); let best = null, bk = 1e9;
  for (let x = -R; x < R; x += 3) for (let z = -R; z < R; z += 3) { const d = Math.hypot(x, z); if (d > R - 6 || d > bk || !wet(x, z)) continue; for (let i = 0; i < 24; i++) { const a = i * .2618, sx = Math.sin(a), sz = Math.cos(a); let L = 0; while (L < R * 2 && Math.hypot(x + sx * (L + 1.5), z + sz * (L + 1.5)) < R - 1 && wet(x + sx * (L + 1.5), z + sz * (L + 1.5), 1.6)) L += 1.5; const out = Math.hypot(x + sx * L, z + sz * L) > R - 5; if (L < 9 && !out || L < 5) continue; if (bridges.some(s => hit({ x: x + sx * L / 2, z: z + sz * L / 2, a, w: 3, d: L }, s.rect, 0))) continue; const k = d - Math.min(L, 40) * .25 - (out ? 8 : 0); if (k < bk) { bk = k; best = { sea: 1, pts: [[x, z], [x + sx * L, z + sz * L]] } } } }
  if (best) return best; const from = new Map([[0, null]]), Q = [0]; let far = 0; for (let q = 0; q < Q.length; q++) for (const s of town.segs) { const m = s.p === Q[q] ? s.q : s.q === Q[q] ? s.p : -1; if (m < 0 || from.has(m) || s.w < 1.3 || shut.has(s)) continue; from.set(m, Q[q]); Q.push(m); if (Math.hypot(town.nodes[m].x, town.nodes[m].z) > Math.hypot(town.nodes[far].x, town.nodes[far].z)) far = m }
  const P = []; for (let n = far; n !== null; n = from.get(n)) P.unshift([town.nodes[n].x, town.nodes[n].z]); return P.length > 2 ? { pts: P.slice(1) } : null;
}
const along = (P, d) => { for (let i = 1; i < P.length; i++) { const L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= L || i === P.length - 1) { const t = Math.min(1, d / L); return [lerp(P[i - 1][0], P[i][0], t), lerp(P[i - 1][1], P[i][1], t), Math.atan2(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])] } d -= L } return [P[0][0], P[0][1], 0] };
V.fleet = (n, quiet) => { lanes ??= findLanes(); if (!lanes || n === home) return; const len = lanes.pts.reduce((a, p, i, P) => i ? a + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0, 0); lanes.len = len; while (home < n) { fleet.push({ m: vessel(), slot: home, d: quiet ? 0 : len, to: 0 }); home++ } while (home > n) { home--; const f = fleet.filter(f => f.to === 0).pop(); if (f) f.to = len } };
V.refit = () => { for (const f of fleet) { group.remove(f.m); f.m.geometry.dispose() } fleet = []; const n = home; home = 0; V.fleet(n, true) }; // new ships for a new age
V.sea = () => (lanes ??= findLanes() || false) && !!lanes.sea;
function sail(dt) {
  for (let i = fleet.length - 1; i >= 0; i--) { const f = fleet[i], go = f.to - f.d, v = Math.min(Math.abs(go), dt * (lanes.sea ? 3.2 : 2.6)); f.d += Math.sign(go) * v; if (f.to > 0 && f.d >= f.to - .01) { group.remove(f.m); f.m.geometry.dispose(); fleet.splice(i, 1); continue }
    const [x, z, a] = along(lanes.pts, f.d), side = (f.slot - .5) * (lanes.sea ? 5.4 : 1.1) * Math.max(0, 1 - f.d / 9), k = smooth(0, 6, lanes.len - f.d); f.m.scale.setScalar(Math.max(.01, k) * (lanes.sea ? 1 : 1.15)); f.turn = f.turn === undefined ? a : f.turn; const want = go < -.05 ? a + Math.PI : a, df = Math.atan2(Math.sin(want - f.turn), Math.cos(want - f.turn)); f.turn += df * Math.min(1, dt * 1.6);
    f.m.position.set(x + Math.cos(a) * side, lanes.sea ? .1 + Math.sin(gust * 1.1 + f.slot) * .08 : town.h(x, z) + .15, z - Math.sin(a) * side); f.m.rotation.set(0, f.turn, lanes.sea ? Math.sin(gust * .8 + f.slot * 2) * .035 : 0) }
}
// ---- the railway: rails laid along the streets, and trains on them. V.rail(way) lays the line (see rail() in town.js), V.trains puts the trains on it
let track = null, line = null, cars = [], railDraw = null; const CARS = ['engine-1', 'coal-wagon', 'carriage', 'van'], SCALE = .72, GAP = 3.05;
V.rail = way => {
  if (track) { group.remove(track); track.geometry.dispose(); track = null } line = way; if (!way) { for (const c of cars) { group.remove(c.m); c.m.geometry.dispose() } cars = []; return }
  const g = new Geo, P = way.pts, L = P.length, side = i => { const a = P[Math.max(0, i - 1)], b = P[Math.min(L - 1, i + 1)], x = b[0] - a[0], z = b[2] - a[2], d = Math.hypot(x, z) || 1; return [z / d, -x / d] };
  for (let i = 0; i < L; i++) { const [nx, nz] = side(i), p = P[i], y = p[1] + .2; if (i % 1 === 0) { g.set(p[0], y, p[2], Math.atan2(-nz, nx) + Math.PI / 2); g.box(0, -.02, 0, .2, .04, 1.25, '#5a4636'); g.set(0, 0, 0, 0) }
    if (i) { const q = P[i - 1], [mx, mz] = side(i - 1), Y = q[1] + .2; for (const m of [-1, 1]) { const f = (r, n, y0, k, h) => [r[0] + n[0] * (m * .37 + k), y0 + h, r[2] + n[1] * (m * .37 + k)]; g.quad(f(q, [mx, mz], Y, -.05, .09), f(p, [nx, nz], y, -.05, .09), f(p, [nx, nz], y, .05, .09), f(q, [mx, mz], Y, .05, .09), '#aeb6bd') } } }
  track = mesh(buf(g.p, g.c), V.two, 0); group.add(track);
};
const spot = d => { const L = line.len, P = line.pts; let a = 0, b = L.length - 1; d = clamp(d, 0, line.total); while (b - a > 1) { const m = a + b >> 1; if (L[m] > d) b = m; else a = m } const t = L[b] > L[a] ? (d - L[a]) / (L[b] - L[a]) : 0; return [lerp(P[a][0], P[b][0], t), lerp(P[a][1], P[b][1], t) + .3, lerp(P[a][2], P[b][2], t)] };
// s: metres along the line, dir: which way. A second train runs the same line from the other end
V.trains = (s, dir, n) => {
  if (!line || line.total < 4) return; while (cars.length < n * CARS.length) { const k = cars.length, id = k === 4 ? 'engine-2' : CARS[k % 4], P = ART.list[id], g = new Geo; ART.draw(id, g, { x: 0, y: 0, z: 0, a: 0, w: P.w, d: P.d, lo: 0, v: .3 + k * .13 }, site, () => 0); const m = mesh(buf(g.p, g.c), mat); m.scale.setScalar(SCALE); group.add(m); cars.push({ m, k }) }
  const half = Math.min(GAP * 1.5, line.total / 2); for (const c of cars) { const two = c.k > 3, S = clamp(two ? line.total - s : s, half, line.total - half) + (1.5 - c.k % 4) * GAP * (two ? -1 : 1), a = spot(S - .9), b = spot(S + .9), p = c.m.position; p.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); const dx = b[0] - a[0], dz = b[2] - a[2]; if (dx * dx + dz * dz > .01) c.m.rotation.set(-Math.atan2(b[1] - a[1], Math.hypot(dx, dz)), Math.atan2(dx, dz) + (two ? Math.PI : 0), 0, 'YXZ'); if (two) c.m.rotation.x *= -1;
    if (c.k % 4 === 0) { c.at = p; if (Math.random() < .12 && sm.length < 55) sm.push({ x: p.x, y: p.y + 1.7, z: p.z, t: 0, l: 2.2, s: .8, up: .7 }) } }
};
// a seat at the front of the first train
function ride() {
  if (!line || cars.length < 4 || line.total < 25) return null; const A = new T3.Vector3; let yaw, back = 1; return { l: 20, at: () => { const e = cars[0].m, p = e.position, c = cars[3].m.position, dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz) || 1, a = Math.atan2(dx, dz); yaw = yaw === undefined ? a : yaw + Math.atan2(Math.sin(a - yaw), Math.cos(a - yaw)) * .1; const x = c.x - Math.sin(yaw) * 4.6, z = c.z - Math.cos(yaw) * 4.6; cam.position.set(x, Math.max(ground(x, z), c.y) + 5.2, z); A.set(p.x + Math.sin(yaw) * 7, p.y + 1.2, p.z + Math.cos(yaw) * 7); cam.lookAt(A) } };
}
// ---- the floating camera: a run of shots, each { l: seconds, at(t from 0 to 1): puts the camera }, with a fade between
let film = null; const AIM = new T3.Vector3;
V.filmTo = k => { if (film) { film.n = k; film.t = 1e9 } }; // jump to a shot, for testing
V.fly = on => { film = on ? { n: 0, t: 0, shot: null } : null; cam.near = on ? .4 : 5; cam.fov = on ? 46 : 30; cam.updateProjectionMatrix(); orbit.last = gust };
const ground = (x, z) => Math.max(0, town.h(x, z)), glide = t => t * .8 + smooth(0, 1, t) * .2;
function shoot(dt) {
  const F = film; if (!F.shot || F.town !== town || F.t >= F.shot.l) { F.town = town; F.t = 0; F.shot = (line ? [drift, ride, circle, street, ride, circle] : [drift, street, circle, street, circle, street])[F.n++ % 6]() || circle() }
  F.t += dt; const { l, at } = F.shot; at(glide(Math.min(1, F.t / l))); if (V.onFade) V.onFade(Math.max(1 - smooth(0, .9, F.t), smooth(l - .8, l - .05, F.t)).toFixed(3));
}
// down a street, just over people's heads
function street() {
  let best = null, bl = 0; for (let t = 0; t < 40; t++) {
    let at = 1 + Math.floor(Math.random() * (town.nodes.length - 1)), a = Math.random() * 6.283, L = 0; if (!town.nodes[at]) break; const P = [town.nodes[at]], seen = new Set([0, at]);
    while (L < 46) { let s1, sc = .35; for (const s of town.segs) { if (s.p !== at && s.q !== at || s.w < 1.5 || shut.has(s)) continue; const to = s.p === at ? s.q : s.p; if (seen.has(to) || town.ring && town.ring.some(r => hit(s.rect, r, .1))) continue; const n = town.nodes[to], c = P.length < 2 ? Math.random() + .4 : Math.cos(Math.atan2(n.x - P[P.length - 1].x, n.z - P[P.length - 1].z) - a); if (c > sc) { sc = c; s1 = { s, to, n } } } if (!s1) break; const p = P[P.length - 1]; a = Math.atan2(s1.n.x - p.x, s1.n.z - p.z); L += s1.s.rect.d; P.push(s1.n); seen.add(s1.to); at = s1.to }
    const near = P.reduce((k, p) => k + Math.hypot(p.x, p.z), 0) / P.length, k = L - near * .4; if (L > 18 && k > bl) { bl = k; best = P }
  }
  if (!best) return null; const Q = []; let left = 0; for (let i = 1; i < best.length; i++) { const p = best[i - 1], q = best[i], D = Math.hypot(q.x - p.x, q.z - p.z); let d = left; for (; d < D; d += .5) Q.push([lerp(p.x, q.x, d / D), 0, lerp(p.z, q.z, d / D)]); left = d - D }
  for (const q of Q) q[1] = Math.max(.9, town.h(q[0], q[2])); const N = Q.length, soft = (i, w, k) => { let s = 0, n = 0; for (let j = Math.floor(i - w); j <= Math.ceil(i + w); j++) { const g = Math.max(0, w + 1 - Math.abs(j - i)); s += Q[clamp(j, 0, N - 1)][k] * g; n += g } return s / n };
  const up = 2.5 + Math.random() * .8; return { l: N * .5 / 2.3, at: t => { const i = t * (N - 1 - 14), j = i + 14; cam.position.set(soft(i, 4, 0), soft(i, 8, 1) + up, soft(i, 4, 2)); AIM.set(soft(j, 9, 0), soft(j, 9, 1) + up - .1, soft(j, 9, 2)); cam.lookAt(AIM) } };
}
// slowly round something worth seeing
let seenB = [];
function circle() {
  const L = town.b.filter(b => 'mwxv'.includes(b.kind[0]) && !seenB.includes(b)), b = Math.random() < .15 || !L.length ? { x: 0, z: 0, y: ground(0, 0), w: 4, d: 4 } : pick(Math.random, L); seenB.push(b); if (seenB.length > 6 || !L.length) seenB = seenB.slice(-2);
  const R = 13 + Math.max(b.w, b.d) * .9, dir = Math.random() < .5 ? -1 : 1, up = 8 + Math.max(b.w, b.d) * .35, tall = town.b.filter(o => o !== b && 'mwt'.includes(o.kind[0])); let a0 = 0, low = 1e9;
  for (let i = 0; i < 16; i++) { const a = i * .393 + Math.random() * .2; let bad = 0; for (let j = 0; j <= 8; j++) { const x = b.x + Math.sin(a + dir * j * .14) * R, z = b.z + Math.cos(a + dir * j * .14) * R; bad += Math.max(0, ground(x, z) - b.y); for (const o of tall) if (Math.hypot(o.x - x, o.z - z) < Math.max(o.w, o.d) * .7 + 2) bad += 5 } if (bad < low) { low = bad; a0 = a } }
  const top = low > 4 ? 7 : 0; return { l: 15, at: t => { const a = a0 + dir * t * 1.12, r = R * (1.06 - t * .12); cam.position.set(b.x + Math.sin(a) * r, b.y + up + top + (1 - t) * 3, b.z + Math.cos(a) * r); cam.lookAt(b.x, b.y + 2.4, b.z) } };
}
// in over the rooftops from the fields
function drift() {
  const a = Math.random() * 6.283, R = Math.min(town.rad * .75, town.size + 16), sx = Math.sin(a), sz = Math.cos(a), off = (Math.random() - .5) * .5; return { l: 17, at: t => { const r = lerp(R, 6, t), y = lerp(22, 13, smooth(0, 1, t)); cam.position.set(sx * r + sz * off * r, ground(0, 0) + y, sz * r - sx * off * r); cam.lookAt(-sx * lerp(0, 16, t), ground(0, 0) + lerp(2, 3, t), -sz * lerp(0, 16, t)) } };
}
V.size = (w, h) => { rd.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (town && !orbit.user) orbit.want = fit() };
V.snap = (w = 360, h = 270) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const s = rd.domElement, k = Math.max(w / s.width, h / s.height); rd.render(scene, cam); c.getContext('2d').drawImage(s, (w - s.width * k) / 2, (h - s.height * k) / 2, s.width * k, s.height * k); return c.toDataURL('image/jpeg', .78) };
V.orbit = orbit; V.info = () => ({ calls: rd.info.render.calls, tris: rd.info.render.triangles, at: cam.position.toArray() });
function controls(el) {
  const P = new Map; let moved = 0, d0 = 0, mx = 0, my = 0; const two = () => { const [a, b] = [...P.values()]; return [Math.hypot(a.x - b.x, a.y - b.y), (a.x + b.x) / 2, (a.y + b.y) / 2] };
  const pan = (dx, dy) => { const k = orbit.dist * .00125, c = Math.cos(orbit.az), s = Math.sin(orbit.az); orbit.tx = clamp(orbit.tx - (dx * c + dy * s * 1.3) * k, -town.rad * .75, town.rad * .75); orbit.tz = clamp(orbit.tz - (-dx * s + dy * c * 1.3) * k, -town.rad * .75, town.rad * .75) };
  el.addEventListener('pointerdown', e => { if (film) { V.onLand(); return } el.setPointerCapture(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (P.size === 1) moved = 0; if (P.size === 2) [d0, mx, my] = two(); orbit.last = gust });
  el.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy); orbit.last = gust; if (P.size === 1) { if (e.shiftKey || e.buttons === 2) pan(dx, dy); else { orbit.az -= dx * .007; orbit.pol = clamp(orbit.pol - dy * .005, .35, 1.36) } } else if (P.size === 2) { const [d, x, y] = two(); zoom(d0 / d); pan(x - mx, y - my); d0 = d; mx = x; my = y } });
  const up = e => { if (P.size === 1 && moved < 9 && e.type === 'pointerup' && V.onTap) { const r = el.getBoundingClientRect(); V.onTap(hitB(e.clientX - r.left, e.clientY - r.top, r)) } P.delete(e.pointerId); if (P.size === 2) [d0, mx, my] = two() }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('contextmenu', e => e.preventDefault());
  const zoom = k => { orbit.user = 1; orbit.want = clamp(orbit.want * k, 22, 330); orbit.dist = lerp(orbit.dist, orbit.want, .7) }; el.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(e.deltaY * .0012)); orbit.last = gust }, { passive: false });
}
function hitB(x, y, r) { let best, bd = 34; const v = new T3.Vector3; for (const b of town.b) { v.set(b.x, b.y + 1.4, b.z).project(cam); const sx = (v.x + 1) / 2 * r.width, sy = (1 - v.y) / 2 * r.height, d = Math.hypot(sx - x, sy - y); if (d < bd) { bd = d; best = { b, x: sx, y: sy } } } if (hearth) { v.set(0, hearth.y + 1.3, 0).project(cam); const sx = (v.x + 1) / 2 * r.width, sy = (1 - v.y) / 2 * r.height, d = Math.hypot(sx - x, sy - y); if (d < 44 && d < bd + 16) best = { b: hearth, x: sx, y: sy } } return best }
}
