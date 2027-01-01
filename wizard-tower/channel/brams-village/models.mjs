// CHARACTERS=../../characters node models.mjs <folder> 1 : the characters for art.mjs as models with jobs.json, for ../../characters/bram-sheet/render.py
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'
const here = process.env.CHARACTERS || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), [out, scale = 2] = process.argv.slice(2), three = pathToFileURL(path.join(process.env.FILM_DEPS || path.join(here, '../film/node_modules'), 'three/build/three.module.js')).href
const load = f => import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(here, f), 'utf8').replace("from 'three'", `from '${three}'`)))
const THREE = await import(three), { bram, Blocks, PAINT, loft, axeMesh, hammerMesh, lampMesh, rollMesh, FACES, POSES } = await load('bram.js'), { animal, CAST } = await load('animals.js'); fs.mkdirSync(out, { recursive: true })
const { sin, cos, PI } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z), UNIT = 1.1134 / 5.4 // one of his own units, in metres
const jobs = [], r = n => +n.toFixed(4)
const see = o => { while (o) { if (!o.visible) return false; o = o.parent } return true }
function model(name, roots, dye) { // writes what can be seen as plain triangles, in his units
  const pos = [], col = [], kind = [], v = V()
  for (const [root, M0 = new THREE.Matrix4()] of roots) { root.updateMatrixWorld(true); root.traverse(m => { if (!m.isMesh || !see(m)) return; const P = m.geometry.attributes.position, C = m.geometry.attributes.color, ix = m.geometry.index, M = M0.clone().multiply(m.matrixWorld), n = ix ? ix.count : P.count
    for (let k = 0; k < n; k++) { const i = ix ? ix.getX(k) : k; v.fromBufferAttribute(P, i).applyMatrix4(M); pos.push(r(v.x), r(v.y), r(v.z)); const c = [C.getX(i), C.getY(i), C.getZ(i)]; col.push(...(dye ? dye(c) : c).map(r)) } kind.push(...(m.userData.stuff || Array(n / 3).fill(0))) }) }
  fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify({ meshes: [{ pos, col, kind }] })); return pos
}
const places = {}, rad = a => a * PI / 180
function shoot(name, src, pos, { px, az = 0, el = 3, side = .8, low = .55, crop, ...o }) { // the picture is cut to what can be seen, with room for the shadow; places says where he stands in it
  const [ca, sa, ce, se] = [cos(rad(az)), sin(rad(az)), cos(rad(el)), sin(rad(el))]; let l = 1e9, q = -1e9, t = -1e9; for (let i = 0; i < pos.length; i += 3) { const [x, y, z] = pos.slice(i, i + 3), u = x * ca - z * sa; l = Math.min(l, u); q = Math.max(q, u); t = Math.max(t, y * ce - (x * sa + z * ca) * se) }
  const [L, R_, B, T] = crop || [l - side, q + side, -low, t + .12], w = R_ - L, h = T - B, c = (L + R_) / 2, W = Math.round(w * px * scale), H = Math.round(h * px * scale); places[name] = { w: W / scale, h: H / scale, x: -L * px, y: T * px, l: l * px, r: q * px, t: t * px, side: side * px, low: low * px }
  jobs.push({ model: src + '.json', out: name + '.png', size: [W, H], ortho: h, at: [c * ca, (T + B) / 2 / ce, -c * sa], az, el, ...o })
}


const b = bram(), back = new THREE.Matrix4().makeScale(1 / UNIT, 1 / UNIT, 1 / UNIT), his = o => { b.pose(o); return [[b.group, back]] }
const J = (name, src, h, w, at, o = {}) => jobs.push({ model: src + '.json', out: name + '.png', size: [Math.round(w * 200 * +scale), Math.round(h * 200 * +scale)], ortho: h, at, az: 0, el: 4, fov: 24, floor: false, samples: 64, ...o })
const grin = { brow: -.35, up: .9, wide: 1, smile: 1.15, mouth: 'laugh' }
// profile: only his head and shoulders, both arms hanging
model('face', his({ bare: true, nod: -.05, tilt: -.07, face: grin })); J('face', 'face', 4.3, 4.6, [0, 4.15, 0], { az: -12, el: 2 })
model('tall', his({ nod: -.05, tilt: .05, face: grin })); J('tall', 'tall', 6.6, 5.4, [0, 2.9, 0], { az: 10, el: 2 })
// waving
model('wave', his({ ...POSES.wave, nod: -.04, face: grin })); J('wave', 'wave', 7.4, 6.6, [0, 3.4, 0], { az: 6, el: 3 })
// stuck in the snow, shouting
const shout = { nod: -.08, tilt: .10, bare: true, armR: { up: .1, out: 2.45, bend: .18, side: .1, hand: 'open', wrist: [0, 1.3, 0] }, armL: { up: .1, out: 2.45, bend: .18, side: .1, hand: 'open', wrist: [0, 1.3, 0] }, face: { brow: -.9, up: 1.3, wide: 1, smile: -.2, mouth: 'oh' } }
model('stuck', his(shout)); J('stuck', 'stuck', 6.4, 7.6, [0, 4.1, 0], { az: 4, el: 4 })
const beast = (name, kind, az, mood, t, o = {}, crop) => { const a = animal(kind, o.make); a.act(o.move || 'stand', t, { mood, much: 1, look: o.look || [0, 0], say: o.say }); a.group.rotation.y = az * PI / 180; const pos = model(name, [[a.group, back]]); const bx = new THREE.Box3().setFromArray(pos), c = bx.getCenter(V()), s = bx.getSize(V()); J(name, name, s.y * 1.3, Math.max(s.x, s.z * .6) * 1.55, [c.x, c.y, c.z], { el: 4 }); console.log(name, s.toArray().map(r)) }
beast('lion', 'lion', 28, 'happy', 0.2, { say: .55, look: [-.25, .05] })
beast('lionO', 'lion', 35, 'surprised', 0.2, { say: .8, look: [-.15, -.05] })
beast('elephant', 'elephant', -30, 'happy', .2, { say: .6, look: [.15, .1] })
beast('zebra', 'zebra', 32, 'happy', 0.2, { say: .5, look: [-.3, .05] })
if (0) beast('hippo', 'hippo', -32, 'happy', .2, { say: .5, look: [.3, .1] })
beast('giraffe', 'giraffe', -30, 'happy', .2, { say: .4, look: [.3, .1] })
beast('dog', 'dog', -28, 'happy', .2, { say: .6, look: [.2, .2] })
if (0) beast('warthog', 'warthog', 30, 'happy', .2, { say: .4, look: [-.2, .1] })
{ const B = new Blocks(7), rnd = (() => { let q = 5; return () => (q = q * 16807 % 2147483647) / 2147483647 })(); const ball = (x, y, z, k) => { const g = new THREE.IcosahedronGeometry(k, 1); g.scale(1.15, .85, 1); B.put(g, ['#ffffff', '#eef6ff', '#e2eeff'][rnd() * 3 | 0], new THREE.Matrix4().makeRotationY(rnd() * 6).setPosition(x, y, z), { vary: .02 }) }
  for (let i = -9; i <= 9; i++) { ball(i * 1.0 + rnd() * .3, -.35 + .5 * Math.min(1, Math.abs(i) / 3) + rnd() * .35, 1.6 + rnd() * .5, 1.0 + rnd() * .35); ball(i * 1.0 + .5, -1.5, 2.4, 1.3) } model('snow', [[B.mesh()]]); J('snow', 'snow', 4, 16, [0, -.3, 0], { el: 6 }) }
fs.writeFileSync(path.join(out, 'jobs.json'), JSON.stringify(jobs)); console.log(jobs.length)
