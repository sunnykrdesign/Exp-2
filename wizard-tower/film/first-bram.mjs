/* The first Bram and the first animals. Only Bram's left arm could move, and his right one was always bent round his axe; the dog, the cat and all the others on the farm were a few boxes each. The thirteen stories up to
   The New Year Promise were filmed with them, and open.mjs puts them back for those, so that they still come out as they are. New stories get the Bram and the animals who live on
   the island now, ../characters/bram.js and ../characters/animals.js.
   Every piece takes the place of all that stands in ../index.html from its first mark to its second. */
export const FIRST = /^(film|christmas|crash|snowman|gift|rocket|yawn|cake|abc|numbers|colours|shapes|promise)$/
export function firstBram(html) {
  for (const [a, b, piece] of PIECES) {
    const i = html.indexOf(a), j = html.indexOf(b, i); if (i < 0 || j < 0 || html.indexOf(a, i + 1) > 0) throw Error('the island changed, cannot find: ' + a)
    html = html.slice(0, i) + piece + html.slice(j + b.length)
  }
  return html
}
const PIECES = [
  ['/* The animals of the village. */', '/* ---- end of the dog ---- */\n', String.raw`/* Animals: small boxes like the dwarf. Each faces +z and has a head and legs that turn at the joint. */
const petMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, flatShading: true })
const PO = { ink: false, vary: .02 }
function critter(name, s, { legs, legY, legC, body, head, headAt }) {
  const g = new THREE.Group(), trunk = new THREE.Group(), h = new THREE.Group(), part = (f, o = [0, 0, 0]) => { const B = new Batch(); f((c, w, hh, d, x, y, z, rx = 0, ry = 0, rz = 0) => B.add(box(w, hh, d), c, at(x - o[0], y - o[1], z - o[2], rx, ry, rz), PO)); const m = B.build(petMat); m.position.set(0, 0, 0); return m }
  trunk.add(part(body)); h.position.set(...headAt); h.add(part(head, headAt)); trunk.add(h); g.add(trunk)
  const L = legs.map(([x, z, w]) => { const q = new THREE.Group(); q.position.set(x, legY, z); q.add(part(b => b(legC, w, legY, w, 0, -legY / 2, 0))); g.add(q); return q })
  g.name = name; g.scale.setScalar(s); extras.push(g); return { g, trunk, head: h, legs: L, phase: 0, gait: 0, v: 0, face: 0, p: V(0, 0, 0), hold: 0 }
}
const four = (x, z, w) => [[-x, z, w], [x, z, w], [-x, -z, w], [x, -z, w]]
const sheep = () => critter('Sheep', .95, { legs: four(.12, .2, .08), legY: .24, legC: '#4c4149', headAt: [0, .52, .3],
  body: b => { b('#f1e6d8', .42, .38, .66, 0, .42, 0); b('#fbf3e8', .34, .12, .54, 0, .64, 0); b('#e6d9ca', .48, .26, .5, 0, .42, 0); b('#f1e6d8', .14, .14, .1, 0, .46, -.37) },
  head: b => { b('#4c4149', .2, .22, .24, 0, .54, .42); b('#fbf3e8', .24, .1, .16, 0, .67, .36); for (const s of [-1, 1]) { b('#4c4149', .12, .05, .07, s * .15, .6, .36, 0, 0, s * -.3); b('#fff', .03, .05, .02, s * .06, .57, .545) } } })
const cow = (hide = '#6b4636', s = 1.15) => critter('Cow', s, { legs: four(.17, .3, .11), legY: .34, legC: '#efe3d6', headAt: [0, .74, .46],
  body: b => { b('#efe3d6', .5, .46, .92, 0, .57, 0); b(hide, .52, .3, .3, 0, .62, .2); b(hide, .515, .24, .26, 0, .66, -.26); b('#e8a39a', .2, .08, .2, 0, .32, -.22); b(hide, .05, .4, .05, 0, .55, -.49, .15) },
  head: b => { b(hide, .28, .28, .3, 0, .8, .6); b('#e8b3a6', .24, .15, .12, 0, .73, .76); for (const s of [-1, 1]) { b('#efe3d6', .05, .14, .05, s * .13, .98, .55, 0, 0, s * -.3); b(hide, .14, .07, .05, s * .2, .86, .52); b('#241c20', .03, .05, .02, s * .09, .84, .755) } } })
const dogOf = () => critter('Dog', .95, { legs: four(.085, .17, .075), legY: .19, legC: '#f2e2c9', headAt: [0, .42, .2],
  body: b => { b('#c98448', .24, .22, .5, 0, .3, 0); b('#f2e2c9', .2, .1, .4, 0, .2, .03); b('#b1504a', .25, .07, .08, 0, .38, .22); b('#c98448', .07, .2, .07, 0, .47, -.27, .5); b('#f2e2c9', .06, .07, .06, 0, .56, -.3, .5) },
  head: b => { b('#c98448', .24, .22, .22, 0, .5, .3); b('#f2e2c9', .13, .1, .13, 0, .45, .45); b('#241c20', .06, .05, .04, 0, .49, .52); for (const s of [-1, 1]) { b('#8a5530', .06, .16, .1, s * .14, .5, .27); b('#241c20', .035, .045, .02, s * .065, .545, .412) } } })
`],
  ['/* ---------- the other animals ----------', '/* ---- end of the dog\'s day ---- */\n', String.raw`const catOf = () => critter('Cat', .8, { legs: four(.06, .13, .05), legY: .15, legC: '#565766', headAt: [0, .34, .16],
  body: b => { b('#6c6d80', .18, .17, .4, 0, .23, 0); b('#f0e8de', .1, .12, .04, 0, .24, .2); b('#565766', .185, .08, .06, 0, .28, -.05); b('#6c6d80', .05, .3, .05, 0, .4, -.22, -.25) },
  head: b => { b('#6c6d80', .2, .17, .17, 0, .4, .24); b('#f0e8de', .1, .07, .05, 0, .365, .33); for (const s of [-1, 1]) { b('#565766', .06, .08, .04, s * .07, .51, .22, 0, 0, s * -.25); b('#e2c04f', .035, .04, .02, s * .05, .42, .33) } } })
const bird = (name, s, c, wing, duck) => critter(name, s, { legs: [[-.05, 0, .03], [.05, 0, .03]], legY: duck ? .04 : .12, legC: '#e0a03c', headAt: [0, .3, .1],
  body: b => { b(c, .2, .18, .3, 0, .2, 0); b(wing, .23, .1, .18, 0, .22, -.02); b(c, .12, .14, .08, 0, .28, -.16, -.5) },
  head: b => { b(duck ? '#3f7a58' : c, .12, .2, .12, 0, .38, .13); b('#e0a03c', .07, .04, .08, 0, .39, .22); if (!duck) { b(C.red, .04, .08, .1, 0, .51, .13); b(C.red, .04, .06, .03, 0, .32, .2) } for (const s of [-1, 1]) b('#241c20', .02, .025, .02, s * .06, .42, .165) } })
const place = (a, x, z, face, pen) => { a.p.set(x, 0, z); a.face = face; a.pen = pen; a.goal = a.p.clone(); return a }
const flock = [
  ...[[4, 9.4, 1], [5.4, 10.3, 2.4], [6.7, 9.5, -1], [7.4, 10.2, .3]].map(([x, z, f], i) => place(sheep(), x, z, f, { ...PEN, m: .5, v: .28, r: .72 })),
  ...[[1, 8, 1], [1.7, 8.4, 0], [1.9, 9.2, 4], [.2, 8, 2], [1.4, 7.8, 5]].map(([x, z, f], i) => place(bird('Hen', .85, i % 2 ? '#f4ead9' : '#b8744a', i % 2 ? '#e2d3bd' : '#8a5333'), x, z, f, { x: YARD.x + .3, z: 8.15, w: 2, d: 1.1, m: .15, v: .4, r: .34 })),
  place(cow(), COW.x, COW.z, .4, { ...COW, m: .1, v: .2, r: .5 })]
const ducks = [0, 1, 2].map(i => bird('Duck', .95, i ? '#b9a78f' : '#efe6da', i ? '#8f7d67' : '#cfc4b4', true)), dog = dogOf(), cat = catOf(), dogTrail = []
place(cat, FIRE.x - .95, FIRE.z + 1.05, 2.4)
const moths = Array.from({ length: 6 }, (_, i) => { const g = new THREE.Group(), w = [-1, 1].map(s => { const m = new Batch().add(new THREE.PlaneGeometry(.1, .13).translate(s * .055, 0, 0), ['#f0c65a', '#d98fb5', '#efe6da'][i % 3], at(0, 0, 0, -Math.PI / 2), NOINK).build(petMat); m.castShadow = false; g.add(m); return m }); petMat.side = THREE.DoubleSide; g.name = 'Butterfly'; g.userData = { o: i * 2.1, c: [[-3.4, 5.9], [3.6, 7.3], [8.6, 6.4], [-8.6, 4], [5.9, -5.7], [-4.7, -3]][i] }; extras.push(g); g.wings = w; return g })

function legsOf(a, dt, stride) { a.gait = THREE.MathUtils.damp(a.gait, Math.min(1, a.v / .15), 8, dt); a.phase += a.v * dt / stride * 6.283; const s = Math.sin(a.phase) * .6 * a.gait; a.legs.forEach((l, i) => l.rotation.x = (a.legs.length > 2 ? i === 0 || i === 3 : i) ? s : -s); a.g.position.copy(a.p); a.g.rotation.y = a.face }
function stepAnimals(dt, t) {
  for (const [i, a] of flock.entries()) { // wander, stop, graze
    const q = a.pen, d = a.goal.clone().sub(a.p), gap = d.length()
    if (a.hold > 0) { a.hold -= dt; a.v = THREE.MathUtils.damp(a.v, 0, 8, dt) }
    else if (gap < .06) { a.hold = 2 + 5 * Math.random(); for (let k = 0; k < 8; k++) { a.goal.set(q.x + (Math.random() - .5) * (q.w - q.m * 2), 0, q.z + (Math.random() - .5) * (q.d - q.m * 2)); if (!flock.some(b => b !== a && (b.goal.distanceTo(a.goal) < q.r || b.p.distanceTo(a.goal) < q.r))) break } }
    else { const f = Math.atan2(d.x, d.z); a.face = near01(a.face, f, 4, dt); const ok = Math.cos(a.face - f) > .8 && !flock.some(b => b !== a && b.p.distanceTo(a.p) < q.r && b.p.clone().sub(a.p).dot(d) > 0)
      a.v = THREE.MathUtils.damp(a.v, ok ? q.v : 0, 6, dt); if (ok) a.p.addScaledVector(d.normalize(), Math.min(gap, a.v * dt)); else if ((a.wait = (a.wait || 0) + dt) > 1.5) { a.wait = 0; a.goal.copy(a.p) } }
    const peck = a.legs.length === 2, down = a.hold > 1 ? (peck ? Math.max(0, Math.sin(t * 5 + i)) * .9 : .75 * ease(Math.sin(t * .6 + i * 2), -.3, .2)) : 0
    a.head.rotation.x = THREE.MathUtils.damp(a.head.rotation.x, down, 7, dt); legsOf(a, dt, peck ? .16 : .4)
  }
  ducks.forEach((a, i) => { // round the pool and a little way down the river
    const u = t * .11 - i * .42, x = q => POOL.x + .1 + Math.sin(q) * 1.15, z = q => POOL.z + .75 + Math.cos(q) * 1.0
    a.g.position.set(x(u), WATER - .07 + Math.sin(t * 2 + i) * .012, z(u)); a.g.rotation.y = Math.atan2(x(u + .02) - x(u), z(u + .02) - z(u)); a.head.rotation.x = .9 * ease(Math.sin(t * .5 + i * 2.2), .9, 1); a.trunk.rotation.x = 0
  })
  legsOf(cat, dt, .3); cat.head.rotation.y = Math.sin(t * .7) * .5; cat.trunk.rotation.x = -.3; cat.legs[2].rotation.x = cat.legs[3].rotation.x = -.9
  moths.forEach(g => { const { o, c } = g.userData, k = t * .5 + o; g.position.set(c[0] + Math.sin(k) * .7 + Math.sin(k * 2.7) * .2, .75 + Math.sin(k * 1.9) * .25, c[1] + Math.cos(k * .8) * .6); g.rotation.y = k; g.wings.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * (.2 + Math.abs(Math.sin(t * 13 + o))) ) })
  // The dog keeps to the dwarf's footsteps, and sits when he stops. It waits outside when he goes in.
  const h = dwarf.position, last = dogTrail.at(-1)
  if (walk.place === 'roam' && (!last || Math.hypot(h.x - last.x, h.z - last.z) > .1)) dogTrail.push(V(h.x, 0, h.z))
  while (dogTrail.length > 10) dogTrail.shift()
  if (walk.place === 'ride') { // it rides along in the trailer
    const s = Math.sin(drive.cf), c = Math.cos(drive.cf); dog.p.set(drive.cp.x + s * .42 + c * .12, 0, drive.cp.z + c * .42 - s * .12); dog.v = 0; dog.face = drive.cf + .5 * Math.sin(t * .6); dog.sit = 1; legsOf(dog, dt, .34); dog.g.position.y = cart.position.y + .6
    dog.trunk.rotation.x = -.42; dog.head.rotation.x = .36; dog.trunk.rotation.y = Math.sin(t * 11) * .05; dog.legs[2].rotation.x = dog.legs[3].rotation.x = -1.1; dogTrail.length = 0; stepFarm(dt, t); return
  }
  stepFarm(dt, t)
  const d = (dogTrail[0] || dog.p).clone().sub(dog.p).setY(0), gap = d.length(), moving = gap > (dog.v > .05 ? .05 : .16)
  dog.v = THREE.MathUtils.damp(dog.v, moving ? Math.min(2.9, gap * 5) : 0, 9, dt); if (gap > .001) dog.p.addScaledVector(d.normalize(), Math.min(gap, dog.v * dt)); dog.p.y = ground(dog.p)
  dog.face = near01(dog.face, moving ? Math.atan2(d.x, d.z) : Math.atan2(h.x - dog.p.x, h.z - dog.p.z), moving ? 9 : 3, dt)
  dog.sit = THREE.MathUtils.damp(dog.sit || 0, moving || dog.v > .1 ? 0 : 1, 5, dt); legsOf(dog, dt, .34)
  dog.trunk.rotation.x = -.42 * dog.sit; dog.trunk.position.y = -.02 * dog.sit; dog.legs[2].rotation.x -= 1.1 * dog.sit; dog.legs[3].rotation.x -= 1.1 * dog.sit; dog.head.rotation.x = .36 * dog.sit; dog.trunk.rotation.y = Math.sin(t * 11) * .05 * dog.sit
}
`],
  ['/* Bram. The model and all its joints', '/* ---- end of Bram ---- */', String.raw`/* Dwarf. Drawn in his own units (feet at 0, crown at 5.4, facing +z), then scaled to fit the doorway. */
const dwarf = new THREE.Group(), dwarfHead = new THREE.Group(), body = new THREE.Group(), limbs = {}; body.name = 'DwarfBody'; dwarf.name = 'Dwarf'; dwarfHead.name = 'DwarfHead'
{
  const keep = seed, B = new Batch(), F = new Batch(), A = new Batch(), X = new Batch(), legs = [new Batch(), new Batch()]
  const D = { tunic: '#a85c4b', tunicLt: '#bb705b', tunicDk: '#8a4839', skin: '#ee9068', skinLt: '#f6c596', nose: '#e2604f', leather: '#4a372e', leatherDk: '#33272a',
    boot: '#6e4a35', slate: '#565766', beard1: '#c4d2de', beard2: '#8b97aa', beard3: '#646d81', beard4: '#343a4c', steel: '#b4c9da', steelDk: '#3c475c', wood: '#7f5036', brow: '#343947', roll: '#5b4132', tie: '#6f8a6c' }
  const O = (vary = .025) => ({ vary, ink: false, quads: true })
  // Boxes are cut into squares, each a slightly different shade, for the pixel-block look.
  const cut = v => Math.max(1, Math.round(v / .42))
  const bx = (T, c, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0, vary) => T.add(new THREE.BoxGeometry(w, h, d, cut(w), cut(h), cut(d)), c, at(x, y, z, rx, ry, rz), O(vary))
  const limb = (T, c, a, b, w, d) => { const [g, m] = beam(V(...a), V(...b), w, d); T.add(g, c, m, O()) }
  const gem = (T, c, pts, z0, z1, z2, k = .5, vary) => { // flat outline (counter-clockwise) swelling to a smaller front face
    pts = pts.flatMap((q, i) => { const e = pts[(i + 1) % pts.length]; return [q, [(q[0] + e[0]) / 2, (q[1] + e[1]) / 2]] }) // more, smaller facets
    const cx = pts.reduce((a, q) => a + q[0], 0) / pts.length, cy = pts.reduce((a, q) => a + q[1], 0) / pts.length
    T.add(loft([pts.map(q => V(q[0], q[1], z0)), pts.map(q => V(q[0], q[1], z1)), pts.map(q => V(cx + (q[0] - cx) * k, cy + (q[1] - cy) * k, z2))]), c, null, O(vary))
  }
  const flip = pts => pts.map(([x, y]) => [-x, y]).reverse()

  for (const s of [-1, 1]) { // legs
    const B = legs[s < 0 ? 0 : 1]
    bx(B, D.boot, 1, .36, 1.35, s * .8, .18, .16); bx(B, D.leatherDk, .8, .4, .85, s * .8, .52, 0); bx(B, D.boot, .98, .32, 1.0, s * .8, .8, 0)
  }
  bx(B, D.leatherDk, 1.9, .4, 1.1, 0, .98, 0)
  bx(B, D.slate, 2.72, .34, 1.8, 0, 1.08, 0); bx(B, D.tunic, 2.62, .7, 1.72, 0, 1.55, 0, 0, 0, 0, .04)
  bx(B, D.leather, 2.5, .5, 1.76, 0, 2.05, 0)
  bx(B, D.tunic, 2.36, 1.1, 1.62, 0, 2.8, 0, 0, 0, 0, .055); bx(B, D.tunic, 2.5, .6, 1.5, 0, 3.6, 0, 0, 0, 0, .055); bx(B, D.tunicDk, 1.7, .22, 1.2, 0, 3.98, 0)
  bx(B, D.steel, .9, .66, .12, 0, 2.02, .9); bx(B, D.steelDk, .5, .3, .06, 0, 2.02, .98)
  bx(B, D.tunicDk, .17, .17, .04, 0, 1.52, .87, 0, 0, Math.PI / 4)
  bx(B, D.leather, .5, .74, .34, -.92, 1.96, .98); bx(B, D.leatherDk, .54, .26, .38, -.92, 2.24, .99); bx(B, D.steel, .1, .1, .04, -.92, 2.12, 1.2)
  // hammer in its belt loop
  bx(B, D.steel, .44, .32, .34, .98, 2.32, 1.06, 0, 0, -.08); bx(B, D.steelDk, .12, .8, .12, .93, 1.9, 1.04, 0, 0, -.08); bx(B, D.leather, .38, .4, .26, .88, 1.6, 1.02)

  // straps over the shoulder, front and back, and the bedroll they carry
  limb(B, D.leather, [1.08, 3.97, .84], [-1.02, 2.3, .9], .12, .46); limb(B, D.leather, [1.08, 3.97, -.84], [-1.1, 2.3, -.9], .12, .46)
  bx(B, D.leather, .5, .16, 1.78, 1.0, 4.0, 0); bx(B, D.leatherDk, .5, .16, 1.3, -1.0, 3.98, 0)
  const roll = at(0, 2.05, -1.3, 0, 0, .14).multiply(at(0, 0, 0, 0, Math.PI / 2, 0)).multiply(at(0, 0, 0, Math.PI / 2))
  B.add(lathe([[.46, -1.15], [.5, -1.05], [.5, 1.05], [.46, 1.15]], 8, 22.5), D.roll, roll, O())
  for (const y of [-.62, .62]) B.add(lathe([[.54, y - .11], [.54, y + .11]], 8, 22.5), D.tie, roll, O())

  // his left arm (picture right), hanging in a fist
  const sleeve = (T, a, b) => [0, 1, 2].forEach(i => { const q = k => a.map((v, j) => lerp(v, b[j], k)); limb(T, [D.tunicLt, D.tunic, D.tunicLt][i], q(i / 3), q((i + 1) / 3 + .02), .74 + i * .1, 1.0 + i * .08) })
  sleeve(A, [1.12, 3.8, 0], [1.5, 2.95, 0]); limb(A, D.skin, [1.5, 3.1, 0], [1.66, 2.5, .05], .72, .74)
  bx(A, D.leather, .8, .92, .84, 1.68, 2.18, .08, 0, 0, .04); bx(A, D.leatherDk, .88, .2, .92, 1.67, 2.5, .08, 0, 0, .04); bx(A, D.leatherDk, .88, .2, .92, 1.69, 1.98, .08, 0, 0, .04)
  bx(A, D.skin, .66, .48, .74, 1.62, 1.52, .16); bx(A, D.skinLt, .2, .3, .3, 1.32, 1.6, .42)
  // his right arm, raised to the axe
  sleeve(B, [-1.12, 3.8, 0], [-1.55, 3.02, .05]); limb(B, D.skin, [-1.5, 3.2, .05], [-1.76, 2.78, .1], .7, .72)
  limb(B, D.leather, [-1.8, 2.76, -.05], [-1.42, 3.12, .86], .76, .8); limb(B, D.leatherDk, [-1.62, 2.94, .4], [-1.54, 3.02, .6], .86, .9)
  for (let i = 0; i < 4; i++) bx(B, i % 2 ? D.skin : '#f59f76', .7, .21, .66, -1.2, 2.94 + i * .215, 1.18)
  bx(B, D.skin, .2, .26, .3, -.78, 3.42, 1.1)

  // axe
  const ax = y => -.9 - .6 * y / 6.25, Z = 1.18
  for (let i = 0; i < 6; i++) limb(X, i % 2 ? D.wood : '#8d5b3d', [ax(i * 1.03 + .02), i * 1.03 + .02, Z], [ax(i * 1.03 + 1.05), i * 1.03 + 1.05, Z], .3, .3)
  bx(X, D.steel, .38, .1, .38, ax(4.55), 4.55, Z, 0, 0, .096); bx(X, D.steel, .38, .1, .38, ax(4.7), 4.7, Z, 0, 0, .096)
  bx(X, D.steelDk, .4, .2, .42, ax(5.08), 5.08, Z, 0, 0, .096); bx(X, D.steelDk, .66, .74, .56, ax(5.55), 5.52, Z, 0, 0, .06)
  bx(X, D.steel, .18, .18, .06, ax(5.55), 5.54, Z + .29, 0, 0, .8)
  const blade = [[-2.72, 6.25], [-2.88, 5.8], [-2.92, 5.35], [-2.85, 4.85], [-2.62, 4.35], [-2.36, 4.85], [-2.32, 5.2], [-1.75, 5.32], [-1.75, 5.8], [-2.32, 5.82], [-2.4, 6.0]]
  const slab = (pts, c, d, z) => X.add(extrude(poly(pts), d), c, at(0, 0, z), O(.02))
  slab(blade, D.steelDk, .2, Z - .1)
  slab([[-2.72, 6.28], [-3.02, 5.85], [-3.08, 5.33], [-3.0, 4.8], [-2.62, 4.3], [-2.72, 4.9], [-2.8, 5.35], [-2.73, 5.85]], D.steel, .24, Z - .12)

  // head
  bx(F, D.skin, 1.3, .95, 1.2, 0, 4.55, 0, 0, 0, 0, .015)
  F.add(loft([[.65, .6, 4.98], [.62, .57, 5.2], [.44, .4, 5.4]].map(([x, z, y]) => [V(-x, y, z), V(x, y, z), V(x, y, -z), V(-x, y, -z)])), D.skinLt, null, O(.012))
  bx(F, D.beard2, 1.44, 1.35, .62, 0, 4.62, -.42, 0, 0, 0, .05); bx(F, D.beard2, 1.2, .3, .7, 0, 5.24, -.36); for (let i = 0; i < 5; i++) bx(F, i % 2 ? D.beard2 : D.beard3, .32, .5 + .12 * (i % 2), .46, (i - 2) * .29, 3.9 - .06 * (i % 2), -.58 + .02 * (i % 2), 0, 0, 0, .04)
  for (const s of [-1, 1]) {
    bx(F, D.beard3, .16, .6, .5, s * .7, 5.0, -.02); bx(F, D.skin, .28, .46, .28, s * .84, 4.7, .12); bx(F, D.nose, .1, .22, .06, s * .87, 4.7, .27)
    bx(F, D.brow, .52, .17, .16, s * .33, 4.96, .65, 0, 0, s * .16); bx(F, '#2a2023', .14, .2, .06, s * .3, 4.77, .61)
    // side locks, then the moustache over them
    const f = s < 0 ? a => a : flip
    const lock = (c, w, h, x, y, z, a = 0) => bx(F, c, w, h, .5, s * x, y, z, 0, 0, s * a, .05), end = (c, x, y, w, h, z) => gem(F, c, [[s * x - w, y], [s * x, y - h], [s * x + w, y], [s * x + w, y + .12], [s * x - w, y + .12]], z - .25, z + .2, z + .27, .7, .04)
    lock(D.beard3, .38, .7, .78, 4.2, .34, .08); lock(D.beard2, .46, .52, .9, 3.7, .62, .1); lock(D.beard3, .44, .52, .95, 3.24, .74, -.06); lock(D.beard3, .38, .36, .86, 2.88, .78, -.12); end(D.beard4, .82, 2.72, .18, .32, .8) // outer lock, stepping out and back in
    lock(D.beard2, .38, .52, .6, 3.34, .9, .06); lock(D.beard3, .34, .36, .57, 2.96, .9, -.08); end(D.beard3, .54, 2.82, .17, .32, .94) // inner lock
    limb(F, D.beard1, [s * .06, 4.44, .96], [s * .64, 3.9, .98], .34, .34); lock('#a3b1c2', .36, .5, .68, 3.7, .86, .12) // moustache: an upside-down V, then hanging down
  }
  bx(F, D.beard4, 1.3, 1.0, .56, 0, 2.95, .72, 0, 0, 0, .035); gem(F, D.beard4, [[-.6, 2.62], [-.3, 2.2], [0, 1.82], [.3, 2.2], [.6, 2.62], [.64, 3.3], [-.64, 3.3]], .5, 1.0, 1.12, .66, .035)
  bx(F, D.beard2, .86, .9, .5, 0, 3.68, .82, 0, 0, 0, .05); gem(F, D.beard2, [[-.42, 3.26], [0, 2.56], [.42, 3.26], [.42, 3.6], [-.42, 3.6]], .7, 1.1, 1.2, .7, .05)
  bx(F, D.beard1, .52, .8, .4, 0, 3.84, .98, 0, 0, 0, .04); gem(F, '#c3d0dc', [[-.25, 3.5], [0, 2.94], [.25, 3.5], [.25, 3.8], [-.25, 3.8]], .8, 1.2, 1.29, .7, .03)
  bx(F, D.nose, .36, .28, .34, 0, 4.63, .74)

  const flat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, flatShading: true }), up = b => { const m = b.build(solidMat); m.material = flat; return m }
  // Each limb hangs from a group placed at its joint, so turning the group bends the joint
  const joint = (name, b, x, y, z) => { const g = new THREE.Group(), m = up(b); g.name = name; g.position.set(x, y, z); m.position.set(-x, -y, -z); g.add(m); return g }
  Object.assign(limbs, { legR: joint('LegRight', legs[0], -.8, 1.05, 0), legL: joint('LegLeft', legs[1], .8, 1.05, 0), arm: joint('ArmLeft', A, 1.15, 3.75, 0), axe: joint('Axe', X, -1.21, 3.25, 1.18) })
  dwarfHead.add(up(F)); body.add(up(B), dwarfHead, limbs.arm, limbs.axe); dwarf.add(body, limbs.legR, limbs.legL)
  const size = new THREE.Box3().setFromObject(dwarf)
  dwarf.scale.setScalar(DOOR_H * .95 / size.max.y) // tallest point is the axe, and even that clears the arch
  world.add(dwarf)
  seed = keep
}`],
  ['const MEADOW = ', '/* ---------- Ember, the tractor', String.raw`const pig = s => critter('Pig', s, { legs: four(.13, .2, .09), legY: .15, legC: '#d98a86', headAt: [0, .36, .3],
  body: b => { b('#eba9a2', .4, .34, .66, 0, .32, 0); b('#f0b8b0', .32, .06, .5, 0, .51, 0); b('#7a5542', .41, .12, .3, 0, .21, -.1); b('#d98a86', .05, .12, .05, .03, .42, -.36, .6) },
  head: b => { b('#eba9a2', .28, .26, .24, 0, .4, .4); b('#d98a86', .16, .12, .08, 0, .36, .55); for (const s of [-1, 1]) { b('#d98a86', .1, .1, .04, s * .1, .55, .42, .5); b('#241c20', .03, .04, .02, s * .08, .45, .525); b('#7a3f42', .025, .04, .02, s * .035, .36, .595) } } })
const MEADOW = { x: 53, z: -2.3, w: 6.6, d: 3 }, STY = { x: 34.8, z: 15.1, w: 1.9, d: 2.1 }
flock.push(...[['#6b4636', 1.2, 51, -2.6, 1], ['#3f3a44', 1.15, 54.6, -1.7, -1.4], ['#a8683f', .78, 52.6, -1.3, .3]].map(([c, s, x, z, f]) => place(cow(c, s), x, z, f, { ...MEADOW, m: .6, v: .26, r: 1.3 })),
  ...[[.95, 34.4, 14.6, 1], [.85, 35.3, 15.6, 3], [.55, 34.5, 15.7, 0]].map(([s, x, z, f]) => place(pig(s), x, z, f, { ...STY, m: .3, v: .22, r: .62 })))
flock.slice(10).forEach((a, i) => { a.g.position.copy(a.p); tell(a.g, i < 3 ? 'cows' : 'pigs') }); tell(flock[9].g, 'oldbarn')
const pondDucks = [0, 1, 2].map(i => { const a = bird('Duck', i ? .6 : .95, i ? '#e9c25a' : '#efe6da', i ? '#d9ae4a' : '#cfc4b4', true); a.g.position.set(POND.x, 0, POND.z); return a })
function stepFarm(dt, t) {
  pumpFan.rotation.z = -t * 1.3; swing.quaternion.copy(swing.userData.base).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), .28 * Math.sin(t * 1.6)))
  pondDucks.forEach((a, i) => { const u = t * .16 - i * .32, x = q => POND.x + .3 + Math.sin(q) * 1.1, z = q => POND.z + Math.cos(q) * .95; a.g.position.set(x(u), .0 + Math.sin(t * 2 + i) * .01, z(u)); a.g.rotation.y = Math.atan2(x(u + .02) - x(u), z(u + .02) - z(u)) })
}

/* ---------- Ember, the tractor`],
  [' solids, flock, ducks,', ' ground, toWater,', String.raw` solids, flock, dog, ground, toWater,`],
  ['diffuseColor.rgb = clamp(', 'int kind = int(vGrain.w', String.raw`int kind = int(vGrain.w`],
  ['const ember = new THREE.Group()', 'rack = new THREE.Group()', String.raw`const ember = new THREE.Group(), cart = new THREE.Group(), cabDoor = new THREE.Group(), helm = new THREE.Group(), emberWheels = [], steerers = [], spare = limbs.axe.clone()`],
  ['rack.position.copy(trac(', '// where his axe hangs while he drives', String.raw`spare.position.copy(trac(0, 2.23, -.025)); spare.rotation.set(Math.PI / 2, 0, 1.475); spare.name = 'AxeOnRack'; spare.visible = false; ember.add(spare)`],
  ['spotAt(\'wood\',', ' STUMP.x', String.raw`spotAt('wood', -2.1, 6.6, STUMP.x`],
  ['open: 0, v: 0, gait: 0,', 'hi: 0 }', String.raw`open: 0, carry: 0, v: 0, gait: 0, phase: 0, face: rad(12), turn: 0, bend: 0, lift: 0, chop: 0, bucket: false, full: 0, t: 0 }`],
  ['// What he carries: his bucket', '// The drops and the grain that fly while he works', String.raw`// Bucket, and the drops or grain that fly while he works
const bucket = new THREE.Group(), pail = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, .04, 9), new THREE.MeshStandardMaterial({ color: '#6fb3c8', roughness: .5 })); bucket.name = 'Bucket'
bucket.add(new Batch().add(lathe([[.4, -1.05], [.52, -.25], [.44, -.25], [.36, -.9]], 9), C.timber, null, { ink: false, vary: .04 }).add(lathe([[.5, -.6], [.52, -.48]], 9), C.iron, null, NOINK).add(new THREE.TorusGeometry(.46, .035, 4, 10, Math.PI), C.iron, at(0, -.28, 0), NOINK).build(petMat, 'Pail'), pail)
pail.position.y = -.4; bucket.position.set(.47, -2.35, .2); bucket.visible = false; limbs.arm.add(bucket)`],
  ['// square up first, so that', 'the door frame', String.raw`// square up first, so the axe clears the jamb`],
  ['const run = THREE.MathUtils.clamp((w.v - 1.1)', 'side = (wet ? 1 : -1) * (.3 + s * (wet ? .1 : .4) * k)', String.raw`w.gait = damp(w.gait, Math.min(1, w.v / .3), 8, dt); w.phase += w.v * dt / lerp(.36, .62, fast) * Math.PI * 2
  const g = w.gait, a = Math.sin(w.phase), lift = Math.abs(Math.cos(w.phase)), swing = lerp(.55, .8, fast)
  const hub = Math.hypot(q.x - HUB.x, q.z - HUB.z)
  dwarf.position.set(q.x, Math.max(ground(q), indoors ? FLOOR * (1 - THREE.MathUtils.smoothstep(hub, 2.26, 2.5)) : 0), q.z)
  const inside = ease(drive.hop, .48, .78); if (drive.hop) dwarf.position.copy(climb())
  dwarf.rotation.set(ember.rotation.x * inside, w.face + w.turn, 0, 'YXZ'); body.scale.x = 1 - .1 * inside // elbows in, it is a small cab
  const racked = ease(drive.hop, .4, .52); limbs.axe.scale.setScalar(Math.max(.001, 1 - racked)); spare.visible = racked > 0; spare.scale.setScalar(dwarf.scale.x * racked)
  limbs.legR.rotation.x = -a * swing * g; limbs.legL.rotation.x = a * swing * g
  // What his hands are doing
  const beat = (w.t - (w.began || 0)), hit = act === 'chop' ? (beat * .75) % 1 : 0
  w.bend = damp(w.bend, act === 'fill' ? .34 * ease(beat, .3, 1.4) * (1 - ease(beat, 2.6, 3.6)) : act === 'water' ? .12 : act === 'chop' ? .06 + .2 * ease(hit, .5, .62) * (1 - ease(hit, .7, .95)) : 0, 9, dt)
  w.lift = damp(w.lift, { fill: .55, water: 1.15, warm: 1.25, feed: .75 + .35 * Math.sin(t * 4) }[act] || 0, 6, dt)
  w.chop = damp(w.chop, act === 'chop' ? 1 : 0, 6, dt)
  limbs.arm.rotation.x = -a * (w.bucket ? .12 : .5) * g - w.lift - (1.05 + drive.steer * .3) * inside
  bucket.visible = w.bucket && !indoors; pail.visible = w.full > .3; bucket.rotation.x = -limbs.arm.rotation.x - w.bend + (act === 'water' ? .95 + .2 * Math.sin(t * 3) : 0)
  body.position.y = (lift - 1) * .1 * g; body.rotation.set(.05 * g * (1 + fast) + w.bend, a * .07 * g, a * .035 * g)
  // On the move the axe rests on his shoulder, closer to upright around the furniture; standing, he plants it
  const lean = indoors ? lerp(.3, .96, THREE.MathUtils.smoothstep(hub, .5, 1.2) * (1 - THREE.MathUtils.smoothstep(hub, 2.4, 2.7))) : .96
  w.carry = damp(w.carry, indoors || w.bucket || drive.hop ? 1 : Math.min(1, w.v / .3), 8, dt)
  const rest = -w.carry * (lean + .03 * lift * g), swingAxe = lerp(-.75, 1.05, ease(hit, .45, .6) * (1 - ease(hit, .72, 1)))
  limbs.axe.rotation.set(lerp(rest, swingAxe, w.chop), lerp(-w.carry, 1, w.chop) * Math.PI / 2, 0); limbs.axe.position.y = 3.25 + w.chop * .5
  body.scale.y = 1 + Math.sin(t * 1.7) * .006 * (1 - g)
  dwarfHead.rotation.y = act && act !== 'look' ? damp(dwarfHead.rotation.y, 0, 6, dt) : .16 * Math.sin(t * .5) * THREE.MathUtils.smoothstep(Math.sin(t * .23), -.2, .5) * (1 - g * .5) - body.rotation.y
  const f = V(Math.sin(w.face), 0, Math.cos(w.face)), wet = act === 'water' || (act === 'fill' && beat > 1.2 && beat < 2.6)
  drops.forEach((m, i) => { // poured from the bucket, or thrown by hand
    m.visible = wet || act === 'feed'; if (riding) m.visible = false; if (!m.visible) return
    const k = (t * (wet ? 1.7 : 1.1) + m.userData.o) % 1, s = Math.sin(i * 7.3), out = act === 'fill' ? .55 + .25 * s * k : wet ? .62 + .5 * k : .35 + 1.0 * k * (1 + .3 * s), side = .3 + s * (wet ? .1 : .4) * k`],
  ['  dog: [\'', '  tractor: [\'', String.raw`  tractor: ['`],
  [' if (s === \'dog\')', 'const q = placeOf(s)', String.raw` const q = placeOf(s)`],
  [' hero, stepDwarf,', ' stepAnimals,', String.raw` stepDwarf, stepAnimals,`],
  ['BARK = 15,', ' FUR = 17', String.raw`BARK = 15, MORTAR = 16`],
  ['  } else if (k == ${FUR})', '} else if (k == ${BARK})', String.raw`  } else if (k == ${"$"}{BARK})`],
  ['  if (name === \'Dog\') return', '  if (BEASTS.test(name)) return CLOTH', String.raw`  if (BEASTS.test(name)) return CLOTH`],
  ['key: \'other\' + see, see }); twin(m, m.geometry, q)', '// now water, now grain', String.raw`key: 'other' + see, see }); twin(m, m.geometry, q)`]
]
