// node models.mjs <folder> [scale] : builds every picture of Bram's character sheet as a small model file, with jobs.json, the list for render.py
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

/* ---------- things around him ---------- */
function stage(name) {
  const B = new Blocks(3)
  if (name === 'anvil') { const I = '#4a5770', W = PAINT.wood, x = .35, z = 2.75; B.box(W, 1.5, .95, 1.3, x, .48, z); B.box(PAINT.iron, 1.55, .12, 1.35, x, .30, z); B.box(PAINT.iron, 1.1, .26, .9, x, 1.08, z); B.box(PAINT.iron, .62, .34, .56, x, 1.36, z); B.box(I, 1.9, .42, .84, x, 1.72, z); B.box(I, .7, .26, .56, x + 1.18, 1.76, z)
    B.box('#ff8f3d', .95, .15, .24, -.12, 2.01, z - .05); B.beam(PAINT.iron, [.34, 2.01, z - .05], [1.95, 2.50, 1.98], .15, .15) } // a rod with a glowing end
  if (name === 'stump') { const ring = (q, y) => Array.from({ length: 10 }, (_, i) => { const a = i / 10 * PI * 2, k = q * (1 + .05 * sin(i * 2.4)); return V(sin(a) * k, y, cos(a) * k * .82 - .12) }), o = { vary: .012 }; B.put(loft([ring(1.72, 0), ring(1.46, .32), ring(1.36, 1.82)]), '#8a6242', null, { vary: .035 }); B.put(loft([ring(1.28, 1.82), ring(1.28, 1.87)]), '#d3a878', null, o); B.put(loft([ring(.86, 1.87), ring(.86, 1.885)]), '#c0926a', null, o); B.put(loft([ring(.48, 1.885), ring(.48, 1.90)]), '#d3a878', null, o) }
  if (name === 'door') { // the doorway of the wizard's tower: 1.363 m high inside
    const ri = 2.143, hj = 4.468, ro = 3.55, S = ['#9a94a0', '#8a8591', '#a8a1ab']; for (const s of [-1, 1]) [1.5, 1.5, 1.468].reduce((y, h, i) => { B.box(S[i], ro - ri + (i % 2 ? .1 : .32), h - .05, 2.3, s * (ri + (ro - ri) / 2 + (i % 2 ? .05 : .16)), y + h / 2, 0); return y + h }, 0)
    for (let i = 0; i < 7; i++) { const a = (i + .5) / 7 * PI, m = new THREE.Matrix4().makeTranslation(-cos(a) * (ri + ro) / 2, hj + sin(a) * (ri + ro) / 2, 0).multiply(new THREE.Matrix4().makeRotationZ(-a + PI / 2)); B.put(new THREE.BoxGeometry(1.24, ro - ri + (i === 3 ? .35 : 0), i === 3 ? 2.5 : 2.3), S[i % 3], m) }
    B.slab('#6f6a78', [[-3.0, 0], [3.0, 0], ...Array.from({ length: 9 }, (_, i) => [cos(i / 8 * PI) * 3.0, hj + sin(i / 8 * PI) * 3.0])], -.95, .3) // the wall behind, so that nothing shows through
    for (const [x, h] of [[-1.42, 5.7], [0, 6.5], [1.42, 5.7]]) B.box('#a16742', 1.36, h, .3, x, h / 2, -.45); for (const y of [1.3, 4.1]) B.box(PAINT.iron, 4.1, .34, .12, 0, y, -.27); B.box(PAINT.iron, .3, .5, .3, 1.35, 2.75, -.2)
    B.box('#8a8591', 7.4, .22, 3.0, 0, -.02, .3) }
  return B.mesh()
}

/* ---------- what he does ---------- */
const VIEW = { walk: 38, wave: 0, point: -6, axe: 16, back: 205, forge: -38, lamp: -6, cheer: 0, sit: 30 }, AROUND = { forge: 'anvil', sit: 'stump' } // where the camera stands, and what he needs around him
const b = bram(), back = new THREE.Matrix4().makeScale(1 / UNIT, 1 / UNIT, 1 / UNIT), his = (o, around) => { b.pose(o); return [[b.group, back], ...(around ? [[stage(around)]] : [])] }
let pos = model('stand', his({})); for (const [n, az] of [['front', 0], ['front34', -42], ['side', -90], ['back34', -138], ['back', 180]]) shoot('turn-' + n, 'stand', pos, { px: 80, az })
pos = model('hero', his({ axe: 'ground', armR: { to: [-1.14, 2.62, 1.22], elbow: [-1, -.9, -.4], hand: 'grip', palm: [1, 0, 0], fingers: [.12, .1, 1] } })); shoot('hero', 'hero', pos, { px: 111 })
const trunk = [b.arms.L.up, b.arms.R.up, ...b.joints.body.children.filter(m => m.isMesh)]; for (const [n, o] of Object.entries(FACES)) { const g = his({ bare: true, empty: true, ...o }); trunk.forEach(m => m.visible = false); shoot('face-' + n, 'face-' + n, model('face-' + n, g), { px: 84, az: -10, crop: [-1.5, 1.5, 3.12, 5.72], floor: false }) } trunk.forEach(m => m.visible = true)
for (const n of process.env.ALL ? Object.keys(VIEW) : Object.keys(VIEW).filter(n => n !== 'sit')) shoot('pose-' + n, 'pose-' + n, model('pose-' + n, his(POSES[n], AROUND[n])), { px: 40, az: VIEW[n], el: 5, side: .5, low: .5 })
{ const lean = new THREE.Matrix4().makeRotationZ(PI / 2 - .285).setPosition(1.0, 1.016, 0); for (const [n, m, y, az, px] of [['axe', axeMesh(), 0, -24, 57], ['hammer', hammerMesh(), .35, -40, 47], ['lamp', lampMesh(), 2.18, 20, 45], ['roll', rollMesh(), .51, -28, 50]]) { m.position.y = y; const p = model('prop-' + n, [[m, n === 'axe' ? lean : undefined]]); shoot('prop-' + n, 'prop-' + n, p, { px, az, el: 8, side: .4, low: .5 }) } }
{ // everybody in a row, by height
  const list = [], put = (o, name, w0) => { o.updateMatrixWorld(true); const q = new THREE.Box3(), v = V(); o.traverse(m => { if (m.isMesh && see(m)) { const g = m.geometry.attributes.position; for (let i = 0; i < g.count; i++) q.expandByPoint(v.fromBufferAttribute(g, i).applyMatrix4(m.matrixWorld)) } }); return { o, name, q } }, door = new THREE.Group(); door.add(stage('door')); door.scale.setScalar(UNIT); b.pose({}); const friends = CAST.map(k => { const a = animal(k); a.act('stand', 0); a.group.rotation.y = -.55; return a }).sort((p, q) => p.size - q.size)
  let x = 0; const row = [put(door, 'door'), put(b.group, 'Bram'), ...friends.map(a => put(a.group, a.name))]; for (const e of row) { const w = e.q.max.x - e.q.min.x; e.o.position.x += x - e.q.min.x; e.mid = x + w / 2; x += w + (e.name === 'door' ? .10 : .16); e.o.updateMatrixWorld(true) }
  shoot('row', 'row', model('row', row.map(e => [e.o, back])), { px: 100 * UNIT, el: 2, side: .8, low: 1.0, sun: true }); places.row.each = row.map(e => ({ name: e.name, x: e.mid * 100, tall: +e.q.max.y.toFixed(2) })); console.log(row.map(e => `${e.name} ${e.q.max.y.toFixed(3)}`).join(', ')) }
fs.writeFileSync(path.join(out, 'places.json'), JSON.stringify(places)); fs.writeFileSync(path.join(out, 'jobs.json'), JSON.stringify(jobs)); console.log(jobs.length, 'pictures')
