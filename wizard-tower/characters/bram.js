/* Bram, the hero, as he is drawn on his character sheet (bram-character-sheet.png).

   The same dwarf as on the island, a little refined. Both arms are alike now, each with a shoulder, an elbow and a wrist, so they hang straight
   down when his hands are empty. The dwarf of ../index.html has his right arm built into the body, bent round the axe, and the films made so far use him.

     import { bram, PAINT } from './bram.js'
     const b = bram(); scene.add(b.group)            he is 1.11 high, faces +z and stands at the middle
     b.pose({ armR: { up: 2.4, hand: 'open' }, face: { smile: 1 } })

   A pose names only what differs from standing still. Angles are in radians, places in his own units: feet at 0, crown at 5.4, his left is +x.
     lean, twist, sway, hip      the upper body: forwards, round, sideways, and lifted (his legs come along) or lowered
     nod, turn, tilt             the head, down, to his left, sideways
     legL, legR                  each leg, forwards; stepL, stepR: [forwards, up] moves the whole leg as well
     armL, armR                  { up, out, roll, bend, side } forwards, away from the body, round itself, at the elbow, and the forearm sideways, or
                                 { to: [x, y, z], elbow: [x, y, z] } the place of the palm, as if he stood upright, and the way the elbow points, or
                                 { grip: [x, y, z], along: [x, y, z], elbow } his closed hand round a bar: a place on it and the way it runs, thumb first, however he leans;
                                 hand: rest | open | fist | grip | point | thumb; palm and fingers: the ways they face, for example [0, 1, 0] is up, or wrist: [x, y, z]
     face                        { brow: -1 worried to 1 cross, up, lift: 1 or -1 for only his left or right brow, shut, lid, wide, wink: 1 or -1, gaze: [x, y],
                                 glad: 1 for laughing eyes, smile: -1 to 1, mouth: a name out of MOUTH_NAMES, open: 0 to 1, how far his beard goes down for it }
     axe                         'hand' | 'ground' | 'back'; slide moves it along his hand, axeTurn turns it round its handle, or
                                 { at: [x, y, z], up, edge, on: [right, left], elbow } in both hands: where his right hand is, the ways its head and its edge point,
                                 and where on the handle his hands are, counted from its middle; true leaves it where it is
     hammer: 'hand'              the big one from his forge, in his right hand or, with: 'L', in his left one
     lamp                        'handL' | 'handR'; swing: how far it swings
     bare, empty                 true leaves the bedroll with its strap, or the small hammer on his belt, off
   b.keep() remembers how he stands, and b.pose(o, .3) is three tenths of the way from there to o.
   FACES and POSES at the end are the ones on his sheet, and stride() makes him walk. */
import * as THREE from 'three'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), { lerp, clamp } = THREE.MathUtils, { sin, cos, max, min, abs, PI } = Math
const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V(1, 1, 1))

/* His colours. Every square of a block is a shade lighter or darker than these. */
export const PAINT = {
  tunic: '#a85c4b', sleeve: '#bb705b', seam: '#8a4839', hem: '#565766',
  skin: '#ee9068', light: '#f6c596', nose: '#e2604f',
  beard1: '#cfd8df', beard2: '#949eae', beard3: '#6a7284', beard4: '#383d4c', brow: '#343947',
  leather: '#4a372e', dark: '#33272a', boot: '#6e4a35', steel: '#b4c9da', iron: '#3c475c', wood: '#7f5036', roll: '#5b4132', tie: '#6f8a6c'
}
const P = PAINT, FINGER = '#f59f76', LID = '#de8059', INK = '#231b20', MOUTH = '#5a2024', TEETH = '#fff4e6', TONGUE = '#d8574c', GLOW = '#ffb545'
/* What a thing is made of, for a renderer that can show it: 0 cloth, hair and leather, 1 metal, 2 eyes, 3 lamp glass, 4 skin. */
const STUFF = { [P.steel]: 1, '#93a9bc': 1, [P.iron]: 1, [INK]: 2, '#ffffff': 2, [GLOW]: 3, [P.skin]: 4, [P.light]: 4, [FINGER]: 4, [P.nose]: 4, [LID]: 4 }
export const matt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, flatShading: true }); matt.name = 'bram'

/* ---------- blocks ---------- */
export function loft(rings) { // rings of points, one above the other, become a closed form
  const p = [], n = rings[0].length, tri = (...v) => v.forEach(q => p.push(q.x, q.y, q.z)), cap = (r, up) => { const m = r.reduce((s, q) => s.add(q), V()).divideScalar(n); r.forEach((q, j) => up ? tri(m, q, r[(j + 1) % n]) : tri(m, r[(j + 1) % n], q)) }
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < n; j++) { const a = rings[i][j], b = rings[i][(j + 1) % n], c = rings[i + 1][(j + 1) % n], d = rings[i + 1][j]; if (a.distanceToSquared(b) > 1e-9) tri(a, b, c); if (c.distanceToSquared(d) > 1e-9) tri(a, c, d) }
  cap(rings[0], false); cap(rings.at(-1), true); return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
}
const ring = (r, y, n, turn = 0) => Array.from({ length: n }, (_, j) => { const a = turn + j / n * PI * 2; return V(sin(a) * r, y, cos(a) * r) })
const lathe = (rows, n, turn) => loft(rows.map(([r, y]) => ring(r, y, n, turn)))
const cut = v => max(1, Math.round(v / .42)) // blocks are cut into squares, for the pixel look

export class Blocks {
  pos = []; col = []; stuff = []; parts = []
  constructor(seed = 7) { this.seed = seed }
  dice(a = 0, b = 1) { this.seed = this.seed * 16807 % 2147483647; return a + (b - a) * this.seed / 2147483647 }
  put(geo, c, m, { vary = .025, quads = false } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (m) g.applyMatrix4(m); const p = g.attributes.position.array, t = new THREE.Color(), step = min(vary, .24 * t.set(c).getHSL({}).l) // a dark colour changes less, or it would turn black
    for (let i = 0; i < p.length; i += 9) { if (!quads || i % 18 === 0) t.set(c).offsetHSL(0, 0, this.dice(-step, step)); for (let k = 0; k < 3; k++) this.col.push(t.r, t.g, t.b); this.stuff.push(STUFF[c] || 0) }
    this.parts.push([this.pos.length / 3, p.length / 3, c]); for (const v of p) this.pos.push(v); return this
  }
  box(c, w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, { vary, top, m } = {}) { // top: [how much of its width, how much of its depth] is left at the upper end
    const g = new THREE.BoxGeometry(w, h, d, cut(w), cut(h), cut(d)), p = g.attributes.position; if (top) for (let i = 0; i < p.count; i++) { const k = p.getY(i) / h + .5; p.setX(i, p.getX(i) * lerp(1, top[0], k)); p.setZ(i, p.getZ(i) * lerp(1, top[1], k)) }
    const o = at(x, y, z, rx, ry, rz); return this.put(g, c, m ? o.premultiply(m) : o, { vary, quads: true })
  }
  beam(c, a, b, w, d, o) { const p = V(...a), q = V(...b), m = new THREE.Matrix4().lookAt(q, p, abs(q.y - p.y) > .95 * p.distanceTo(q) ? V(0, 0, 1) : V(0, 1, 0)), l = p.distanceTo(q); return this.put(new THREE.BoxGeometry(w, d, l, cut(w), cut(d), cut(l)), c, m.setPosition(p.lerp(q, .5)), { quads: true, ...o }) } // from a to b
  gem(c, pts, z0, z1, z2, k = .5, vary) { // a flat outline, counter-clockwise, that swells towards a smaller front
    pts = pts.flatMap((q, i) => { const e = pts[(i + 1) % pts.length]; return [q, [(q[0] + e[0]) / 2, (q[1] + e[1]) / 2]] }); const n = pts.length, cx = pts.reduce((a, q) => a + q[0], 0) / n, cy = pts.reduce((a, q) => a + q[1], 0) / n
    return this.put(loft([pts.map(q => V(q[0], q[1], z0)), pts.map(q => V(q[0], q[1], z1)), pts.map(q => V(cx + (q[0] - cx) * k, cy + (q[1] - cy) * k, z2))]), c, null, { vary })
  }
  slab(c, pts, z, depth, o) { return this.put(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth, bevelEnabled: false }), c, at(0, 0, z), { vary: .012, ...o }) } // an outline, cut out of a board
  band(c, x, w, rows, q) { for (let i = 1; i < rows.length; i++) this.put(loft([rows[i], rows[i - 1]].map(([y, z]) => { const m = x(y), [f, b] = q > 0 ? [z, z - .16] : [-z + .16, -z]; return [V(m - w / 2, y, f), V(m + w / 2, y, f), V(m + w / 2, y, b), V(m - w / 2, y, b)] })), c, null, { vary: .022 }); return this } // a strap that lies flat on his front (q 1) or his back (-1): rows of height and depth, from the top down
  mesh(x = 0, y = 0, z = 0) {
    for (let i = 0; i < this.pos.length; i += 3) { this.pos[i] -= x; this.pos[i + 1] -= y; this.pos[i + 2] -= z }
    const f = a => new THREE.Float32BufferAttribute(a, 3), g = new THREE.BufferGeometry().setAttribute('position', f(this.pos)).setAttribute('color', f(this.col)); g.computeVertexNormals(); const m = new THREE.Mesh(g, matt); m.castShadow = m.receiveShadow = true; m.userData.stuff = this.stuff; m.userData.parts = this.parts; return m
  }
}
const flip = pts => pts.map(([x, y]) => [-x, y]).reverse()

/* ---------- mouths ---------- outlines round (0, 0): [the dark inside, the teeth, the tongue, the lower lip] */
const MOUTHS = {
  grin: [[[-.38, .12], [-.32, -.07], [-.18, -.17], [.18, -.17], [.32, -.07], [.38, .12]], [[-.35, .12], [-.325, .03], [.325, .03], [.35, .12]], [[-.17, -.17], [-.12, -.08], [.12, -.08], [.17, -.17]]],
  laugh: [[[-.40, .16], [-.36, -.10], [-.20, -.27], [.20, -.27], [.36, -.10], [.40, .16]], [[-.37, .16], [-.35, .05], [.35, .05], [.37, .16]], [[-.20, -.27], [-.15, -.12], [.15, -.12], [.20, -.27]]],
  oh: [[[-.12, .19], [-.20, .10], [-.20, -.12], [-.12, -.22], [.12, -.22], [.20, -.12], [.20, .10], [.12, .19]], [], [[-.12, -.22], [-.14, -.14], [-.07, -.09], [.07, -.09], [.14, -.14], [.12, -.22]]],
  sad: [[[-.32, -.17], [.32, -.17], [.17, .09], [-.17, .09]], [], [], [[-.215, -.17], [.215, -.17], [.105, -.015], [-.105, -.015]]],
  shout: [[[-.24, .16], [-.36, -.02], [-.32, -.24], [.32, -.24], [.36, -.02], [.24, .16]], [[-.24, .16], [-.29, .07], [.29, .07], [.24, .16]], [[-.19, -.24], [-.14, -.11], [.14, -.11], [.19, -.24]]],
  talk: [[[-.20, .08], [-.23, -.03], [-.14, -.12], [.14, -.12], [.23, -.03], [.20, .08]], [[-.19, .08], [-.21, .02], [.21, .02], [.19, .08]]],
  teeth: [[[-.31, .09], [-.31, -.10], [.31, -.10], [.31, .09]], [[-.28, .065], [-.28, -.075], [.28, -.075], [.28, .065]]]
}
const DROP = { grin: .20, laugh: .32, oh: .24, sad: .22, shout: .30, talk: .17, teeth: .14 } // how far his beard goes down for it
export const MOUTH_NAMES = Object.keys(MOUTHS)

/* ---------- hands ----------
   Drawn at the wrist, fingers down, the palm towards the body (s: 1 his left hand, -1 his right one) and the thumb in front. */
const HANDS = {
  rest: { curl: [.20, .24, .28, .32], more: .34, thumb: [.42, .30] }, open: { curl: [.02, 0, 0, .02], more: .04, spread: .13, thumb: [1.02, 0] },
  point: { curl: [0, 1.5, 1.5, 1.5], more: 1.45, first: .06, thumb: [.55, .75] }, thumb: { curl: [1.5, 1.5, 1.5, 1.5], more: 1.45, thumb: [1.55, 0] }
}
function hand(B, s, name) {
  if (name === 'fist' || name === 'grip') { // four fingers round something thick, or round nothing
    const w = name === 'grip' ? .74 : .62, x = -s * (w / 2 - .20); B.box(P.skin, .34, .30, .72, 0, -.13, 0); for (let i = 0; i < 4; i++) B.box(i % 2 ? P.skin : FINGER, w - .02 * (i % 3), .50, .185, x, -.36, .282 - i * .188)
    return B.box(P.light, .24, .40, .20, -s * (w - .22), -.30, .36, .25, 0, -s * .55) }
  const h = HANDS[name]; B.box(P.skin, .36, .40, .72, 0, -.18, 0)
  for (let i = 0; i < 4; i++) { const c = i % 2 ? P.skin : FINGER, long = [.21, .235, .225, .19][i], more = i === 0 && h.first !== undefined ? h.first : h.more, m = at(-s * .02, -.36, .272 - i * .181, -(1.5 - i) * (h.spread || .015), 0, -s * h.curl[i]); B.box(c, .235, long + .03, .166, 0, -long / 2, 0, 0, 0, 0, { m }); m.multiply(at(0, -long, 0, 0, 0, -s * more)); B.box(c, .215, long * .92, .158, 0, -long * .43, 0, 0, 0, 0, { m }) }
  const [out, over] = h.thumb, m = at(-s * .05, -.10, .30, 0, 0, -s * over).multiply(at(0, 0, 0, -out)); B.box(P.light, .23, .26, .22, 0, -.11, 0, 0, 0, 0, { m }); m.multiply(at(0, -.22, 0, out * .22)); return B.box(P.light, .21, .20, .20, 0, -.09, 0, 0, 0, 0, { m })
}

/* ---------- things he carries ---------- */
export function axeMesh() { // the handle stands upright; its middle, where he holds it, is at 0
  const X = new Blocks(11), y0 = 3.05; X.box('#865639', .30, 6.21, .30, 0, 3.105 - y0, 0, 0, 0, 0, { vary: .022 })
  X.box(P.dark, .33, .16, .33, 0, .06 - y0, 0); for (const y of [4.5, 4.67]) X.box(P.steel, .38, .1, .38, 0, y - y0, 0)
  X.box(P.iron, .42, .22, .44, 0, 5.06 - y0, 0); X.box(P.iron, .68, .76, .56, 0, 5.54 - y0, 0); for (const z of [-1, 1]) X.box(P.steel, .19, .19, .07, 0, 5.54 - y0, z * .29, 0, 0, PI / 4)
  const y = 5.54 - y0, q = pts => pts.map(([a, b]) => [a + 1.43, b - 5.54 + y]) // the blade was drawn beside a leaning handle
  X.slab(P.iron, q([[-2.72, 6.25], [-2.88, 5.8], [-2.92, 5.35], [-2.85, 4.85], [-2.62, 4.35], [-2.36, 4.85], [-2.32, 5.2], [-1.75, 5.32], [-1.75, 5.8], [-2.32, 5.82], [-2.4, 6.0]]), -.1, .2)
  X.slab(P.steel, q([[-2.72, 6.28], [-3.02, 5.85], [-3.08, 5.33], [-3.0, 4.8], [-2.62, 4.3], [-2.72, 4.9], [-2.8, 5.35], [-2.73, 5.85]]), -.12, .24); return X.mesh()
}
export function hammerMesh() { const X = new Blocks(5); X.box(P.wood, .22, 1.9, .22, 0, .62, 0); X.box(P.dark, .25, .44, .25, 0, -.13, 0); X.box(P.steel, .62, .60, 1.16, 0, 1.62, 0); X.box(P.iron, .68, .66, .24, 0, 1.62, .40); X.box(P.iron, .68, .66, .24, 0, 1.62, -.40); return X.mesh() } // the big one from his forge
export function lampMesh() { // his iron lantern; it hangs from 0
  const X = new Blocks(9), o = { vary: .012 }, m = y => at(0, y - 2.18, 0); X.put(lathe([[.63, 0], [.63, .18], [.30, .20]], 8), P.iron, m(0), o); X.put(lathe([[.46, .18], [.58, .72], [.48, 1.30]], 8), GLOW, m(0), o); X.put(lathe([[.68, 1.30], [.58, 1.50], [.14, 1.92]], 8), P.iron, m(0), o)
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; X.beam(P.iron, [sin(a) * .56, .1 - 2.18, cos(a) * .56], [sin(a) * .60, 1.4 - 2.18, cos(a) * .60], .07, .07, o) } X.put(new THREE.TorusGeometry(.26, .06, 5, 12), P.iron, at(0, -.12, 0), o); return X.mesh()
}

function rollIn(B, m) { // the bedroll, along x
  const r = m.multiply(at(0, 0, 0, 0, PI / 2, 0)).multiply(at(0, 0, 0, PI / 2)), o = { vary: .03 }; B.put(lathe([[.44, -1.18], [.51, -1.06], [.51, 1.06], [.44, 1.18]], 8, PI / 8), P.roll, r, o); for (const y of [-.60, .60]) B.put(lathe([[.55, y - .12], [.55, y + .12]], 8, PI / 8), P.tie, r, o)
  for (const s of [-1, 1]) { B.put(lathe([[.31, s * 1.19 - .01], [.31, s * 1.19 + .01]], 8, PI / 8), '#76573f', r, o); B.put(lathe([[.19, s * 1.20 - .01], [.19, s * 1.20 + .01]], 8, PI / 8), P.roll, r, o); B.put(lathe([[.08, s * 1.21 - .01], [.08, s * 1.21 + .01]], 8, PI / 8), '#76573f', r, o) }
}
export function rollMesh() { const X = new Blocks(13); rollIn(X, at()); return X.mesh() }

/* ---------- putting him together ---------- */
const NECK = [0, 3.95, -.1], HIP = 1.0, SHOULDER = [1.22, 3.66, 0], UPPER = .98, FORE = 1.10, PALM = .28, REST = { up: -.03, out: .36, roll: 0, bend: .10, side: -.31, hand: 'rest', wrist: [0, -.95, 0] }
export function bram({ height = 1.1134 } = {}) {
  const group = new THREE.Group(), joints = {}; group.name = 'Bram'
  const joint = (name, parent, [x, y, z], from = [0, 0, 0]) => { const g = new THREE.Group(); g.name = name; g.position.set(x - from[0], y - from[1], z - from[2]); g.userData.home = g.position.clone(); parent.add(g); return joints[name] = g }
  const draw = (parent, f, seed, [x, y, z] = [0, 0, 0]) => { const B = new Blocks(seed); f(B); const m = B.mesh(x, y, z); parent.add(m); return m }

  // legs
  for (const s of [1, -1]) draw(joint(s > 0 ? 'legL' : 'legR', group, [s * .8, 1.05, 0]), B => {
    B.box(P.dark, 1.02, .10, 1.40, s * .8, .05, .17); B.box(P.boot, 1.0, .28, 1.36, s * .8, .23, .17, 0, 0, 0, { top: [1, .97] }); B.box('#7c5640', .94, .10, .56, s * .8, .39, .50, 0, 0, 0, { top: [.96, .92] }) // sole, boot and toe cap
    B.box(P.dark, .82, .40, .88, s * .8, .54, 0); B.box(P.boot, .98, .20, 1.02, s * .8, .87, 0); B.box('#5e3f2e', .94, .14, .98, s * .8, .72, 0) }, 21 + s, [s * .8, 1.05, 0])

  // the body: trousers, a tunic with a slit in its hem, belt, straps and what hangs on them
  const body = joint('body', group, [0, HIP, 0]); draw(body, B => {
    B.box(P.dark, 1.94, .44, 1.14, 0, .98, 0); for (const s of [-1, 1]) for (const z of [-1, 1]) B.box(P.hem, 1.10, .36, .30, s * .83, 1.08, z * .77); for (const s of [-1, 1]) B.box(P.hem, .30, .36, 1.28, s * 1.23, 1.08, 0)
    B.box(P.tunic, 2.68, .70, 1.76, 0, 1.56, 0, 0, 0, 0, { vary: .04, top: [.955, .97] }); B.box(P.leather, 2.54, .48, 1.78, 0, 2.05, 0)
    B.box(P.tunic, 2.42, 1.12, 1.64, 0, 2.82, 0, 0, 0, 0, { vary: .05, top: [1.02, .97] }); B.box(P.tunic, 2.52, .56, 1.52, 0, 3.60, 0, 0, 0, 0, { vary: .05, top: [.95, .92] }); B.box(P.seam, 1.72, .22, 1.24, 0, 3.96, 0)
    B.box(P.steel, .98, .72, .13, 0, 2.02, .92); B.box('#93a9bc', .76, .50, .05, 0, 2.02, .98); for (const s of [-1, 1]) B.box(P.iron, .10, .10, .05, s * .27, 1.88, 1.01); B.box(P.seam, .18, .18, .05, 0, 1.50, .895, 0, 0, PI / 4)
    B.box(P.leather, .56, .66, .36, -.90, 1.93, 1.02); B.box(P.dark, .62, .30, .42, -.90, 2.18, 1.03); B.box(P.steel, .12, .12, .05, -.90, 2.08, 1.26) // pouch
    B.box(P.leather, .40, .42, .30, .90, 1.60, 1.03) }, 7, [0, HIP, 0])
  const little = draw(body, B => { B.box(P.steel, .48, .34, .36, .99, 2.36, 1.08, 0, 0, -.08); B.box(P.iron, .14, .80, .14, .94, 1.92, 1.05, 0, 0, -.08) }, 8, [0, HIP, 0]) // the small hammer in its loop
  const pack = draw(body, B => {
    for (const q of [1, -1]) B.band(P.leather, y => lerp(-.86, .92, (y - 2.2) / 1.76), .50, [[3.97, .75], [3.64, .80], [3.34, .87], [3.02, .88], [2.70, .89], [2.40, .90], [2.20, .96]], q); B.box(P.leather, .52, .12, 1.57, .92, 3.93, 0)
    rollIn(B, at(.04, 2.04, -1.36, 0, 0, .14)) }, 13, [0, HIP, 0]) // the bedroll, with its strap across him

  // the head; his beard and the two halves of his moustache move by themselves
  const head = joint('head', body, NECK, [0, HIP, 0]), jaw = joint('jaw', head, [0, 4.1, .5], NECK), side = [1, -1]
  draw(head, B => {
    B.box(P.skin, 1.3, .95, 1.2, 0, 4.55, 0, 0, 0, 0, { vary: .014 }); B.put(loft([[.65, .60, 4.98], [.62, .57, 5.20], [.44, .40, 5.40]].map(([x, z, y]) => [V(-x, y, z), V(x, y, z), V(x, y, -z), V(-x, y, -z)])), P.light, null, { vary: .010 }); B.box(P.skin, .9, .5, .7, 0, 4.0, -.05)
    B.box(P.beard2, 1.46, 1.36, .62, 0, 4.62, -.42, 0, 0, 0, { vary: .04 }); B.box(P.beard2, 1.22, .28, .70, 0, 5.24, -.36) // hair, in strands that fall over his collar
    for (const [i, c, y1, y0, low] of [[-2, P.beard3, 5.10, 4.12, 3.64], [-1, '#9ca6b5', 5.27, 4.02, 3.48], [0, P.beard2, 5.20, 4.18, 3.66], [1, '#9ca6b5', 5.29, 4.06, 3.54], [2, P.beard3, 5.05, 4.14, 3.70]]) { const z = i % 2 ? .05 : 0; B.box(c, .30, y1 - y0, .18, i * .30, (y0 + y1) / 2, -.73 - z, 0, 0, 0, { vary: .03 }); B.box(i % 2 ? P.beard2 : P.beard3, .31, 4.36 - low, .46, i * .30, (4.36 + low) / 2, -.64 - z, .07, 0, 0, { vary: .03 }) }
    B.gem(P.nose, [[-.12, 4.45], [.12, 4.45], [.25, 4.59], [.20, 4.76], [-.20, 4.76], [-.25, 4.59]], .55, .88, 1.06, .56, .03)
    for (const s of side) { const m = pts => s > 0 ? pts : flip(pts)
      B.box(P.beard3, .40, .84, .90, s * .68, 4.06, -.21, 0, 0, 0, { vary: .03 }); B.box(P.beard3, .32, .64, .42, s * .73, 3.80, .64, 0, 0, 0, { vary: .03 }); B.box(P.beard2, .32, .54, .56, s * .58, 4.08, .50, 0, 0, 0, { vary: .03 }); B.box(P.beard3, .16, .6, .5, s * .7, 5.0, -.02); B.box(P.beard2, .15, .76, .26, s * .665, 4.62, .38, 0, 0, 0, { vary: .03 }) // hair at the neck and the temple, whiskers in front of the ear
      B.gem(P.skin, m([[.68, 4.48], [.84, 4.45], [1.0, 4.58], [1.02, 4.80], [.92, 4.94], [.68, 4.92]]), -.04, .16, .24, .84, .012); B.gem(P.nose, m([[.77, 4.57], [.85, 4.55], [.93, 4.64], [.94, 4.77], [.87, 4.85], [.77, 4.82]]), .1, .262, .282, .7, .02) // ear
      B.gem('#f0815f', m([[.30, 4.50], [.44, 4.32], [.655, 4.32], [.655, 4.56], [.52, 4.63]]), .5, .605, .665, .62, .018) // cheek
      const lock = (c, w, h, x, y, z, a = 0) => B.box(c, w, h, .5, s * x, y, z, 0, 0, s * a, { vary: .04 }), tip = (c, x, y, w, h, z) => B.gem(c, [[s * x - w, y], [s * x, y - h], [s * x + w, y], [s * x + w, y + .12], [s * x - w, y + .12]], z - .25, z + .2, z + .27, .7, .04)
      lock(P.beard3, .38, .7, .78, 4.2, .34, .08); lock(P.beard2, .46, .52, .9, 3.7, .62, .1); lock(P.beard3, .44, .56, .95, 3.24, .74, -.06); lock(P.beard3, .38, .46, .86, 2.92, .76, -.12); tip(P.beard4, .82, 2.72, .18, .32, .8) // outer lock, stepping out and back in
      lock('#a7b1bf', .38, .54, .62, 3.33, .9, .06); lock(P.beard3, .35, .56, .57, 3.02, .88, -.08); tip(P.beard3, .54, 2.82, .17, .32, .92) } // inner lock
    B.box(P.beard3, 1.56, 1.50, .34, 0, 3.45, .62, 0, 0, 0, { vary: .03 }); for (const s of side) { B.box(P.beard3, .36, .94, .42, s * .62, 3.16, .87, 0, 0, 0, { vary: .03 }); B.box(P.beard3, .30, .64, .40, s * .86, 3.0, .74, 0, 0, 0, { vary: .03 }) } // hair behind the locks, so that no hole shows
    B.slab('#4f5464', [[-.60, 3.5], [.60, 3.5], [.60, 4.04], [.28, 4.44], [-.28, 4.44], [-.60, 4.04]], .5, .47, { vary: .02 }) }, 17, NECK) // the shadow under his moustache
  draw(jaw, B => {
    B.box(P.beard4, 1.3, 1.0, .56, 0, 2.95, .72, 0, 0, 0, { vary: .03 }); B.gem(P.beard4, [[-.6, 2.62], [-.3, 2.2], [0, 1.82], [.3, 2.2], [.6, 2.62], [.64, 3.3], [-.64, 3.3]], .5, 1.0, 1.12, .66, .035)
    B.box(P.beard2, .86, .9, .5, 0, 3.68, .82, 0, 0, 0, { vary: .04 }); B.gem(P.beard2, [[-.42, 3.26], [0, 2.56], [.42, 3.26], [.42, 3.6], [-.42, 3.6]], .7, 1.1, 1.2, .7, .05)
    B.gem(P.beard1, [[-.27, 3.44], [.27, 3.44], [.27, 3.98], [.14, 4.17], [-.14, 4.17], [-.27, 3.98]], .7, 1.12, 1.19, .84, .02); B.gem(P.beard1, [[-.25, 3.5], [0, 2.94], [.25, 3.5], [.25, 3.7], [-.25, 3.7]], .8, 1.18, 1.27, .7, .025) }, 19, [0, 4.1, .5])
  const whiskers = side.map(s => { const g = joint(s > 0 ? 'whiskerL' : 'whiskerR', head, [s * .08, 4.40, .9], NECK); draw(g, B => {
    const m = pts => s > 0 ? pts : flip(pts); B.gem(P.beard1, m([[.03, 4.43], [.50, 3.90], [.87, 3.90], [.87, 4.03], [.45, 4.45], [.28, 4.53], [.10, 4.53]]), .66, 1.0, 1.10, .76, .018); B.box('#c0cad4', .37, .58, .46, s * .69, 3.68, .86, 0, 0, s * .06, { vary: .025 }) }, 23, [s * .08, 4.40, .9]); return g })
  const eyes = side.map(s => { const g = joint(s > 0 ? 'eyeL' : 'eyeR', head, [s * .31, 4.76, .60], NECK), ball = new THREE.Group(), glad = new THREE.Group(), lid = new THREE.Group(); g.add(ball, glad, lid)
    draw(ball, B => { B.box(INK, .20, .27, .07, 0, 0, .02, 0, 0, 0, { vary: 0 }); B.box('#ffffff', .062, .070, .02, -.044, .050, .062, 0, 0, 0, { vary: 0 }); B.box('#ffffff', .030, .030, .02, .050, -.060, .062, 0, 0, 0, { vary: 0 }) }, 1)
    draw(glad, B => { for (const q of [-1, 1]) B.box(INK, .19, .078, .07, s * .04 + q * .074, .02, .02 + q * .004, 0, 0, -q * .62, { vary: 0 }) }, 1); const flap = draw(lid, B => B.box(LID, .25, 1, .11, 0, -.5, .035, 0, 0, 0, { vary: 0 }), 1); lid.position.y = .155
    return { s, g, ball, glad, lid, flap } })
  const brows = side.map(s => { const g = joint(s > 0 ? 'browL' : 'browR', head, [s * .335, 4.985, .67], NECK); draw(g, B => B.box(P.brow, .54, .175, .18, 0, 0, 0, 0, 0, 0, { vary: .02 }), 3); g.userData.s = s; return g })
  const mouths = Object.fromEntries(MOUTH_NAMES.map(n => { const g = new THREE.Group(); g.position.set(0, 4.15 - NECK[1], 1.09 - NECK[2]); head.add(g); draw(g, B => MOUTHS[n].forEach((pts, i) => pts.length && B.slab([MOUTH, TEETH, TONGUE, '#e08a68'][i], pts.map(([x, y]) => [x, y + [0, -.008, .008, .008][i]]), .02 * i, .06, { vary: 0 })), 1); return [n, g] }))

  // both arms, one the mirror of the other, each with six hands of which one shows
  const arms = Object.fromEntries(side.map(s => { const k = s > 0 ? 'L' : 'R', up = joint('shoulder' + k, body, [s * SHOULDER[0], SHOULDER[1], 0], [0, HIP, 0]), low = joint('elbow' + k, up, [0, -UPPER, 0]), end = joint('wrist' + k, low, [0, -FORE, 0]), cuff = joint('cuff' + k, up, [0, 0, 0]), hands = {}; up.rotation.order = 'ZXY'; low.rotation.order = 'ZXY'
    draw(up, B => { B.box(P.tunic, .74, .44, .98, 0, .06, 0, 0, 0, 0, { top: [.8, .86] }); B.box(P.sleeve, .76, .34, 1.02, 0, -.16, 0); B.box(P.skin, .66, .86, .70, 0, -.81, 0) }, 31); draw(cuff, B => { B.box(P.tunic, .86, .32, 1.10, 0, -.44, 0); B.box(P.sleeve, .96, .32, 1.18, 0, -.73, 0) }, 32)
    draw(low, B => { B.box(P.skin, .70, .56, .74, 0, -.10, 0); B.box(P.leather, .80, .84, .84, 0, -.67, 0); for (const y of [-.36, -.96]) B.box(P.dark, .89, .20, .93, 0, y, 0) }, 33)
    for (const n of ['rest', 'open', 'fist', 'grip', 'point', 'thumb']) hands[n] = draw(end, B => hand(B, s, n), 37); return [k, { s, up, low, end, cuff, hands }] }))
  const [axe, lamp, hammer] = ['axe', 'lamp', 'hammer'].map(n => { const g = new THREE.Group(); g.name = n; return g }); axe.add(axeMesh()); lamp.add(lampMesh()); hammer.add(hammerMesh()); group.add(axe, lamp, hammer); Object.assign(joints, { axe, lamp, hammer })

  const basis = (x, y, z) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z))
  function reach(a, to, elbow, palm = PALM) { // finds the shoulder and the elbow for a palm that has to be at one place
    const S = V(a.s * SHOULDER[0], SHOULDER[1], 0), d = V(...to).sub(S), b = FORE + palm, L = clamp(d.length(), abs(UPPER - b) + .05, UPPER + b - .01), n = d.normalize(), p = V(...elbow), q = p.addScaledVector(n, -p.dot(n)).normalize(), c = clamp((UPPER ** 2 + L * L - b * b) / (2 * UPPER * L), -1, 1)
    const E = n.clone().multiplyScalar(UPPER * c).addScaledVector(q, UPPER * Math.sqrt(1 - c * c)), u = E.clone().normalize(), v = n.clone().multiplyScalar(L).sub(E).normalize(), z = v.clone().addScaledVector(u, -v.dot(u)).normalize(), y = u.clone().negate()
    a.up.quaternion.copy(basis(y.clone().cross(z), y, z)); a.low.rotation.set(-Math.acos(clamp(u.dot(v), -1, 1)), 0, 0)
  }
  function aim(a, palm, fingers) { // turns the wrist until palm and fingers face the ways they should
    const y = V(...fingers).normalize().negate(), x = V(...palm).multiplyScalar(-a.s), z = x.addScaledVector(y, -x.dot(y)).normalize().clone().cross(y); const q = a.up.quaternion.clone().multiply(a.low.quaternion).invert(); a.end.quaternion.copy(q.multiply(basis(x, y, z)))
  }
  function clasp(a, bar, along, elbow) { // closes a hand round a bar; the hand stays as much in line with the forearm as the bar allows
    body.updateMatrix(); const m = body.matrix.clone().invert(), p = V(...bar).applyMatrix4(m).add(V(0, HIP, 0)), z = V(...along).transformDirection(m), w = p.clone(), q = new THREE.Quaternion(), arm = new THREE.Quaternion()
    for (let i = 0; i < 4; i++) { reach(a, w.toArray(), elbow, 0); arm.copy(a.up.quaternion).multiply(a.low.quaternion); const y = V(0, 1, 0).applyQuaternion(arm); y.addScaledVector(z, -y.dot(z)).normalize(); q.copy(basis(y.clone().cross(z), y, z)); w.copy(p).sub(V(-a.s * .30, -.37, 0).applyQuaternion(q)) }
    a.end.quaternion.copy(arm.invert().multiply(q))
  }
  const soft = [body, head, ...Object.values(arms).flatMap(a => [a.up, a.low, a.end])].map(j => ({ j, q: new THREE.Quaternion(), p: V() })), keep = () => { soft.forEach(k => { k.q.copy(k.j.quaternion); k.p.copy(k.j.position) }); return api }
  const sink = a => 1.05 * (cos(a) - 1) + (a > 0 ? .53 : .87) * abs(sin(a)) // how far heel or toe of a leg that has swung out would sink into the ground
  function pose(o = {}, k = 1) {
    const steps = o.stepL || o.stepR, swing = steps ? 0 : max(0, sink(o.legL || 0), sink(o.legR || 0)), hip = o.hip || 0, up = hip > 0 ? hip : swing // a leg that swings stands on its heel or toe and lifts him, so no boot sinks into the ground; when he walks, each leg lifts by itself
    body.position.y = HIP + (hip > 0 ? hip : hip + swing); body.rotation.set(o.lean || 0, o.twist || 0, o.sway || 0); head.rotation.set(o.nod || 0, o.turn || 0, o.tilt || 0); head.position.z = head.userData.home.z + .85 * abs(sin(o.turn || 0)) + .8 * max(0, sin(o.nod || 0)); // forwards when he turns or looks down, or his beard would sink into his chest
    pack.visible = !o.bare
    for (const k of ['L', 'R']) { const g = joints['leg' + k], a = o['leg' + k] || 0, [z, y] = o['step' + k] || [0, 0]; g.rotation.x = -a; g.position.set(g.userData.home.x, g.userData.home.y + up + y + (steps ? max(0, sink(a)) : 0), g.userData.home.z + z) }
    const ax = typeof o.axe === 'object' && o.axe ? { on: [0, -.75], elbow: [-.9, -.6, -.3], ...o.axe } : null, bar = k => { const i = +(k === 'L'), [x, y, z] = ax.elbow, u = V(...ax.up).normalize().multiplyScalar(ax.on[i] - ax.on[0]); return ax.on[i] === undefined ? null : { grip: V(...ax.at).add(u).toArray(), along: ax.up, elbow: [i ? -x : x, y, z], hand: 'grip' } }
    for (const k of ['L', 'R']) { const a = arms[k], q = { ...REST, ...o['arm' + k], ...(ax && bar(k)) }
      if (q.grip) clasp(a, q.grip, q.along, q.elbow || [a.s * .9, -.6, -.5]); else if (q.to) reach(a, q.to, q.elbow || [a.s * .9, -.6, -.5]); else { a.up.rotation.set(-q.up, a.s * q.roll, a.s * q.out); a.low.rotation.set(-q.bend, 0, a.s * q.side) }
      if (q.grip); else if (q.palm) aim(a, q.palm, q.fingers); else { const [x, y, z] = q.to && !o['arm' + k].wrist ? [0, 0, 0] : q.wrist; a.end.rotation.set(x, a.s * y, a.s * z) }
      for (const n in a.hands) a.hands[n].visible = n === q.hand; a.cuff.position.y = .40 * THREE.MathUtils.smoothstep(2 * Math.acos(min(1, abs(a.low.quaternion.w))), .5, 1.6) }
    if (k < 1) for (const { j, q, p } of soft) { j.quaternion.copy(q.clone().slerp(j.quaternion, k)); j.position.copy(p.clone().lerp(j.position, k)) }
    const f = { brow: .5, up: 0, shut: 0, lid: 0, wide: 0, gaze: [0, 0], glad: 0, smile: 0, mouth: '', ...o.face }, drop = f.mouth ? DROP[f.mouth] * (f.open ?? 1) : 0
    jaw.position.y = jaw.userData.home.y - drop; jaw.rotation.x = drop * .10; whiskers.forEach((g, i) => { g.rotation.z = side[i] * (.20 * f.smile + (f.mouth ? .05 : 0)); g.position.y = g.userData.home.y + .03 * f.smile })
    eyes.forEach(({ s, ball, glad, lid, flap, g }) => { const wink = f.wink === s ? 1 : 0, shut = max(f.shut, wink), w = 1 + .22 * f.wide, l = max(f.lid, 0); ball.visible = !(f.glad || (wink && f.smile > 0)); glad.visible = !ball.visible; ball.scale.set(w, max(.16, w * (1 - shut)), 1); ball.position.set(f.gaze[0] * .05, f.gaze[1] * .05 - shut * .05, 0); lid.visible = ball.visible && l > 0; flap.scale.y = .02 + .28 * l; g.position.y = g.userData.home.y })
    brows.forEach(g => { const s = g.userData.s, h = g.userData.home; g.rotation.z = s * (f.brow > 0 ? .30 * f.brow : .40 * f.brow); g.position.set(h.x - s * .02 * max(0, f.brow), h.y + .15 * f.up - .05 * max(0, f.brow) + (f.lift === s ? .14 : 0), h.z); if (f.lift === s) g.rotation.z += s * .16 })
    for (const n in mouths) mouths[n].visible = n === f.mouth
    little.visible = o.hammer !== 'hand' && !o.empty
    group.updateMatrixWorld(true); const inv = group.matrixWorld.clone().invert(), grip = k => { const a = arms[k], m = inv.clone().multiply(a.end.matrixWorld).multiply(at(-a.s * .30, -.37, 0)); return m } // the middle of a closed hand; what it holds lies along z
    axe.visible = !!o.axe; hammer.visible = o.hammer === 'hand'; lamp.visible = !!o.lamp; const place = (g, m) => { m.decompose(g.position, g.quaternion, g.scale); g.scale.setScalar(1) }
    if (o.axe === 'hand') place(axe, grip('R').multiply(at(0, 0, 0, PI / 2, 0, 0)).multiply(at(0, o.slide || 0, 0, 0, o.axeTurn || 0, 0))); if (o.axe === 'ground') place(axe, at(-.92, 0, 1.22, 0, 0, .095).multiply(at(0, 3.05, 0)))
    if (ax) { const y = V(...ax.up).normalize(), e = V(...ax.edge), x = e.addScaledVector(y, -e.dot(y)).normalize().negate(); place(axe, new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)).setPosition(V(...ax.at).addScaledVector(y, -ax.on[0]))) }
    if (o.axe === 'back') place(axe, inv.clone().multiply(body.matrixWorld).multiply(at(-.10, 2.9 - HIP, -1.10, 0, 0, .74)).multiply(at(0, .30, 0)))
    if (o.hammer === 'hand') place(hammer, grip(o.with || 'R').multiply(at(0, 0, 0, PI / 2, 0, 0)).multiply(at(0, 0, 0, 0, PI / 2, 0)))
    if (o.lamp) { const p = V().setFromMatrixPosition(grip(o.lamp.slice(-1))); lamp.position.copy(p); lamp.quaternion.identity(); lamp.rotation.z = o.swing || 0 }
    group.updateMatrixWorld(true); return api
  }
  const api = { group, joints, arms, pose, keep, height, hold: k => V(-arms[k].s * .30, -.37, 0).applyMatrix4(arms[k].end.matrixWorld) }; // hold('L'): the middle of his closed left hand, in the scene
  group.scale.setScalar(height / 5.4); return pose()
}

/* ---------- walking ---------- for example b.pose({ ...stride(u), ...FACES.Happy })
   u counts the rounds of two steps, long is how far one round carries him, in his own units, g goes from 0, standing, to 1, under way, and run from 0, a walk, to 1.
   The foot he stands on stays where it is on the ground while he passes over it; the other one swings to the front. */
export function stride(u, long = 2.6, g = 1, run = 0) {
  const on = lerp(.56, .34, run), half = long * on / 2, c = cos(2 * PI * u), swing = lerp(.46, .85, run) * g, o = { lean: lerp(.06, .13, run) * g, twist: -.08 * c * g, sway: .045 * sin(2 * PI * u) * g, hip: -.09 * (.5 + .5 * cos(4 * PI * u)) * g }
  for (const [k, q, s] of [['R', 0, -1], ['L', .5, 1]]) {
    const p = ((u + q) % 1 + 1) % 1, i = (p - on) / (1 - on), z = (i < 0 ? lerp(half, -half, p / on) : lerp(-half, half, i * i * (3 - 2 * i))) * g, a = clamp(z / half, -1, 1) * .40, up = s * c * swing
    o['leg' + k] = a; o['step' + k] = [z - 1.05 * sin(a), i > 0 ? lerp(.22, .42, run) * sin(PI * i) * g : 0]; o['arm' + k] = { up, out: .36 + .05 * g, bend: .10 + (lerp(.10, .75, run) + .25 * max(0, s * c)) * g }
  }
  return o
}

/* ---------- the faces and poses of his sheet ---------- for example b.pose({ ...POSES.wave, ...FACES.Happy }) */
export const FACES = {
  Calm: { face: { brow: .15 } }, Happy: { face: { brow: -.25, up: .5, smile: 1, mouth: 'grin' } }, Laughing: { nod: -.14, face: { brow: -.3, up: .9, glad: 1, smile: 1.1, mouth: 'laugh' } }, Grumpy: { nod: .06, face: { brow: 1.25, smile: -.45 } },
  Surprised: { face: { brow: -.1, up: 1.7, wide: 1, smile: .1, mouth: 'oh' } }, Worried: { nod: .04, tilt: .05, face: { brow: -1.15, up: .9, gaze: [.6, .3], smile: -.5, mouth: 'sad' } }, Sleepy: { nod: .18, tilt: -.10, face: { brow: -.45, up: .1, lid: .62, smile: -.1 } }, Cheeky: { tilt: -.08, face: { brow: .1, up: .4, wink: -1, lift: 1, smile: .9, mouth: 'grin' } }
}
export const POSES = {
  walk: { legL: .44, legR: -.30, lean: .07, hip: -.10, armR: { up: .62, bend: .45, out: .26 }, armL: { up: -.62, bend: .12, out: .30 }, face: { brow: .1, smile: .6 } },
  wave: { sway: -.04, turn: -.12, tilt: -.06, armR: { up: .1, out: 2.42, bend: .35, side: .35, hand: 'open', wrist: [0, 1.45, 0] }, face: { brow: -.2, up: .5, smile: 1, mouth: 'grin' } },
  point: { turn: .28, twist: .22, armL: { to: [3.35, 4.05, .95], elbow: [.1, -1, -.2], hand: 'point', palm: [0, -1, .2], fingers: [.93, .28, .22] }, face: { brow: -.1, up: .7, smile: .7, mouth: 'talk' } },
  axe: { axe: 'hand', slide: .95, tilt: .05, armR: { to: [-1.25, 2.55, 1.35], elbow: [-1, -.8, -.5], hand: 'grip', palm: [1, 0, 0], fingers: [.10, .62, .78] }, face: { brow: .2, up: .2, smile: .8 } },
  back: { axe: 'back' },
  forge: { hammer: 'hand', lean: .10, nod: .20, twist: .10, armR: { to: [-1.75, 4.85, .55], elbow: [-1, -.35, -.4], hand: 'grip', palm: [1, 0, .1], fingers: [.2, .45, 1] }, armL: { to: [1.72, 2.42, 2.0], elbow: [1, -.3, -.6], hand: 'grip', palm: [0, -.25, -1], fingers: [-.15, -1, .2] }, face: { brow: .9, mouth: 'teeth' } },
  lamp: { lamp: 'handR', turn: -.22, armR: { to: [-2.35, 4.25, 1.25], elbow: [-.6, -1, -.1], hand: 'grip', palm: [.4, -.9, 0], fingers: [-.75, .1, .6] }, face: { brow: -.1, up: .3, smile: .4, gaze: [-.6, .1] } },
  sit: { hip: 1.0, legL: .72, legR: .50, lean: .02, armR: { to: [-.98, 1.66, 1.16], elbow: [-1, -.2, -.6], hand: 'rest', palm: [0, -1, .1], fingers: [.25, -.35, 1] }, armL: { to: [.98, 1.66, 1.16], elbow: [1, -.2, -.6], hand: 'rest', palm: [0, -1, .1], fingers: [-.25, -.35, 1] }, face: { brow: -.2, up: .2, smile: .7 } },
  cheer: { nod: -.10, armR: { up: .1, out: 2.65, bend: .18, side: .1, hand: 'fist', wrist: [0, 1.3, 0] }, armL: { up: .1, out: 2.65, bend: .18, side: .1, hand: 'fist', wrist: [0, 1.3, 0] }, face: { brow: -.3, up: .9, glad: 1, smile: 1.1, mouth: 'laugh' } }
}
