/* A stage for stories by day, on the green island, with Bram and the animals who live there now (../characters/bram.js and animals.js). The first one played on it is The Kite That Wouldn't Come Down.
   A story names it with "stage": "day" and "summer": true in its .json; open.mjs then puts the story's own shots and titles where this file has its empty ones.
   crash.js is the stage of the thirteen stories before, which are acted by the first Bram. Every picture is worked out from its time alone, so the frames can be drawn in any order.
   What a story finds here:
     actor(), thing(), paint(), card()   making props; whatever is made this way waits off stage until a shot calls it in
     play('cow')                         an animal of the farm; act(a, u, w, turn, 'eat', T, { mood }) puts it on stage
     me(u, w, turn, { ... })             Bram, with any pose of hero.pose(); says(T) moves his mouth while he speaks
     P.p(u, w, y)                        a place as the camera sees it: u to the right, w towards us, y above the ground
     shot(u, h, w,  U, H, W,  fov, {})   a camera at the first place that looks at the second
     cord(), rope(), sparkle(), wind()   string, stars and blown leaves
     glowAt(p, colour, power, reach)     the light of a lantern, for a shot with night: 1 */
{ // its own scope, so names here cannot clash with the scene's
const STORY = window.STORY, FPS = 30, LENGTH = STORY.length, TALL = !!window.FILM_TALL, [FW, FH] = TALL ? [1080, 1920] : [1920, 1080]
const v2 = () => window.tower.v2, k01 = (a, b, x) => ease(x, a, b), lin = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a))), hump = (a, b, x) => Math.sin(Math.PI * lin(a, b, x)), mixV = (a, b, k) => a.clone().lerp(b, k)
const rand = (i, n = 1) => { const q = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return q - Math.floor(q) }, back = (p, a = 2.70158) => p <= 0 ? 0 : p >= 1 ? 1 : 1 + a * (p - 1) ** 3 + (a - 1) * (p - 1) ** 2
const from = (c, az, el, d) => V(c.x + Math.sin(rad(az)) * Math.cos(rad(el)) * d, c.y + Math.sin(rad(el)) * d, c.z + Math.cos(rad(az)) * Math.cos(rad(el)) * d), facing = (a, b) => Math.atan2(b.x - a.x, b.z - a.z) * 180 / Math.PI
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), gy = (x, z) => landY(x, z)

/* ---------- making things ---------- the same small blocks as Bram, so everybody belongs to one family */
const cut = v => Math.max(1, Math.round(v / .42)), quiet = vary => ({ vary, ink: false, quads: true })
const made = f => { const B = new Batch(); f((c, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0, vary = .025) => B.add(new THREE.BoxGeometry(w, h, d, cut(w), cut(h), cut(d)), c, at(x, y, z, rx, ry, rz), quiet(vary)), B); return B.build(petMat) }
const STAGE = [], READY_ = [], actor = (name = 'Gift', parent = world) => { const g = new THREE.Group(); g.name = name; parent.add(g); if (parent === world) STAGE.push(g); return g }
const thing = f => { const g = actor(); g.add(made(f)); return g }
const tube = (B, c, r, pts) => { for (let i = 1; i < pts.length; i++) { const [g, m] = beam(pts[i - 1], pts[i], r); B.add(g, c, m, quiet(.02)) } }
const vanish = (mesh, test) => { const p = mesh.geometry.attributes.position; for (const [a, n, c] of PARTS.get(mesh.geometry)) { const b = new THREE.Box3(), q = V(0, 0, 0); for (let i = a; i < a + n; i++) b.expandByPoint(q.fromBufferAttribute(p, i)); if (test(c, b)) { b.getCenter(q); for (let i = a; i < a + n; i++) p.setXYZ(i, q.x, q.y, q.z) } } p.needsUpdate = true } // parts folded up to nothing
const inside = (x0, x1, y0, y1, z0, z1) => { const q = new THREE.Box3(V(x0, y0, z0), V(x1, y1, z1)); return (c, b) => q.containsBox(b) }
world.traverse(m => m.isMesh && PARTS.has(m.geometry) && m.name === 'FarmLand' && vanish(m, inside(39.2, 47.4, -.4, .4, 3.1, 8.8))) // an open lawn before the farmhouse, without the raised bed
const paint = (w, h, f) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.draw = () => { f(c.getContext('2d'), w, h); t.needsUpdate = true }; return t }
const cloth = (map, o = {}) => v2().std({ map, side: THREE.DoubleSide, roughness: .95, ...o }, { kind: v2().kinds.PLAIN, key: 'paper', snow: false }) // for READY_, once version 2 is there
class Puffs { // soft round spots that always face the camera: dust, sparks, smoke, snow
  constructor(n, add, order = 0, solid = false) { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)).setIndex([0, 1, 2, 0, 2, 3]); this.a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.c = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('aAt', this.a).setAttribute('aTint', this.c); this.max = n; this.n = 0
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: !solid, depthWrite: solid, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, vertexShader: 'attribute vec4 aAt, aTint; varying vec2 vQ; varying vec4 vT; void main() { vQ = position.xy; vT = aTint; vec4 m = viewMatrix * vec4(aAt.xyz, 1.); m.xy += position.xy * aAt.w; gl_Position = projectionMatrix * m; }', fragmentShader: 'varying vec2 vQ; varying vec4 vT; void main() { float d = 1. - dot(vQ, vQ); if (d <= 0.) discard; gl_FragColor = ' + (solid ? 'vec4(vT.rgb * (.55 + .9 * d), 0.)' : 'vec4(vT.rgb, vT.a * d * d)') + '; }' })); this.m.frustumCulled = false; this.m.renderOrder = order; scene.add(this.m) }
  put(x, y, z, size, r, g, b, a = 1) { if (this.n >= this.max || a <= .003 || size <= 0) return; const i = this.n++; this.a.setXYZW(i, x, y, z, size); this.c.setXYZW(i, r, g, b, a) }
  done() { this.m.geometry.instanceCount = this.n; this.a.needsUpdate = this.c.needsUpdate = true; this.n = 0 } }
const smoke = new Puffs(500, false, 4), dust = new Puffs(1600, true, 5)
const GOLD = [[3.4, 1.9, .55], [3.8, 2.7, 1.3], [3.0, 1.3, .35]], gold = (p, size, a, i = 0, k = 1) => { const c = GOLD[i % 3]; dust.put(p.x, p.y, p.z, size, c[0] * k, c[1] * k, c[2] * k, a) }
const lay = (g, x, y, z, turn = 0, s = 1, rx = 0, rz = 0) => { g.visible = true; g.position.set(x, y, z); g.rotation.set(rx, rad(turn), rz, 'YXZ'); g.scale.setScalar(s) }
const sparkle = (p, s, n, { v = 1.3, life = 1, size = .05, up = .4, a = 1 } = {}) => { if (s < 0 || s > life) return; const e = (1 - Math.exp(-3 * s)) / 3; for (let i = 0; i < n; i++) { const q = i * 2.39996, y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), w = v * (.4 + .9 * rand(i, 3)); gold(V(p.x + Math.sin(q) * r * w * e, p.y + y * w * e + up * s - .9 * s * s, p.z + Math.cos(q) * r * w * e), size * (.5 + rand(i, 4)) * (1 - .5 * s / life), a * (1 - s / life) * (.6 + .4 * Math.sin(s * 25 + i)), i) } }
const STRING = ['#fff3d0', '#e5423a', '#8a5f40'].map((c, i) => Array.from({ length: [170, 70, 40][i] }, () => thing((b, B) => B.add(new THREE.CylinderGeometry(1, 1, 1, 6).rotateX(Math.PI / 2).translate(0, 0, .5), c, null, quiet(0))))), tied = [0, 0, 0] // kite string, ribbon, wood
const cord = (a, b, r = .012, c = 0) => { const g = STRING[c][tied[c]++]; if (!g) throw Error('no string left'); g.visible = true; g.position.copy(a); g.lookAt(b); g.scale.set(r, r, a.distanceTo(b)) }
const line_ = (pts, r, c) => { for (let i = 1; i < pts.length; i++) cord(pts[i - 1], pts[i], r, c) }, sagging = (a, b, sag, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const q = mixV(a, b, i / n); q.y -= sag * Math.sin(i / n * Math.PI); return q }), rope = (a, b, sag = 0, n = 8, r, c) => line_(sagging(a, b, sag, n), r, c)

/* ---------- by night ---------- a shot with night: 1 is lit by the moon; moon: [compass, height, size] hangs it in the sky, and glowAt() is the light of a lantern */
const moonTex = paint(1024, 1024, (x, w) => { const c = w / 2, r = c - 6; x.clearRect(0, 0, w, w); x.save(); x.beginPath(); x.arc(c, c, r, 0, 7); x.clip(); const g = x.createRadialGradient(c * .8, c * .78, r * .1, c, c, r); g.addColorStop(0, '#fff6e2'); g.addColorStop(.7, '#f1e2c4'); g.addColorStop(1, '#cbb893'); x.fillStyle = g; x.fillRect(0, 0, w, w); x.filter = 'blur(16px)'
  for (const [a, b, s, q] of [[.36, .34, .17, .26], [.52, .27, .11, .22], [.62, .42, .13, .24], [.33, .55, .10, .18], [.47, .5, .08, .14], [.7, .6, .07, .16], [.42, .74, .09, .12], [.24, .42, .08, .2], [.6, .77, .06, .12]]) { x.fillStyle = `rgba(120,116,138,${q * 2.3})`; x.beginPath(); x.ellipse(a * w, b * w, s * w, s * w * .8, a * 5, 0, 7); x.fill() } x.filter = 'blur(2px)'; for (let i = 0; i < 46; i++) { const a = rand(i, 1) * w, b = rand(i, 2) * w, s = 5 + rand(i, 3) ** 3 * 44; x.fillStyle = 'rgba(128,122,142,.22)'; x.beginPath(); x.arc(a, b, s, 0, 7); x.fill(); x.fillStyle = 'rgba(255,250,236,.30)'; x.beginPath(); x.arc(a - s * .16, b - s * .16, s * .78, 0, 7); x.fill() } x.restore() })
const moon = new THREE.Mesh(new THREE.CircleGeometry(1, 72), new THREE.MeshBasicMaterial({ map: moonTex, transparent: true, depthWrite: false })); moon.renderOrder = -5; moon.frustumCulled = false; moon.visible = false; scene.add(moon); stars.renderOrder = -6; READY_.push(() => moonTex.draw())
const SPARE = [candle, fire, lamps[3], lamps[2], lamps[1], lamps[0]], homeOf = SPARE.map(l => [l.position.clone(), l.color.clone(), l.distance]); let borrowed = 0
const glowAt = (p, c, power, reach = 6) => { const l = SPARE[borrowed++]; if (!l) return; l.position.copy(p); l.color.set(c); l.intensity = power; l.distance = reach } // lamps of the far-off tower are lent to the farm, so there are never more of them

/* ---------- the cast ---------- */
const play = (kind, o) => { const a = cast(kind, o); STAGE.push(a.group); a.group.rotation.order = 'YXZ'; return a }
const blend = (a, b, k) => Object.fromEntries(Object.keys(a).map(q => [q, Array.isArray(a[q]) ? a[q].map((v, i) => lerp(v, b[q][i], k)) : lerp(a[q], b[q], k)]))
const stand_ = (a, u, w, turn, y = 0) => { const p = P.p(u, w, y); a.group.visible = true; a.group.rotation.set(0, 0, 0); a.at(p.x, p.z, P.a + turn, p.y); return a }
const act = (a, u, w, turn, move, t, o = {}, f) => { stand_(a, u, w, turn, o.up); const d = a.dials(move, t, o); f?.(d, a); a.set(d); return a } // f turns the dials of a move by hand
const actTo = (a, u, w, turn, A, B, k, f) => { stand_(a, u, w, turn); const d = k <= 0 ? a.dials(...A) : k >= 1 ? a.dials(...B) : blend(a.dials(...A), a.dials(...B), k * k * (3 - 2 * k)); f?.(d, a); a.set(d); return a } // from one look to another without a jump
const actGo = (a, u0, w0, u1, w1, t0, t1, T, move = 'walk', o = {}, f) => { // goes there on its own feet; its feet carry it as far as it really gets
  const p = P.p(u0, w0), q = P.p(u1, w1), far = Math.hypot(q.x - p.x, q.z - p.z), k = lin(t0, t1, T), e = k * k * (3 - 2 * k), turn = Math.atan2(u1 - u0, w1 - w0) * 180 / Math.PI, gait = k <= 0 || k >= 1 ? 0 : Math.min(1, 6 * k, 6 * (1 - k)); stand_(a, lerp(u0, u1, e), lerp(w0, w1, e), lerp(turn, o.turn ?? turn, k01(.8, 1, k)))
  const d = blend(a.dials('stand', T, o), { ...a.after(move, far * e) }, gait); d.brow = a.now?.brow ?? 0; f?.(d, a); a.set(d); return a }
const headOf = a => { a.group.updateMatrixWorld(true); return a.spots.head.getWorldPosition(V(0, 0, 0)) }, mouthOf = a => { a.group.updateMatrixWorld(true); return a.spots.mouth.getWorldPosition(V(0, 0, 0)) }
const says = (T, f = {}) => { for (const l of STORY.lines) if (l.who === 'bram') for (const [a, b] of l.spans) if (T >= a && T < b) { const j = Math.abs(Math.sin((T - a) * 11)) * .7 + .3 * Math.abs(Math.sin((T - a) * 17.3)); return { ...f, mouth: 'talk', open: .25 + .95 * j } } return f } // his mouth moves only while he is heard
const face = (T, f = {}) => { const q = (T * .31) % 1, blink = q > .965 ? Math.sin((q - .965) / .035 * Math.PI) : 0; return says(T, { ...f, shut: Math.max(f.shut || 0, f.glad ? 0 : blink) }) }
const him = (p, turn, o = {}, roll = 0) => { for (const g of HANDS) g.visible = false; dwarf.visible = true; dwarf.rotation.order = 'YXZ'; dwarf.position.copy(p); dwarf.rotation.set(0, rad(turn), roll); hero.pose(o); dwarf.updateMatrixWorld(true); return dwarf }
const HANDS = [] // things that are always in his hands: a story shows them after it has posed him
const me = (u, w, turn, o = {}, y = 0) => him(P.p(u, w, y), P.a + turn, o)
const HOLDS = (y, z, x = .82) => ({ armL: { grip: [x, y, z], along: [1, 0, 0], hand: 'grip' }, armR: { grip: [-x, y, z], along: [1, 0, 0], hand: 'grip' } }) // both hands on something long that lies across, in his own measure

/* ---------- where things stand ---------- */
const site = (x, z, a) => ({ x, z, a, p(u, w = 0, y = 0) { const c = Math.cos(rad(a)), s = Math.sin(rad(a)), X = x + u * c + w * s, Z_ = z - u * s + w * c; return V(X, gy(X, Z_) + y, Z_) } })
const NORTH = site(43, 5.4, 0); let P = NORTH
const DAY = { night: 0, blur: .5, mist: [.010, .0008, 1.5, .8], span: 14, aurora: 0 }
const see = (c, l, fov, o = {}) => [c, l, fov, { ...DAY, sun: [P.a + (o.from ?? 38), o.high ?? 40], aim: P.p(0, 0), sharp: l, ...o }], shot = (u, h, w, U, H, W, fov, o = {}) => { const b = gy(P.x, P.z), c = P.p(u, w), l = P.p(U, W); c.y = b + h; l.y = b + H; return see(c, l, fov, o) }
const LEAF = Array.from({ length: 34 }, (_, i) => thing((b, B) => B.add(box(.10, .012, .06), ['#e8b23c', '#8db54a', '#e58f3c', '#f3a9bf'][i % 4], null, quiet(.02))))
const wind = (T, k = 1, c = P.p(0, 0), size = 9) => LEAF.forEach((g, i) => { if (rand(i, 9) > k) return; const v = 2.6 + 2.2 * rand(i, 1), u = ((T * v + rand(i, 2) * 40) % (2 * size)) - size, y = .4 + 4.6 * rand(i, 3) + .35 * Math.sin(T * 2.3 + i), w = (rand(i, 4) - .5) * 9 + .5 * Math.sin(T * 1.7 + i * 2), a = rad(P.a); lay(g, c.x + u * Math.cos(a) + w * Math.sin(a), Math.max(c.y + y, .1), c.z - u * Math.sin(a) + w * Math.cos(a), T * 190 + i * 50, .8 + .7 * rand(i, 5), T * 3.1 + i, T * 4.3 + i * 2) })
const puff = (p, s, n = 12, r = .5) => { if (s < 0 || s > 1) return; for (let i = 0; i < n; i++) { const a = i * 2.4, q = r * (.3 + 1.1 * (1 - (1 - s) ** 2)) * (.6 + .6 * rand(i, 2)); smoke.put(p.x + Math.sin(a) * q, p.y + .06 + .30 * s * rand(i, 3), p.z + Math.cos(a) * q, .10 + .16 * s, .86, .80, .66, .5 * (1 - s) ** 1.4) } } // dust where somebody lands

const LIFE = [...flock, ...ducks, ...pondDucks, cat]; let away = [] // away: those of the farm who are in the story themselves, so they are not at home
const SHOTS = {}
const NAMES = Object.keys(STORY.shots), STARTS = Object.values(STORY.shots)

/* ---------- the picture ---------- */
const canv = (a, b) => Object.assign(document.createElement('canvas'), { width: a, height: b }), out = canv(FW, FH), cx2 = out.getContext('2d')
let scale = 1
function dress_(T) { // everybody waits off stage; each shot calls in the ones it needs
  for (const g of STAGE) { g.visible = false; g.scale.setScalar(g.userData.size || 1) } tied.fill(0); dwarf.visible = dog.g.visible = false; P = NORTH
  LIFE.forEach((b, i) => { b.g.visible = !away.includes(b); if (b.a?.dials) b.a.set(b.a.dials(b === cat ? 'sit' : i % 3 ? 'eat' : 'stand', T + i * 1.7)); else if (b.a?.move && flock.includes(b)) b.a.move({ peck: k01(.2, .5, Math.sin(T * 1.3 + i * 2)), look: .4 * Math.sin(T * .7 + i) }) })
}
function set(T) { // puts the whole stage as it is at this moment
  const i = STARTS.findLastIndex(q => T >= q - 1e-6), name = NAMES[i], s = T - STARTS[i], { LOOK, SUN, U } = v2(); dress_(T)
  pose(40 + T); world.position.y = 0; motes.forEach(m => m.visible = false); fumes.forEach(m => m.visible = false); halos.at(-1).visible = false; light(40 + T); moon.visible = false; borrowed = 0; SPARE.forEach((l, j) => { l.position.copy(homeOf[j][0]); l.color.copy(homeOf[j][1]); l.distance = homeOf[j][2] })
  const [cam, look, fov, o = {}] = SHOTS[name](s, T), n = o.night ?? 0, aim = o.aim || look;
  night = nightTo = n; LOOK.power = [o.power ?? 12, o.power ?? 2.1]; LOOK.fill = [o.fill ?? 1.95, o.fill ?? 1.15]; LOOK.expose = [o.expose ?? .9, o.expose ?? 1.95]; LOOK.sun = o.dawn ? [[1, .60, .34], [.50, .62, 1]] : [[1, .73, .46], [.55, .67, 1]]; LOOK.sky = [o.dawn ? [.62, .60, .86] : [.50, .68, .80], [.22, .30, .68]]; LOOK.ground = [o.dawn ? [.72, .56, .52] : [.52, .43, .28], [.10, .12, .26]]; LOOK.blur = o.blur ?? 1; LOOK.mist = o.mist; LOOK.wide = 1; { const f = cam.clone().sub(look).setY(0).normalize(), k = o.side ?? .5; LOOK.rim = [f.x + f.z * k, .55, f.z - f.x * k, ...(o.dawn ? [1.0, .80, .62, o.front ?? 2.2] : [.72, .82, 1.0, o.front ?? .45])] } /* a soft light from our side */ U.uAurora.value.set(0, o.dawn ?? 0, 0, 0)
  SUN.copy(from(V(0, 0, 0), ...o.sun, 1)); sunAt.x = 1e4; const snap = q => Math.round(q / 2) * 2; aimSun(snap(aim.x), snap(aim.z), o.span ?? 13); if (aim.y > 3) sun.target.position.y = snap(aim.y); sun.target.updateMatrixWorld()
  if (o.shake) { const k = o.shake; cam.x += k * Math.sin(T * 71); cam.y += k * Math.sin(T * 83 + 1) }
  camera.near = o.near ?? .1; camera.far = 1800; camera.aspect = FW / FH; camera.fov = fov; camera.position.copy(cam); camera.updateProjectionMatrix(); camera.lookAt(look); camera.updateMatrixWorld(); controls.target.copy(o.sharp ? cam.clone().add(camera.getWorldDirection(V(0, 0, 0)).multiplyScalar(o.sharp.clone().sub(cam).dot(camera.getWorldDirection(V(0, 0, 0))))) : look)
  film.leafy = 0; for (const g of LEAF) if (g.visible) { const d = g.position.distanceTo(cam), k = k01(1.6, 3, d); if (k < 1) { const q = g.position.clone().project(camera); if (q.z < 1 && Math.abs(q.x) < 1.3 && Math.abs(q.y) < 1.4) film.leafy++; g.scale.multiplyScalar(Math.max(k, .001)) } } // a leaf that blows past the lens would fill the picture, so it is gone before it gets there
  stars.position.copy(camera.position); stars.scale.setScalar(2); stars.visible = n > .5
  if (o.moon) { const [az, el, r] = o.moon, d = 1300, p = from(cam, az, el, d), g = d * Math.tan(rad(r)); moon.visible = true; moon.position.copy(p); moon.scale.setScalar(g); moon.lookAt(camera.position); moon.material.color.setScalar(.78 * (o.glare ?? 1)).multiply(new THREE.Color(1, .97, .92)); dust.put(p.x, p.y, p.z, g * 2.3, .09, .12, .22, .8); dust.put(p.x, p.y, p.z, g * 1.4, .12, .12, .15, .7) }
  if (o.sunny) { const p = from(cam, ...o.sun, 1300), k = 1300 * o.sunny; dust.put(p.x, p.y, p.z, k * .060, 9, 6.2, 3.2, 1); dust.put(p.x, p.y, p.z, k * .17, 1.5, .85, .38, .9); dust.put(p.x, p.y, p.z, k * .46, .42, .22, .10, .8) }
  smoke.done(); dust.done(); world.updateMatrixWorld(true); return o
}
const words = str => str.split(' ').reduce((l, w) => { const on = l.on || w[0] === '*' || /^[“…]?\*/.test(w); l.push([w.replaceAll('*', ''), on]); l.on = on && !/\*[^*]*$/.test(w.replace(/^[“…]?\*/, '')); return l }, [])
const font_ = (f, px) => cx2.font = `900 ${px}px ${f}`
function text(list, y, px, { font = 'Nunito', fill = '#fff', hot = '#ffd566', edge = .17, k = 1, up = 0, gap = .27, glow = 0 } = {}) { // one line in the middle, with the important words in gold
  if (k <= 0) return; font_(font, px); const g = px * gap, w = list.map(q => cx2.measureText(q[0]).width); let x = -(w.reduce((a, b) => a + b, 0) + g * (list.length - 1)) / 2; cx2.save(); cx2.translate(FW / 2, y + up); cx2.globalAlpha = Math.min(1, k); cx2.textBaseline = 'alphabetic'; cx2.textAlign = 'left'; cx2.lineJoin = 'round'; font_(font, px)
  for (const pass of [0, 1]) { let a = x; list.forEach(([t, on], i) => { if (pass) { cx2.shadowColor = glow ? `rgba(255,196,92,${glow})` : 'transparent'; cx2.shadowBlur = px * .5 * glow; cx2.shadowOffsetY = 0; cx2.fillStyle = on ? hot : fill; cx2.fillText(t, a, 0) } else { cx2.shadowColor = '#070b2499'; cx2.shadowBlur = px * .30; cx2.shadowOffsetY = px * .06; cx2.strokeStyle = '#141a40'; cx2.lineWidth = px * edge; cx2.strokeText(t, a, 0) } a += w[i] + g }) } cx2.restore() }
function titles(T) {
}
const film = {
  frames: LENGTH * FPS, names: NAMES, starts: STARTS,
  tallest() { dress_(0); him(V(0, 0, 0), 0, {}); dwarf.updateMatrixWorld(true); const b = new THREE.Box3(); dwarf.traverseVisible(o => o.isMesh && b.expandByObject(o, true)); return [b.max.y - b.min.y, DOOR_H] },
  size(k) { scale = k; out.width = FW * k; out.height = FH * k; renderer.setPixelRatio(1); renderer.setSize(out.width, out.height, false) },
  scene(k) { renderer.setSize(Math.round(FW * scale * k), Math.round(FH * scale * k), false); cx2.imageSmoothingQuality = 'high' }, // only the 3D picture smaller, the lettering stays as it is
  async ready(quality = 1) {
    await Promise.all(['900 60px Nunito', '900 60px Fraunces', '400 60px Schoolbell'].map(f => document.fonts.load(f))); while (!window.tower.v2.make) await new Promise(r => setTimeout(r, 20))
    film.size(1); const v = v2(); await v.make(); v.show(true); v.born = -1e9; v.quality = quality; v.LOOK.bars = 0; { const m = v.wet.getObjectByName('v2 beams'); if (m) m.visible = false } for (const f of READY_) f(v)
    film.size(.1); film.shot(0); film.size(1) // the very first picture comes out without its small round spots, so it is thrown away
  },
  first(on = true) { // depth first: every solid surface is measured before any is painted, so that hidden ones cost nothing
    if (film.plain) { if (!on) { renderer.render = film.plain; film.plain = null } return } if (!on) return; const plain = film.plain = renderer.render, twins = new Map(), none = new THREE.MeshBasicMaterial({ visible: false }); let sun_; scene.traverse(q => { if (q.isDirectionalLight && q.castShadow) sun_ = q })
    const twin = m => { if (twins.has(m)) return twins.get(m); let t = none; if (!m.transparent && m.depthWrite && m.depthTest && m.visible && m.colorWrite && !m.alphaTest && !m.alphaHash && !m.isShaderMaterial) { t = m.clone(); t.colorWrite = false; const key = m.customProgramCacheKey(), f = m.onBeforeCompile; t.customProgramCacheKey = () => 'first' + key; t.onBeforeCompile = (s, r) => { f.call(m, s, r); const F = s.fragmentShader, cut = '#include <clipping_planes_fragment>', i = F.lastIndexOf('discard;'), j = i > 0 ? i + 8 : F.indexOf(cut) + cut.length; if (j < cut.length) film.holes.push(m); else s.fragmentShader = F.slice(0, j) + '\n gl_FragColor = vec4(1.); return;\n' + F.slice(j) } } twins.set(m, t); return t }
    renderer.render = function (s, c) { if (s !== scene) return plain.call(renderer, s, c); const back_ = [], need = sun_.shadow.needsUpdate; scene.traverseVisible(q => { if (!q.material) return; back_.push([q, q.material]); q.material = Array.isArray(q.material) ? none : film.holes.includes(q.material) ? none : twin(q.material); const t = q.material, o = back_.at(-1)[1]; if (t !== none) t.side = o.side })
      sun_.shadow.needsUpdate = false; plain.call(renderer, s, c); for (const [q, m] of back_) q.material = m; sun_.shadow.needsUpdate = need; const a = renderer.autoClear; renderer.autoClear = false; plain.call(renderer, s, c); renderer.autoClear = a }
  }, holes: [],
  shot(T) { const o = set(T); v2().draw(1 / FPS, 40 + T); return o },
  frame(n) {
    const T = n / FPS, o = film.shot(T); cx2.setTransform(1, 0, 0, 1, 0, 0); cx2.globalAlpha = 1; cx2.drawImage(canvas, 0, 0, out.width, out.height); if (typeof grade_ === 'function') grade_(T); cx2.setTransform(scale, 0, 0, scale, 0, 0); const cover = (c, a) => { if (a > 0) { cx2.globalAlpha = Math.min(1, a); cx2.fillStyle = c; cx2.fillRect(0, 0, FW, FH); cx2.globalAlpha = 1 } }
    cover('#fff1d6', o.flash || 0); cover('#05070f', o.dark || 0); titles(T); cover('#05070f', lin(LENGTH - .38, LENGTH - .03, T)); return out.toDataURL('image/jpeg', .95)
  }
}
window.film = film
}
