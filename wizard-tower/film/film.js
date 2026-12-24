/* The Littlest Pumpkin: a 30-second film acted out in the village.
   render.mjs puts this file inside the scene's own script, so it can use everything defined there, and then asks for
   the frames one at a time with film.frame(n). Nothing here changes the normal page. */
const FPS = 30, LENGTH = 30, UPRIGHT = !!window.FILM_TALL, FW = UPRIGHT ? 1080 : 1920, FH = UPRIGHT ? 1920 : 1080, PACE = 1.05
{ let s = 1; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; Math.reseed = n => s = n } // same animals every run

/* Narration. Each piece: [start, end] in the recording, and when it plays in the film. */
const VOICE = [[.12, 5, 1.5], [5.45, 9.55, 6.5], [10, 15.55, 10.75], [16.02, 17.2, 16.4], [17.45, 20.4, 17.52], [20.73, 22.45, 20.7], [22.9, 25.12, 22.95], [25.64, 28.75, 25.4]]
const WORDS = `High .16|above .48|the .8|clouds, .96|in 1.76|a 1.92|tiny 2.08|village, 2.48|lived 3.2|a 3.4|dwarf 3.52|named 4.08|Bram. 4.4|Every 5.52|pumpkin 5.92|on 6.36|his 6.48|farm 6.72|grew 7.12|big... 7.52|all 8.68|but 8.8|one. 9.04|So 10.08|each 10.32|morning, 10.64|Bram 11.28|walked 11.68|to 12|the 12.12|river... 12.24|filled 12.96|his 13.28|bucket... 13.44|and 14.16|gave 14.32|it 14.52|a 14.64|little 14.72|water. 14.96|Days 16.08|went 16.44|by. 16.64|Nothing. 17.63|But 18.7|Bram 18.8|kept 19.28|coming 19.6|back. 19.92|And 20.8|then, 21.04|one 21.6|morning... 21.84|Well, 23.72|look 24.16|at 24.4|that! 24.56|Little 25.68|things 26|grow 26.4|big... 26.72|when 27.52|somebody 27.68|cares. 28.16`
  .split('|').map(s => { const [w, a] = s.split(' '), p = VOICE.find(([i, o]) => +a >= i && +a < o); return { w: w.replace('...', '…'), t: p[2] + (+a - p[0]) / PACE } })
const CAPTIONS = []
{ let c = []; WORDS.slice(0, -7).forEach((q, i, l) => { c.push(q); if (/[,.…!]$/.test(q.w) || c.length > 6) { const n = l[i + 1]; CAPTIONS.push({ words: c, a: c[0].t - .08, b: Math.min(n ? n.t - .1 : 99, q.t + .85) }); c = [] } }) }

/* Story props */
const HERO = V(-9.9, 0, 6), prop = new THREE.Group(); world.add(prop)
function bigPumpkin(tint, face) {
  const B = new Batch(), n = 40, rib = (r, y) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, k = r * (.89 + .11 * Math.abs(Math.sin(a * 5)) ** .7); return V(Math.sin(a) * k, y, Math.cos(a) * k) })
  B.add(loft([rib(.3, 0), rib(.72, .08), rib(.95, .34), rib(1, .68), rib(.9, 1.0), rib(.62, 1.24), rib(.28, 1.27), rib(.1, 1.18)]), tint, null, { vary: .018, ink: false })
  B.add(lathe([[.14, 1.15], [.09, 1.32], [.1, 1.5], [.13, 1.56]], 6), '#6d7f3f', at(0, 0, 0, .12, 0, -.1), NOINK)
  for (const [a, s] of [[.5, 1], [2.6, .8], [4.4, .9]]) B.add(new THREE.IcosahedronGeometry(.24 * s, 0), '#7da24d', at(Math.sin(a) * .3, 1.3, Math.cos(a) * .3, Math.cos(a) * .5, 0, -Math.sin(a) * .5).scale(V(1.2, .22, 1)), NOINK)
  const g = new THREE.Group(); g.add(B.build(petMat, 'Pumpkin'))
  if (!face) return g
  const dark = new THREE.MeshStandardMaterial({ color: '#33202a', roughness: .35 }), white = new THREE.MeshBasicMaterial({ color: '#fff' }), pink = new THREE.MeshStandardMaterial({ color: '#f0705a', roughness: 1 })
  const ball = (m, x, y, z, sx, sy, sz) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); g.add(o); return o }
  g.eyes = [-.33, .33].map(x => { const e = new THREE.Group(); e.position.set(x, .72, .87); for (const [m, a, b, c, s] of [[dark, 0, 0, 0, [.105, .15, .07]], [white, .035, .055, .055, [.035, .04, .025]]]) { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), m); o.position.set(a, b, c); o.scale.set(...s); e.add(o) } g.add(e); return e })
  for (const x of [-.55, .55]) ball(pink, x, .5, .74, .1, .06, .05).rotation.y = x
  g.mouth = new THREE.Mesh(new THREE.TorusGeometry(.13, .028, 6, 14, Math.PI), dark); g.mouth.position.set(0, .52, .94); g.add(g.mouth)
  return g
}
const hero = bigPumpkin('#f08f35', true); hero.position.copy(HERO); prop.add(hero)
const mound = new THREE.Mesh(lathe([[.62, -.02], [.5, .05], [.25, .08]], 14).toNonIndexed(), new THREE.MeshStandardMaterial({ color: '#74503c', roughness: 1, flatShading: true })); mound.geometry.computeVertexNormals(); mound.receiveShadow = true; mound.position.copy(HERO); prop.add(mound)
for (const [x, z, s, r] of [[-13.45, 7.4, .4, 1], [-11.85, 5.62, .47, 2], [-12.8, 5.72, .42, 3], [-11.05, 6.85, .5, 4], [-12.05, 6.55, .52, 5], [-13.1, 6.7, .46, .4], [-11.75, 7.35, .36, 2.5]]) { const p = bigPumpkin(['#e5832f', '#ec9640', '#dd7a35'][Math.round(x * 7) % 3 + 2] || '#e5832f'); p.position.set(x, .05, z); p.rotation.y = r; p.scale.set(s, s * .92, s); prop.add(p) }
const lantern = new THREE.Group(); lantern.add(new Batch().add(lathe([[.13, 0], [.13, .04]], 8), C.iron, null, NOINK).add(lathe([[.13, .25], [.03, .36]], 8), C.iron, null, NOINK).add(new THREE.TorusGeometry(.07, .012, 5, 12), C.iron, at(0, .41, 0), NOINK).build(petMat), new Batch().add(lathe([[.1, .04], [.115, .15], [.1, .25]], 8), C.glow, null, NOINK).build(glowMat)); prop.add(lantern)
const lampLight = new THREE.PointLight('#ffb050', 0, 7, 1.5); prop.add(lampLight)
const cloudMat = new THREE.MeshStandardMaterial({ color: '#f3e6e4', roughness: 1, flatShading: true, emissive: '#c7b4bd', emissiveIntensity: .25 }), clouds = []
{ // clouds drift below and behind the island
  const s0 = seed; seed = 99
  for (const [x, y, z, s] of [[-27, -5, 9, 3.4], [24, -7, 15, 3.2], [4, -13, 20, 4], [-15, -13, 14, 3], [32, 1, -16, 3.6], [-34, 3, -20, 4], [-4, -4, -34, 5], [19, 9, -44, 4.4], [-30, 13, -48, 4.2], [46, -5, -6, 4.4], [-48, -8, -4, 5]]) {
    const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(s * rnd(.4, .72), 1), cloudMat); m.position.set((i - 2.5) * s * .55, rnd(-.1, .25) * s, rnd(-.35, .35) * s); m.scale.y = .62; g.add(m) }
    g.position.set(x, y, z); g.userData.x = x; clouds.push(g); scene.add(g)
  }
  seed = s0
}
const bits = Array.from({ length: 90 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.07, .07, .025), new THREE.MeshStandardMaterial({ color: ['#ffd566', '#f08f35', '#9cd263', '#fff3d8', '#d98fb5'][i % 5], emissive: '#ffb347', emissiveIntensity: .25, roughness: .7 })); m.userData = { a: i * 2.39996, v: 1.4 + (i * 37 % 20) / 11, u: 2.6 + (i * 53 % 20) / 8 }; prop.add(m); return m })
const flies = Array.from({ length: 34 }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: '#ffe27c', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); m.userData.i = i; prop.add(m); return m })

/* Staging */
const w = walk, put2 = (x, z, face, act, look) => { Object.assign(w, { place: 'roam', home: false, on: false, sent: false, way: [], done: true, hold: 99, v: 0, gait: 0, bend: 0, lift: 0, chop: 0, began: w.t, face: rad(face), turn: 0, bucket: false, full: 0, next: null, open: 0, task: { p: V(x, 0, z), look: look || V(x + Math.sin(rad(face)) * 5, 0, z + Math.cos(rad(face)) * 5), act, hold: 99 } }); w.p.set(x, 0, z) }
const dogAt = (x, z, face) => { dog.p.set(x, 0, z); dog.face = rad(face); dog.v = 0; dog.sit = 1; dogTrail.length = 0; dogTrail.push(V(x, 0, z)); dog.hold2 = true }
const animalAt = (a, x, z, face) => { a.p.set(x, 0, z); a.goal.set(x, 0, z); a.face = rad(face); a.hold = 99; a.v = 0 }
const k01 = (a, b, x) => ease(x, a, b), mixV = (a, b, k) => a.clone().lerp(b, k)
const from = (c, az, el, d) => V(c.x + Math.sin(rad(az)) * Math.cos(rad(el)) * d, c.y + Math.sin(rad(el)) * d, c.z + Math.cos(rad(az)) * Math.cos(rad(el)) * d)
const back = (p, a = 2.70158) => p <= 0 ? 0 : p >= 1 ? 1 : 1 + a * (p - 1) ** 3 + (a - 1) * (p - 1) ** 2 // overshoots, then settles
let tiny = .15, heroSize = tiny, heroAz = 135, mood = -.7, wave = 0, hop = 0, lampOn = 0, burst = -1, fly = 0, sunK = [40, 34, 1], tilt = .7, warm = .12

/* Shots: s is seconds into the shot, k runs 0 to 1 across it. Each returns [camera position, what it looks at, lens angle]. */
const SHOTS = [
  { at: 0, init() { put2(.75, 2.95, 12, 'look'); dogAt(1.55, 3.35, -10) }, run(s, k) { tilt = 0; const e = 1 - (1 - k) ** 2; return [from(V(0, 3.5, 0), lerp(-34, -14, e), lerp(13, 20, e), lerp(76, 58, e)), V(0, lerp(6.6, 5.6, e), 0), 24] } },
  { at: 4.35, init() { put2(.75, 3.3, 8, 'look'); dogAt(1.72, 3.55, -8) }, run(s, k) { wave = k01(.1, .5, s); if (UPRIGHT) k = .62 + .38 * k; return [V(lerp(2.1, 1.55, k), lerp(.8, .95, k), lerp(8.3, 7.5, k)), V(1.1, lerp(.95, .9, k), 3.2), 27] } },
  { at: 6.4, init() { put2(4, 5.9, 0, 'look'); dogAt(5, 6, 0) }, run(s, k) { heroAz = 138; sunK = [100, 36, 1]; mood = -.7; const e = k01(1.7, 3.3, s), look = V(-11.4, .3, 6.25); return [mixV(V(-8.3 - s * .12, 1.55, 3.3 + s * .1), from(V(-9.9, .12, 6), 140, 17, 1.75), e), mixV(look, V(-9.93, .16, 6.02), e), 32] } },
  { at: 10.6, init() { put2(-2.6, 4.72, -90, null); w.bucket = true; w.on = true; w.way = [V(-5.9, 0, 4.9)]; w.v = .8; dogAt(-1.6, 4.6, -90); for (let i = 0; i < 9; i++) dogTrail.push(V(-1.6 - i * .1, 0, 4.65)) }, run(s) { sunK = [35, 32, 1]; const d = w.p; return [V(d.x - 2.9, 1.05, d.z + 3.1), V(d.x + .25, .72, d.z), 29] } },
  { at: 13.35, init() { put2(DOCK.x, DOCK.z, -90, 'fill'); w.bucket = true; w.lift = .5; w.began = w.t - .5; dogAt(-5.35, 4.75, -90) }, run(s, k) { sunK = [-25, 34, 1]; return [V(lerp(-7.45, -7.3, k), lerp(1.0, .85, k), lerp(7.5, 7.3, k)), V(-6.4, .58, 4.85), 32] } },
  { at: 14.5, init() { put2(-9.12, 6, -90, 'water', HERO); w.bucket = true; w.full = 1; w.lift = 1.1; w.carry = 1; dogAt(-9.0, 5.1, -60) }, run(s, k) { heroAz = 232; mood = lerp(-.4, .1, k); sunK = [-65, 36, 1]; return [from(V(-9.75, .35, 5.95), lerp(240, 228, k), 10, lerp(3.3, 2.9, k)), V(-9.55, .56, 5.85), 32] } },
  { at: 16.3, init() { put2(6, 3, 0, 'look'); dogAt(7, 3, 0) }, run(s, k) { heroAz = 228; mood = -.8; tilt = .9; const c = s * 1.45, day = Math.cos(c * Math.PI * 2 / 1.02); nightTo = night = k01(-.35, .35, -day) * .82; sunK = [(c * 330 + 270) % 360, 24 + 14 * Math.abs(day), 1]; fly = night * .6; return [from(V(-9.9, .1, 6), lerp(222, 236, k), 5, lerp(2.0, 1.55, k)), V(-9.9, lerp(.42, .3, k), 6), 36] } },
  { at: 18.5, init() { put2(-9.05, 5.75, -80, null, HERO); dogAt(-9.45, 5.12, -30) }, run(s, k) { heroAz = 226; mood = -.1 + .5 * k; night = nightTo = .86; lampOn = 1; fly = 1; w.bend = .16; lantern.position.set(-9.72, .02, 6.72); sunK = [-60, 38, 1]; return [from(V(-9.6, .4, 5.8), lerp(250, 232, k), 9, lerp(3.7, 3.2, k)), V(-9.45, .56, 5.8), 32] } },
  { at: 20.6, init() { put2(-9.05, 3.95, -75, null, V(-11.6, 0, 4.4)); dogAt(-9.75, 3.3, -90) }, run(s, k) { heroAz = 226; night = nightTo = .5 * (1 - k01(0, 1.1, s)); mood = lerp(.2, -.1, k); sunK = [lerp(-100, -75, k), lerp(14, 30, k), 1]; warm = lerp(.4, .18, k); const j = k01(.8, 1.9, s); heroSize = tiny * (1 + .22 * j * Math.sin(s * 46) * .5 + .25 * j); hero.rotation.z = .16 * j * Math.sin(s * 39); return [from(V(-9.9, .12, 6), 226, 8, lerp(1.7, 1.15, k)), V(-9.9, .17, 6), 32] } },
  { at: 22.5, init() { burst = 0 }, run(s, k) { mood = 1; burst = s; heroAz = 226; const g = back(Math.min(1, s / .75), 3.2); heroSize = lerp(tiny, 1.25, g); const e = 1 - Math.exp(-s * 5); hop = Math.max(0, Math.sin((s - .25) * 7.2)) * .3 * k01(.2, .3, s); wave = k01(.15, .4, s); sunK = [-75, 34, 1]; const sh = Math.exp(-s * 5) * .1; return [from(V(-9.6, .4, 5.7), lerp(226, 219, k), lerp(8, 11, e), lerp(1.3, 6.0, e) + s * .12).add(V(Math.sin(s * 71) * sh, Math.sin(s * 57) * sh, 0)), V(lerp(-9.9, -9.3, e), lerp(.17, .98, e), lerp(6, 5.55, e)), 32] } },
  { at: 25.2, init() { put2(-8.85, 4.3, 95, null); dogAt(-8.2, 4.85, 100); [[0, -8.55, 7.55, 60], [1, -9.6, 3.55, 80], [2, -10.6, 3.95 + .4, 95]].forEach(([i, x, z, f]) => animalAt(flock[i], x, z, f)); animalAt(flock[4], -8.25, 6.15, 80); animalAt(flock[5], -8.4, 5.6, 110) }, run(s, k) {
    mood = 1; heroSize = 1.25; heroAz = 97; night = nightTo = .72; lampOn = .55; fly = 1; lantern.position.set(-8.0, .02, 5.75); wave = 1; hop = Math.abs(Math.sin(s * 5)) * .1; sunK = [75, 32, 1.25]
    const e = k01(.7, 4.3, s), z = e; tilt = lerp(.7, 0, k01(.3, .6, e))
    return [from(mixV(V(-9.2, .8, 5.4), V(0, 3, 0), z), lerp(97, 14, e), lerp(9, 20, e), Math.exp(lerp(Math.log(6.6), Math.log(67), e))), mixV(V(-9.2, 1, 5.35), V(0, 6.4, 0), k01(0, .9, e)), lerp(32, 24, e)] } }
]

/* Vertical version: how each shot is re-framed. m opens the lens up, x is the point of the wide frame to centre on
   (-1 left edge, 1 right edge), y lifts the picture. Pairs run from the start of the shot to the end. */
const REFRAME = [
  { m: [2.5, 2.6], x: [-.02, -.02], y: [.03, .03] }, { m: [1.92, 1.8], x: [0, .01], y: [.2, .2] }, { m: [2.5, 1.45], x: [0, 0], y: [.05, .1], a: 1.7, b: 3.3 },
  { m: [1.6, 1.6], x: [.02, .02], y: [.18, .18] }, { m: [1.75, 1.7], x: [.05, .05], y: [.2, .2] }, { m: [1.9, 1.9], x: [-.03, -.02], y: [.1, .1] },
  { m: [1.6, 1.5], x: [0, 0], y: [.1, .1] }, { m: [1.75, 1.7], x: [.06, .06], y: [.1, .1] }, { m: [1.5, 1.4], x: [0, 0], y: [.1, .1] },
  { m: [2.1, 2.35], x: [.09, .02], y: [.06, .06], a: 0, b: .7 }, { m: [2.25, 2.6], x: [-.1, 0], y: [.02, -.08], a: .7, b: 4.3 }]
function reframe(i, s, k, fov) {
  const q = REFRAME[i], e = q.b ? k01(q.a, q.b, s) : k, [m, x, y] = [q.m, q.x, q.y].map(v => lerp(v[0], v[1], e))
  camera.fov = 2 * Math.atan(Math.tan(rad(fov) / 2) * m) * 180 / Math.PI; camera.updateProjectionMatrix()
  camera.projectionMatrix.elements[8] = x * (16 / 9) / (9 / 16 * m); camera.projectionMatrix.elements[9] = -y; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}

/* Picture: sky, scene, soft lens blur at top and bottom, glow, titles */
renderer.setPixelRatio(1); renderer.setSize(FW, FH, false); camera.near = .12; camera.far = 600; camera.aspect = FW / FH
const out = Object.assign(document.createElement('canvas'), { width: FW, height: FH }), cx2 = out.getContext('2d'), soft = Object.assign(document.createElement('canvas'), { width: FW / 2, height: FH / 2 }), sx = soft.getContext('2d'), small = Object.assign(document.createElement('canvas'), { width: FW / 4, height: FH / 4 }), mx = small.getContext('2d')
function sky() {
  const g = cx2.createRadialGradient(FW * .94, FH * .1, 0, FW * .94, FH * .1, Math.max(FW, FH) * 1.05); [[0, '#ecc9b4'], [.16, '#dcc0ba'], [.36, '#bfb4be'], [.6, '#98a5c0'], [1, '#7a98ba']].forEach(a => g.addColorStop(...a)); cx2.fillStyle = g; cx2.fillRect(0, 0, FW, FH)
  if (night > .003) { const n = cx2.createLinearGradient(FW * .7, 0, FW * .3, FH); n.addColorStop(0, '#4a3f78'); n.addColorStop(.45, '#262a5a'); n.addColorStop(1, '#16294a'); cx2.globalAlpha = night; cx2.fillStyle = n; cx2.fillRect(0, 0, FW, FH); cx2.globalAlpha = 1 }
}
function word(txt, x, y, size, { font = 'Nunito', weight = 900, fill = '#fff', scale = 1, alpha = 1, rot = 0, edge = .16 } = {}) {
  cx2.save(); cx2.translate(x, y); cx2.rotate(rot); cx2.scale(scale, scale); cx2.globalAlpha = alpha; cx2.font = `${weight} ${size}px ${font}`; cx2.textBaseline = 'alphabetic'; cx2.textAlign = 'center'; cx2.lineJoin = 'round'
  cx2.shadowColor = '#1b143a99'; cx2.shadowBlur = size * .28; cx2.shadowOffsetY = size * .07; cx2.strokeStyle = '#2d2547'; cx2.lineWidth = size * edge; cx2.strokeText(txt, 0, 0); cx2.shadowColor = 'transparent'; cx2.fillStyle = fill; cx2.fillText(txt, 0, 0); cx2.restore()
}
function line(words, y, size, T, o = {}) { // words: {w, t}; each pops in at its time
  cx2.font = `${o.weight || 900} ${size}px ${o.font || 'Nunito'}`; const gap = size * .27, ws = words.map(q => cx2.measureText(q.w).width); let x = FW / 2 - (ws.reduce((a, b) => a + b, 0) + gap * (words.length - 1)) / 2
  words.forEach((q, i) => { const p = (T - q.t) / .28, next = words[i + 1]; if (o.hide && p <= 0) { x += ws[i] + gap; return }
    const live = T >= q.t - .03 && T < (next?.t ?? o.until ?? 99) - .03 && T < q.t + .9
    word(q.w, x + ws[i] / 2, y + (o.hide ? (1 - back(Math.min(1, p))) * size * .35 : 0), size, { ...o, scale: o.hide ? lerp(.6, 1, back(Math.min(1, p))) : live ? 1.06 : 1, fill: o.fill || (live ? '#ffd566' : '#fff'), alpha: (o.alpha ?? 1) * (o.hide ? Math.min(1, p * 3) : 1) }); x += ws[i] + gap })
}
function titles(T) {
  const a = k01(0, 1, (4.05 - T) / .4)
  if (UPRIGHT) { // clear of Instagram's top bar, bottom text and side buttons
    const big = { font: 'Fraunces', hide: true, fill: '#fff3dc', edge: .13 }, sub = { hide: true, fill: '#ffd566', edge: .19 }, e = WORDS.slice(-7).map(q => ({ ...q, w: q.w.replace('…', '') }))
    if (a > 0) { line([{ w: 'The', t: .2 }, { w: 'Littlest', t: .36 }], 400, 138, T, { ...big, alpha: a }); line([{ w: 'Pumpkin', t: .56 }], 575, 196, T, { ...big, alpha: a }); line([{ w: 'A village story', t: 1.05 }], 665, 56, T, { ...sub, alpha: a }) }
    for (const c of CAPTIONS) if (T >= c.a && T < c.b) {
      const o = { alpha: Math.min(1, (T - c.a) / .12, (c.b - T) / .1), edge: .2 }, size = 76; cx2.font = `900 ${size}px Nunito`
      const wide = l => l.reduce((n, q) => n + cx2.measureText(q.w).width + size * .27, 0); let n = c.words.length
      if (wide(c.words) > 880) { let best = 1e9; for (let i = 1; i < c.words.length; i++) { const d = Math.abs(wide(c.words.slice(0, i)) - wide(c.words.slice(i))); if (d < best) { best = d; n = i } } } // two even lines
      if (n < c.words.length) { line(c.words.slice(0, n), 1330, size, T, { ...o, until: c.words[n].t }); line(c.words.slice(n), 1422, size, T, o) } else line(c.words, 1390, size, T, o)
    }
    if (T > e[0].t - .1) { line(e.slice(0, 2), 390, 146, T, big); line(e.slice(2, 4), 550, 176, T, big); line(e.slice(4), 655, 72, T, sub) }
    return
  }
  if (a > 0) { line([{ w: 'The', t: .2 }, { w: 'Littlest', t: .36 }, { w: 'Pumpkin', t: .56 }], 205, 150, T, { font: 'Fraunces', hide: true, alpha: a, fill: '#fff3dc', edge: .13 }); line([{ w: 'A village story', t: 1.05 }], 278, 44, T, { hide: true, alpha: a, fill: '#ffd566', edge: .2 }) }
  for (const c of CAPTIONS) if (T >= c.a && T < c.b) line(c.words, FH - 104, 64, T, { alpha: Math.min(1, (T - c.a) / .12, (c.b - T) / .1), edge: .2 })
  const e = WORDS.slice(-7)
  if (T > e[0].t - .1) { line(e.slice(0, 4).map(q => ({ ...q, w: q.w.replace('…', '') })), 200, 142, T, { font: 'Fraunces', hide: true, fill: '#fff3dc', edge: .13 }); line(e.slice(4), 290, 66, T, { hide: true, fill: '#ffd566', edge: .18 }) }
}

let shot = -1, frameNo = -1
function advance() { // one frame further
  const T = ++frameNo / FPS, i = SHOTS.findLastIndex(q => T >= q.at - 1e-6), S = SHOTS[i], end = SHOTS[i + 1]?.at ?? LENGTH, s = T - S.at
  heroSize = tiny; mood = -.7; wave = hop = lampOn = fly = 0; burst = -1; night = nightTo = 0; sunK = [40, 34, 1]; tilt = .7; warm = .12; hero.rotation.z = 0
  if (i !== shot) { shot = i; Math.reseed(100 + i); S.init(); for (let j = 0; j < 4; j++) { stepDwarf(1 / 30, 40 + T, false) } }
  stepDwarf(1 / FPS, 40 + T, false); const pin = dogTrail.length === 1 ? dogTrail[0].clone() : null, face = dog.face; stepAnimals(1 / FPS, 40 + T)
  if (pin) { dogTrail.length = 0; dogTrail.push(pin); dog.p.copy(pin); dog.face = dog.g.rotation.y = face; dog.g.position.copy(pin) }
  if (dog.sit > .5) for (const l of [dog.legs[2], dog.legs[3]]) { l.rotation.x = -1.4; l.position.y = .08 } else dog.legs[2].position.y = dog.legs[3].position.y = .19 // haunches down
  const [cam, look, fov] = S.run(s, s / (end - S.at)); pose(40 + T)
  if (wave) { limbs.arm.rotation.x = lerp(limbs.arm.rotation.x, -2.75, wave); limbs.arm.rotation.z = wave * (.35 + .3 * Math.sin(T * 13)) } else limbs.arm.rotation.z = 0
  dwarf.position.y += hop; dog.g.position.y += hop * .8
  world.updateMatrixWorld(); const y = world.position.y; cam.y += y; look.y += y
  camera.position.copy(cam); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(look); if (UPRIGHT) reframe(i, s, s / (end - S.at), fov)
  hero.scale.set(heroSize * (1 + .03 * Math.sin(T * 5) * (heroSize > .5)), heroSize * (1 - .04 * Math.sin(T * 5) * (heroSize > .5)), heroSize); hero.position.y = heroSize > .5 ? 0 : .06; hero.rotation.y = rad(heroAz)
  const blink = (T * .37 + .2) % 1 > .955 ? .12 : 1; hero.eyes.forEach(e => e.scale.y = blink); hero.mouth.rotation.z = mood > 0 ? Math.PI : 0; hero.mouth.scale.y = Math.max(.12, Math.abs(mood)); hero.mouth.position.y = mood > 0 ? .55 : .47
  bits.forEach((m, j) => { const { a, v, u } = m.userData, q = burst - .12; m.visible = q > 0 && q < 2.6; if (!m.visible) return; const r = v * (1 - Math.exp(-q * 1.6)) * 1.25; m.position.set(HERO.x + Math.sin(a) * (.5 + r), Math.max(.03, .9 + u * q - 2.5 * q * q * .9), HERO.z + Math.cos(a) * (.5 + r)); m.rotation.set(q * 7 + j, q * 5 + j, j); m.scale.setScalar(k01(0, .15, q) * (1 - k01(2, 2.6, q)) + .001); if (m.position.distanceTo(cam) < 2.6) m.visible = false })
  flies.forEach((m, j) => { const p = T * .5 + j * 1.7; m.position.set(HERO.x + 1 + Math.sin(j * 2.4) * (1.2 + j % 5 * .45) + Math.sin(p) * .4, .5 + (j * 13 % 10) / 7 + Math.sin(p * 1.7) * .2, HERO.z + Math.cos(j * 2.4) * (1.2 + j % 4 * .5) + Math.cos(p * .8) * .4); m.scale.setScalar(.13); m.material.opacity = fly * (.45 + .55 * Math.sin(T * 3 + j * 2)) ** 2 })
  lantern.visible = lampOn > 0; lampLight.position.copy(lantern.position).add(V(-.2, .55, -.3)); lampLight.intensity = lampOn * 5 * (1 + .05 * Math.sin(T * 19))
  moths.forEach(g => g.visible = g.position.distanceTo(cam) > 3)
  clouds.forEach((g, j) => g.position.x = g.userData.x + T * .22 * (j % 2 ? 1 : .7)); cloudMat.color.set('#f3e6e4').lerp(new THREE.Color('#7f7fb8'), night); cloudMat.emissiveIntensity = .25 * (1 - night)
  light(40 + T); const wide = cam.distanceTo(look) > 22, span = wide ? 21 : UPRIGHT ? 13 : 9; aimSun(wide ? 0 : look.x, wide ? 0 : look.z, span)
  sun.position.copy(sun.target.position).add(from(V(0, 0, 0), sunK[0], sunK[1], 35)); sun.intensity *= sunK[2]; sunAt.x = 99; rim.intensity = .6
  return T
}
const film = {
  frames: LENGTH * FPS, words: WORDS,
  async ready() { await Promise.all([document.fonts.load('900 60px Nunito'), document.fonts.load('900 60px Fraunces')]) },
  skipTo(n) { while (frameNo < n) advance() },
  frame(n) {
    this.skipTo(n); const T = n / FPS; sky(); renderer.render(scene, camera); cx2.drawImage(canvas, 0, 0)
    sx.filter = 'blur(4px)'; sx.globalCompositeOperation = 'source-over'; sx.drawImage(out, 0, 0, FW / 2, FH / 2); sx.filter = 'none'
    mx.filter = 'brightness(.82) contrast(2.3) blur(7px)'; mx.drawImage(out, 0, 0, FW / 4, FH / 4); mx.filter = 'none'
    if (tilt) { sx.globalCompositeOperation = 'destination-in'; const g = sx.createLinearGradient(0, 0, 0, FH / 2); [[0, tilt], [.26, 0], [.8, 0], [1, tilt]].forEach(([a, b]) => g.addColorStop(a, `rgba(0,0,0,${b})`)); sx.fillStyle = g; sx.fillRect(0, 0, FW, FH); cx2.drawImage(soft, 0, 0, FW, FH) }
    cx2.globalCompositeOperation = 'screen'; cx2.globalAlpha = lerp(.17, .34, night); cx2.drawImage(small, 0, 0, FW, FH)
    cx2.globalCompositeOperation = 'soft-light'; cx2.globalAlpha = warm * (1 - night * .7); cx2.fillStyle = '#ffb347'; cx2.fillRect(0, 0, FW, FH); cx2.globalCompositeOperation = 'source-over'; cx2.globalAlpha = 1
    const v = cx2.createRadialGradient(FW / 2, FH / 2, Math.min(FW, FH) * (UPRIGHT ? .7 : .55), FW / 2, FH / 2, Math.max(FW, FH) * .62); v.addColorStop(0, '#1b143a00'); v.addColorStop(1, '#1b143a66'); cx2.fillStyle = v; cx2.fillRect(0, 0, FW, FH)
    const flash = T >= 22.6 ? Math.max(0, .55 - (T - 22.6) * 2.6) : 0; if (flash) { cx2.fillStyle = `rgba(255,243,216,${flash})`; cx2.fillRect(0, 0, FW, FH) }
    titles(T)
    const dim = Math.max(0, T > 29.45 ? (T - 29.45) / .5 : 0); if (dim) { cx2.fillStyle = `rgba(27,20,58,${Math.min(1, dim)})`; cx2.fillRect(0, 0, FW, FH) }
    return out.toDataURL('image/jpeg', .96)
  }
}
window.film = film
