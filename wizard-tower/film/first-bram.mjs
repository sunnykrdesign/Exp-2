/* The first Bram and the first dog. Only Bram's left arm could move, and his right one was always bent round his axe; the dog was sixteen boxes. The thirteen stories up to
   The New Year Promise were filmed with them, and open.mjs puts them back for those, so that they still come out as they are. New stories get the Bram and the dog who live on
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
  ['/* Bram\'s dog. The model and all its joints', '/* ---- end of the dog ---- */\n', String.raw`const dogOf = () => critter('Dog', .95, { legs: four(.085, .17, .075), legY: .19, legC: '#f2e2c9', headAt: [0, .42, .2],
  body: b => { b('#c98448', .24, .22, .5, 0, .3, 0); b('#f2e2c9', .2, .1, .4, 0, .2, .03); b('#b1504a', .25, .07, .08, 0, .38, .22); b('#c98448', .07, .2, .07, 0, .47, -.27, .5); b('#f2e2c9', .06, .07, .06, 0, .56, -.3, .5) },
  head: b => { b('#c98448', .24, .22, .22, 0, .5, .3); b('#f2e2c9', .13, .1, .13, 0, .45, .45); b('#241c20', .06, .05, .04, 0, .49, .52); for (const s of [-1, 1]) { b('#8a5530', .06, .16, .1, s * .14, .5, .27); b('#241c20', .035, .045, .02, s * .065, .545, .412) } } })
`],
  ['  stepFarm(dt, t); stepDog(dt, t)', '/* ---- end of the dog\'s day ---- */\n', String.raw`  // The dog keeps to the dwarf's footsteps, and sits when he stops. It waits outside when he goes in.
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
