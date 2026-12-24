/* The Last Lantern: a 30-second Christmas story, upright (1080x1920), acted out in the village under snow.
   render.mjs --story christmas puts this file inside the scene's own script. Nothing here changes the normal page. */
{ // its own scope, so names here cannot clash with the scene's
const FPS = 30, LENGTH = 30, FW = 1080, FH = 1920
{ let s = 1; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; Math.reseed = n => s = n }

/* Narration. Each piece: [start, end] in the recording, and when it plays in the film. mix.py has the same list. */
const VOICE = [[.04, 5.35, 1.3], [5.45, 7.08, 7], [7.1, 8.36, 8.85], [8.38, 9.78, 10.35], [10.33, 12.86, 12.4], [13.4, 14.95, 15.25], [15.68, 16.6, 17.1], [17.74, 19.8, 18.7], [19.86, 21.5, 22.35], [21.95, 25.4, 24.3], [26.02, 27.11, 28]]
const WORDS = `It .08|was .36|Christmas .56|Eve, 1.2|and 1.84|Bram 2.08|had 2.48|made 2.64|a 2.8|lantern 3|for 3.48|every 3.68|door 4.12|in 4.32|the 4.44|village. 4.52|One 5.52|for 5.76|the 5.92|farmer... 6.12|one 7.16|for 7.32|the 7.44|miller... 7.6|and 8.4|one 8.72|for 8.96|the 9.12|sheep. 9.28|But 10.37|when 10.48|he 10.64|got 10.84|home, 11.16|there 11.76|were 11.92|none 12.12|left. 12.32|His 13.48|own 13.68|door 13.84|was 14.08|dark. 14.52|Oh, 15.73|well. 15.84|And 17.79|then, 18.04|behind 18.6|him... 19.08|Oh, 20.24|my! 20.72|The 21.99|light 22.08|you 22.4|give 22.56|away... 22.72|always 23.76|finds 24.08|its 24.4|way 24.56|home. 24.8|Merry 26.07|Christmas. 26.32`
  .split('|').map(s => { const [w, a] = s.split(' '), p = VOICE.find(([i, o]) => +a >= i && +a < o); return { w: w.replace('...', '…'), t: p[2] + +a - p[0] } })
const CAPTIONS = []
{ let c = []; WORDS.slice(0, -2).forEach((q, i, l) => { c.push(q); if (/[,.…!]$/.test(q.w) && c.length > 1 && !(q.w === 'then,') && !(q.w === 'Oh,') || (q.w === 'door' && c.length > 7)) { const n = l[i + 1]; CAPTIONS.push({ words: c, a: c[0].t - .08, b: Math.min(n ? n.t - .1 : 27.8, q.t + 1.2) }); c = [] } }) }

/* ---------- winter ---------- */
const k01 = (a, b, x) => ease(x, a, b), mixV = (a, b, k) => a.clone().lerp(b, k), rand = (i, n = 1) => { const q = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return q - Math.floor(q) }
const from = (c, az, el, d) => V(c.x + Math.sin(rad(az)) * Math.cos(rad(el)) * d, c.y + Math.sin(rad(el)) * d, c.z + Math.cos(rad(az)) * Math.cos(rad(el)) * d)
const back = (p, a = 2.70158) => p <= 0 ? 0 : p >= 1 ? 1 : 1 + a * (p - 1) ** 3 + (a - 1) * (p - 1) ** 2
const film0 = new THREE.Group(); world.add(film0)
const own = o => o.traverse(m => { if (m.material) m.material = m.material.clone() }) // he and the furniture stay free of snow
own(dwarf); own(room)
world.traverse(o => { if (o.name === 'Crops' || o.name === 'Butterfly') o.visible = false })
moths.forEach(g => g.position.y = -50)

// A lantern to hang up: iron cap and foot, glowing glass, a soft halo
const ironMat = new THREE.MeshStandardMaterial({ color: '#4c4666', roughness: .7, flatShading: true }), lampGeo = [lathe([[.13, 0], [.13, .04], [.05, .04]], 8), lathe([[.14, .27], [.12, .31], [.03, .4]], 8), new THREE.TorusGeometry(.055, .013, 5, 12).translate(0, .44, 0), lathe([[.095, .04], [.12, .15], [.1, .27]], 8)]
const lanterns = [] // every one of them, so they can flicker together
function lanternOf(s = 1, lit = 1) {
  const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(lampGeo[i], ironMat); m.castShadow = i < 2; g.add(m) }
  g.glass = new THREE.Mesh(lampGeo[3], new THREE.MeshBasicMaterial({ color: '#ffd873' })); g.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: '#ffa53d', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); g.halo.position.y = .16; g.halo.scale.setScalar(1.15)
  g.add(g.glass, g.halo); g.scale.setScalar(s); g.lit = lit; g.o = lanterns.length; lanterns.push(g); film0.add(g); return g
}
function glowLantern(g, T) { const f = g.lit * (1 + .05 * Math.sin(T * 13 + g.o * 2) + .04 * Math.sin(T * 7.3 + g.o)); g.glass.material.color.set('#3b3550').lerp(new THREE.Color('#ffdc7d'), Math.min(1, f)); g.halo.material.opacity = .62 * f }

// Where each door's lantern hangs: a bracket beside the door
const HOUSES = [[8.3, -1.7, -8, 2.7, 2.5], [12.2, .4, -48, 2.5, 2.5], [11, 6.3, -62, 2.7, 2.5], [-9.6, 9.3, 28, 2.4, 2.3]], BARN = [-12.6, -5.5, 25]
const inFront = (h, x, y, z) => V(x, y, z).applyMatrix4(spot(h[0], h[1], h[2]))
const X0 = new Batch(), bracket = (p, az) => { const m = (...a) => at(p.x, p.y, p.z, 0, rad(az)).multiply(at(...a)); X0.add(box(.05, .05, .34), C.timberDk, m(0, .5, -.12), NOINK); X0.add(box(.07, .3, .05), C.timberDk, m(0, .4, -.27), NOINK) }
const doors = HOUSES.map(h => [inFront(h, -h[3] * .17 - .72, .92, h[4] / 2 + .3), h[2]])
const barnHook = inFront(BARN, 1.02, .98, 1.75), millHook = inFront(MILL, -.86, .98, 1.72), penHook = V(5.55, .72, 8.16), HOMEAZ = DOOR_AZ, tang = V(Math.cos(HOMEAZ), 0, -Math.sin(HOMEAZ)), homeHook = inHub(HOMEAZ, 2.5).addScaledVector(tang, .98).setY(1.02)
doors.push([barnHook, BARN[2]], [millHook, MILL[2]], [homeHook, 35]); doors.forEach(([p, a]) => bracket(p, a))
X0.add(box(.08, 1.3, .08), C.timberDk, at(penHook.x, .62, penHook.z + .18)); X0.add(box(.05, .05, .3), C.timberDk, at(penHook.x, 1.22, penHook.z + .06), NOINK)
const doorLamps = [...doors.map(([p]) => p), penHook].map(p => { const g = lanternOf(1); g.position.copy(p); return g }), [, , , , barnLamp, millLamp, homeLamp, penLamp] = doorLamps

// Wreaths on the doors
for (const [m, y] of [...HOUSES.map(h => [spot(h[0], h[1], h[2]).multiply(at(-h[3] * .17, 1.02, h[4] / 2 + .17)), 0]), [spot(...MILL).multiply(at(0, 1.0, 1.47)), 0], [spot(...BARN).multiply(at(0, 2.2, 1.5)), 0]]) {
  X0.add(new THREE.TorusGeometry(.15, .055, 6, 12), '#4f7d45', m, NOINK); for (let i = 0; i < 6; i++) X0.add(new THREE.IcosahedronGeometry(.028, 0), '#e0524d', m.clone().multiply(at(Math.sin(i * 1.047) * .15, Math.cos(i * 1.047) * .15, .055)), NOINK)
  X0.add(box(.16, .07, .04), '#d1403f', m.clone().multiply(at(0, -.15, .06)), NOINK)
}

// The village tree
const treeG = new THREE.Group(), XT = new Batch(); film0.add(treeG)
const TREE = V(2.45, 0, 6.15), TREE_H = 4.3, tiers = [[1.28, .42, 1.75], [1.08, 1.12, 2.4], [.86, 1.85, 3.05], [.62, 2.6, 3.65], [.4, 3.3, 4.25]]
XT.add(lathe([[.2, -.05], [.16, .7]], 8), C.trunk, at(TREE.x, 0, TREE.z))
tiers.forEach(([r, a, b], i) => XT.add(lathe([[r * .55, a + .02], [r, a], [r * .97, a + .06], [.04, b]], 11, i * 17), i % 2 ? '#4c7a4a' : '#437046', at(TREE.x, 0, TREE.z), { vary: .02 }))
for (const [x, z, s, c, r] of [[-.95, .95, .42, '#d1403f', '#ffe3a0'], [-.35, 1.3, .3, '#4f86b8', '#fff'], [.95, .95, .36, '#6aa35a', '#d1403f'], [1.25, .2, .28, '#e2a63c', '#d1403f'], [-1.3, .2, .3, '#8a68b0', '#ffe3a0'], [.4, -1.3, .34, '#d1403f', '#fff'], [-.4, -1.32, .4, '#e2a63c', '#6b3f8a'], [.98, -.95, .3, '#4f86b8', '#ffe3a0'], [-1, -.9, .3, '#6aa35a', '#fff']]) {
  const m = at(TREE.x + x, s * .42, TREE.z + z, 0, x * 3); XT.add(box(s, s * .84, s), c, m, { vary: 0 }); XT.add(box(s * 1.03, s * .86, s * .18), r, m, NOINK); XT.add(box(s * .18, s * .86, s * 1.03), r, m, NOINK); XT.add(new THREE.IcosahedronGeometry(s * .15, 0), r, m.clone().multiply(at(0, s * .48, 0)), NOINK)
}
film0.add(X0.build(solidMat, 'Christmas')); { const m = XT.build(solidMat, 'ChristmasTree'); m.material = solidMat.clone(); m.material.userData.light = true; treeG.add(m) }
const onTree = (k, a, out = .03) => { // a spot on the tree's branches, k 0 at the bottom to 1 at the top
  const y = .5 + k * 3.55, r = Math.max(...tiers.map(([r, a, b]) => y >= a ? r * Math.max(0, 1 - (y - a) / (b - a)) : 0)); return V(TREE.x + Math.sin(a) * (r + out), y, TREE.z + Math.cos(a) * (r + out)) }
const BULB = ['#ff5a4a', '#ffd24a', '#5fd07a', '#5ab4ff', '#ff8ad0'], bulbGeo = new THREE.IcosahedronGeometry(.042, 1), bulbPts = []
for (let i = 0; i < 95; i++) { const k = i / 95; bulbPts.push(onTree(k * .97, k * 34, .04)) }
const NTREE = bulbPts.length
const string = (a, b, n, sag = .1) => { for (let i = 0; i <= n; i++) { const k = i / n; bulbPts.push(a.clone().lerp(b, k).add(V(0, -sag * Math.sin((k * 3 % 1) * Math.PI), 0))) } }
for (const h of [...HOUSES.map(h => [...h, 1.65, 1.35]), [...BARN, 3, 2.9, 1.8, 1.5]]) for (const s of [-1, 1]) string(inFront(h, s * (h[3] / 2 + .22), h[5] - .22, h[4] / 2 + .32), inFront(h, 0, h[5] + h[6] - .02, h[4] / 2 + .32), 9)
for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, r = 1.92; bulbPts.push(V(HUB.x + Math.sin(a) * r, 2.62 - .09 * Math.sin((i / 5 % 1) * Math.PI), HUB.z + Math.cos(a) * r)) }
const bulbSet = (pts, parent) => { const b = new THREE.InstancedMesh(bulbGeo, new THREE.MeshBasicMaterial(), pts.length), m = new THREE.Matrix4(); pts.forEach((p, i) => { b.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z)); b.setColorAt(i, new THREE.Color()) }); b.frustumCulled = false; parent.add(b); return b }
const treeBulbs = bulbSet(bulbPts.slice(0, NTREE), treeG), bulbs = bulbSet(bulbPts.slice(NTREE), film0)
const treeHalos = Array.from({ length: 26 }, (_, i) => { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: BULB[i % 5], blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); h.position.copy(onTree((i + .5) / 27, i * 2.4, .12)); h.scale.setScalar(.7); treeG.add(h); return h })
const starShape = Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, r = i % 2 ? .13 : .3; return [Math.sin(a) * r, Math.cos(a) * r] }), star = new THREE.Mesh(extrude(poly(starShape), .09), new THREE.MeshBasicMaterial({ color: '#ffe48a' })); star.position.set(TREE.x, TREE_H + .22, TREE.z); treeG.add(star)
const starHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: '#ffc95a', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); starHalo.position.copy(star.position); treeG.add(starHalo)
const treeLight = new THREE.PointLight('#ffb35a', 0, 13, 1.3), handLight = new THREE.PointLight('#ffae4a', 0, 5, 1.5); treeLight.position.set(1.9, 2.1, 4.3); film0.add(treeLight, handLight)
// the lanterns that come back: from the doors, up over the roofs, and on to the tree
const flight = Array.from({ length: 21 }, (_, i) => { const g = lanternOf(.62), a = i * 2.39996, k = (i + .6) / 23; g.a = i % 8 === 7 ? penHook : doors[i % 8 % 6][0]; g.sky = V(TREE.x + (rand(i) - .5) * 7.5, 2.4 + rand(i, 2) * 4.2, TREE.z + 1.5 + rand(i, 3) * 6); g.b = onTree(k * .86, a, .13).add(V(0, -.2, 0)); g.d = rand(i, 4); return g })

// Sled for the lanterns
const sled = new THREE.Group(); { const B = new Batch(); for (const x of [-.2, 0, .2]) B.add(box(.17, .045, 1.15), x ? C.timber : '#a4764f', at(x, .2, 0), NOINK); for (const s of [-1, 1]) { B.add(box(.05, .05, 1.25), '#b8433f', at(s * .24, .03, 0), NOINK); B.add(box(.05, .05, .32), '#b8433f', at(s * .24, .13, .72, -.75), NOINK); for (const z of [-.4, .4]) B.add(box(.05, .16, .05), '#b8433f', at(s * .24, .11, z), NOINK) } B.add(box(.54, .05, .05), '#b8433f', at(0, .24, .82), NOINK); sled.add(B.build(petMat, 'Sled')) } film0.add(sled)
const load = [[-.15, -.38], [.15, -.36], [-.14, 0], [.16, .02], [-.15, .37], [.14, .38]].map(([x, z]) => { const g = lanternOf(.8); g.position.set(x, .22, z); sled.add(g); return g })

// Red hats. Bram's leans back, so that even with it on he is still shorter than the tower door
const redMat = new THREE.MeshStandardMaterial({ color: '#d1403f', roughness: 1, flatShading: true }), furMat = new THREE.MeshStandardMaterial({ color: '#fff6ec', roughness: 1, flatShading: true })
function hat(parent, r, h, y, z, lean = -.5) { const g = new THREE.Group(), q = (geo, m, ...a) => { const o = new THREE.Mesh(geo, m); o.applyMatrix4(at(...a)); o.castShadow = true; g.add(o) }
  q(new THREE.CylinderGeometry(r * 1.08, r * 1.12, r * .42, 10), furMat, 0, 0, 0); q(new THREE.CylinderGeometry(r * .62, r, h * .55, 10), redMat, 0, h * .3, -h * .06, -.2); q(new THREE.CylinderGeometry(r * .2, r * .62, h * .55, 9), redMat, 0, h * .55, -h * .42, -1.25); q(new THREE.IcosahedronGeometry(r * .32, 1), furMat, 0, h * .56, -h * .78)
  g.position.set(0, y, z); g.rotation.x = lean * .1; parent.add(g); return g }
const bramHat = hat(dwarfHead, .8, 1.0, 5.08, -.05)
hat(dog.head, .115, .17, .2, .07); hat(flock[1].head, .12, .18, .22, .08); hat(cat.head, .085, .12, .15, .02); hat(flock[9].head, .14, .2, .24, .08)
limbs.axe.visible = false
const handLamp = lanternOf(1); { const s = dwarf.scale.x; handLamp.position.set(-1.21, 3.1 - .46 / s, 1.3); handLamp.scale.setScalar(1 / s); body.add(handLamp) }

// Snow on everything that faces up; trodden thin on the paths
const snowy = new Set(), snowLess = new Set(); dwarf.traverse(o => o.material && snowLess.add(o.material)); room.traverse(o => o.material && snowLess.add(o.material))
for (const m of [petMat, redMat, furMat, ironMat, foamMat]) snowLess.add(m)
world.traverse(o => { const m = o.material; if (!m || !m.isMeshStandardMaterial || !m.vertexColors || snowLess.has(m) || snowy.has(m)) return; snowy.add(m)
  m.onBeforeCompile = s => s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    { vec3 up = inverseTransformDirection(normal, viewMatrix), wp = (inverse(viewMatrix) * vec4(-vViewPosition, 1.)).xyz;
      float n = sin(wp.x * 2.1 + sin(wp.z * 1.7)) * sin(wp.z * 2.3 + sin(wp.x * 1.3)), soil = step(diffuseColor.g * 1.12, diffuseColor.r) * step(wp.y, .16) * step(-.4, wp.y);
      float k = ${m.userData.light ? 'step(.25, up.y) * smoothstep(.15, .55, n + .25 * sin(wp.y * 9.)) * .8' : 'smoothstep(.34, .52, up.y)'} * mix(.95, .5 + .14 * n, soil); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80, .87, .97) + .025 * n, k); }`)
  m.customProgramCacheKey = () => 'snow' + (m.clippingPlanes ? 1 : 0) + !!m.userData.light; m.needsUpdate = true })
const FLAKES = 1500, flakePos = new Float32Array(FLAKES * 3), flakes = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(flakePos, 3)), new THREE.PointsMaterial({ map: haloTex, color: '#ffffff', size: .1, transparent: true, depthWrite: false, opacity: .9 })); flakes.frustumCulled = false; scene.add(flakes)
function snowfall(T, c, S) { // a box of flakes that always surrounds the camera
  for (let i = 0; i < FLAKES; i++) { const q = [rand(i, 5) * S + Math.sin(T * .7 + i) * S * .014 + T * S * .012, rand(i, 6) * S - T * S * (.05 + .035 * rand(i, 8)), rand(i, 7) * S + Math.cos(T * .5 + i * 2) * S * .014], o = [c.x, c.y, c.z]; for (let j = 0; j < 3; j++) flakePos[i * 3 + j] = o[j] + ((q[j] - o[j]) % S + S * 1.5) % S - S / 2 }
  flakes.geometry.attributes.position.needsUpdate = true; flakes.material.size = S * .0068
}
const cloudMat = new THREE.MeshStandardMaterial({ color: '#8f8dc4', roughness: 1, flatShading: true }), clouds = []
{ const s0 = seed; seed = 99
  for (const [x, y, z, s] of [[-13, -9, 13, 3], [12, -12, 16, 3.4], [2, -17, 18, 4], [-18, 9, -22, 3], [17, 12, -26, 3.4], [-6, 17, -34, 3.2], [24, -4, 2, 3], [-25, -3, 0, 3]]) { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(s * rnd(.4, .72), 1), cloudMat); m.position.set((i - 2.5) * s * .55, rnd(-.1, .25) * s, rnd(-.35, .35) * s); m.scale.y = .62; g.add(m) } g.position.set(x, y, z); g.userData.x = x; clouds.push(g); scene.add(g) }
  seed = s0 }
const sparks = Array.from({ length: 70 }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: ['#ffd566', '#fff3d8', '#ff9f5a'][i % 3], blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); film0.add(m); return m })

/* ---------- staging ---------- */
const w = walk, stand = (x, z, face, look) => { Object.assign(w, { place: 'roam', home: false, on: false, sent: false, way: [], done: true, hold: 99, v: 0, gait: 0, bend: 0, lift: 0, chop: 0, carry: 0, began: w.t, face: rad(face), turn: 0, bucket: false, full: 0, next: null, open: 0, task: { p: V(x, 0, z), look: look || V(x + Math.sin(rad(face)) * 5, 0, z + Math.cos(rad(face)) * 5), act: null, hold: 99 } }); w.p.set(x, 0, z) }
const dogAt = (x, z, face) => { dog.p.set(x, 0, z); dog.face = rad(face); dog.v = 0; dog.sit = 1; dogTrail.length = 0; dogTrail.push(V(x, 0, z)) }
const put = (a, x, z, face) => { a.p.set(x, 0, z); a.goal.set(x, 0, z); a.face = rad(face); a.hold = 99; a.v = 0 }
const facing = (x, z, p) => Math.atan2(p.x - x, p.z - z) * 180 / Math.PI
let arm = 0, wavy = 0, hop = 0, droop = 0, spinTo = null, given = 0, carry = 0, treeOn = 0, fly = -1, burst = -1, sledAt = null, count = 0, sunK = [40, 34, 1], flakeBox = 13, tilt = .7, headTo = null, noTree = false, baa = 0
const gather = () => { put(flock[0], 1.05, 5.0, 150); put(flock[1], 3.75, 4.95, 205); put(flock[2], .55, 5.7, 140); put(flock[3], 4.3, 5.45, 220); put(flock[9], -.35, 5.05, 130); put(flock[4], 1.55, 4.55, 170); put(flock[5], 3.15, 4.5, 190); put(flock[6], 3.45, 4.2, 200) }
const HOMESPOT = inHub(rad(35), 3.35)

const SHOTS = [ // s seconds into the shot, k 0 to 1 across it; each returns [camera, target, lens angle]
  { at: 0, init() { stand(.45, 3.35, 12); dogAt(1.95, 3.55, -8) }, run(s, k) { night = .5; tilt = .2; flakeBox = 60; given = 0; sunK = [60, 26, 1.5]; const e = 1 - (1 - k) ** 2; return [from(V(0, 3, 0), lerp(-30, -18, e), lerp(15, 20, e), lerp(74, 60, e)), V(0, lerp(4.6, 4.2, e), 0), 56] } },
  { at: 3.3, init() { stand(.5, 3.3, 14); dogAt(2.0, 3.5, -12) }, run(s, k) { noTree = true; carry = 1; count = 6; sledAt = [1.22, 4.2, 62]; wavy = k01(.15, .5, s) * (1 - k01(2.3, 2.8, s)); sunK = [70, 30, 1.2]; return [V(lerp(1.85, 1.5, k), lerp(1.0, 1.1, k), lerp(8.4, 7.7, k)), V(1.05, .78, 3.3), 46] } },
  { at: 6.85, init() { const p = inFront(BARN, 1.62, 0, 2.35); stand(p.x, p.z, facing(p.x, p.z, barnHook), barnHook.clone().setY(0)); const d = inFront(BARN, 2.35, 0, 2.7); dogAt(d.x, d.z, facing(d.x, d.z, barnHook)) }, run(s, k) { count = 5; const p = inFront(BARN, -.15, 0, 2.75); sledAt = [p.x, p.z, 118]; arm = 1 - k01(1.2, 1.6, s); given = k01(.62, .85, s); sunK = [80, 30, 1.1]; return [inFront(BARN, lerp(.5, .75, k), lerp(1.05, 1.1, k), lerp(5.7, 5.3, k)), inFront(BARN, 1.02, .85, 1.3), 55] } },
  { at: 8.72, init() { const p = inFront(MILL, -1.5, 0, 2.3); stand(p.x, p.z, facing(p.x, p.z, millHook), millHook.clone().setY(0)); const d = inFront(MILL, -.2, 0, 2.7); dogAt(d.x, d.z, facing(d.x, d.z, p)) }, run(s, k) { count = 3; const p = inFront(MILL, .85, 0, 2.6); sledAt = [p.x, p.z, -110]; arm = 1 - k01(1.1, 1.45, s); given = 1 + k01(.45, .68, s); sunK = [60, 32, 1.2]; return [inFront(MILL, lerp(1.0, .85, k), .95, lerp(5.0, 4.75, k)), inFront(MILL, -1.2, lerp(1.2, 1.27, k), 1), 68] } },
  { at: 10.22, init() { stand(4.55, 7.65, facing(4.55, 7.65, penHook), penHook.clone().setY(0)); dogAt(6.9, 7.75, -40); put(flock[0], 6.95, 8.95, 215); put(flock[1], 6.2, 8.85, 200); put(flock[2], 5.02, 8.85, 172); put(flock[3], 5.65, 9.6, 180) }, run(s, k) { count = 0; arm = 1 - k01(1.2, 1.6, s); given = 2 + k01(.5, .75, s); baa = .2; sunK = [120, 30, 1.2]; return [V(lerp(5.3, 5.5, k), lerp(2.25, 2.1, k), lerp(4.2, 4.6, k)), V(5.35, .3, 8.6), 48] } },
  { at: 12.15, init() { stand(4.1, 4.75, -120); w.on = true; w.way = [V(2.35, 0, 3.0)]; w.v = .7; w.task.p = V(2.35, 0, 3.0); dogAt(4.9, 5.1, -120); for (let i = 0; i < 8; i++) dogTrail.push(V(4.9 - i * .1, 0, 5.1 - i * .05)) }, run(s, k) { noTree = true; given = 3; droop = .5; sunK = [95, 28, 1.1]; const d = w.p; sledAt = [d.x + 1.05, d.z + .95 - .55, -132]; return [V(d.x - 1.9, .95, d.z + 3.3), V(d.x + .35, .62, d.z), 46] } },
  { at: 15.05, init() { stand(HOMESPOT.x, HOMESPOT.z, 215); dogAt(HOMESPOT.x - .85, HOMESPOT.z + .35, 200) }, run(s, k) { noTree = true; given = 3; night = .78; droop = .35 + .65 * k01(1.6, 2.4, s); headTo = -.45 * k01(1.9, 2.5, s); sunK = [75, 40, .8]; return [from(V(1.55, .9, 2.2), lerp(8, 16, k), 5, lerp(4.9, 4.2, k)), V(lerp(1.75, 1.8, k), lerp(.95, .85, k), 2.4), 50] } },
  { at: 18.45, init() { stand(1.95, 4.15, 200); dogAt(2.8, 4.1, 200) }, run(s, k) { given = 3; night = .8; droop = 1 - .8 * k01(1.4, 2, s); fly = s + .7; treeOn = 0; headTo = .75 * k01(2.0, 2.6, s) ; sunK = [200, 36, .8]; warmBack = k01(1.2, 3.8, s); return [V(lerp(1.62, 1.7, k), lerp(.9, 1.0, k), lerp(1.55, 1.35, k)), V(2.2, lerp(1.15, 1.42, k), 4.6), lerp(60, 72, k)] } },
  { at: 22.4, init() { stand(1.95, 4.15, 20); dogAt(2.85, 4.05, 200); gather() }, run(s, k) { given = 3; night = .72; fly = 4.65 + s; burst = s; treeOn = back(Math.min(1, s / .45), 1.6); spinTo = lerp(20, 202, k01(.55, 1.0, s)); wavy = k01(.9, 1.2, s); hop = Math.abs(Math.sin(Math.max(0, s - 1) * 6)) * .2; sunK = [200, 36, .8]; const e = 1 - Math.exp(-s * 3); return [V(1.62, lerp(1.0, 1.05, e), 1.4), V(lerp(2.2, 2.3, e), lerp(1.42, 1.46, e), 4.6), 72] } },
  { at: 25.5, init() { stand(1.95, 3.1, -14); dogAt(1.15, 3.35, -16); put(flock[0], .45, 3.6, -8); put(flock[1], 2.8, 3.2, -24); put(flock[2], 3.45, 2.6, -30); put(flock[3], 3.7, 3.6, -30); put(flock[9], 4.6, 3.6, -30); put(flock[4], .95, 3.95, -10); put(flock[5], 1.55, 3.8, -20); put(flock[6], 2.35, 3.75, -5) }, run(s, k) { given = 4; night = .72; fly = 99; treeOn = 1; wavy = 1; hop = Math.abs(Math.sin(s * 5)) * .1; sunK = [60, 30, 1.1]; const e = k01(.75, 4.1, s); tilt = lerp(.7, 0, e); flakeBox = lerp(13, 55, e); return [from(mixV(V(1.5, .9, 2.4), V(0, 3, 0), e), lerp(-24, 14, e), lerp(9, 20, e), Math.exp(lerp(Math.log(5.4), Math.log(60), e))), mixV(V(1.55, .95, 2.4), V(.4, 4.6, 0), k01(0, .9, e)), lerp(52, 60, e)] } }
]
let warmBack = 0

/* ---------- picture ---------- */
renderer.setPixelRatio(1); renderer.setSize(FW, FH, false); camera.near = .12; camera.far = 600; camera.aspect = FW / FH
const canv = (a, b) => Object.assign(document.createElement('canvas'), { width: a, height: b }), out = canv(FW, FH), cx2 = out.getContext('2d'), soft = canv(FW / 2, FH / 2), sx = soft.getContext('2d'), small = canv(FW / 4, FH / 4), mx = small.getContext('2d')
function sky() { const g = cx2.createLinearGradient(FW * .35, 0, FW * .65, FH), n = night; for (const [p, a, b] of [[0, '#2b3170', '#141a45'], [.4, '#5a5aa0', '#2c3370'], [.68, '#a584b4', '#5a4f8e'], [1, '#e6ab9f', '#8d6a96']]) g.addColorStop(p, '#' + new THREE.Color(a).lerp(new THREE.Color(b), k01(.45, .85, n)).getHexString()); cx2.fillStyle = g; cx2.fillRect(0, 0, FW, FH) }
function word(txt, x, y, size, { font = 'Nunito', weight = 900, fill = '#fff', scale = 1, alpha = 1, edge = .16 } = {}) {
  cx2.save(); cx2.translate(x, y); cx2.scale(scale, scale); cx2.globalAlpha = alpha; cx2.font = `${weight} ${size}px ${font}`; cx2.textBaseline = 'alphabetic'; cx2.textAlign = 'center'; cx2.lineJoin = 'round'
  cx2.shadowColor = '#0d123599'; cx2.shadowBlur = size * .28; cx2.shadowOffsetY = size * .07; cx2.strokeStyle = '#1f2350'; cx2.lineWidth = size * edge; cx2.strokeText(txt, 0, 0); cx2.shadowColor = 'transparent'; cx2.fillStyle = fill; cx2.fillText(txt, 0, 0); cx2.restore()
}
function line(words, y, size, T, o = {}) {
  cx2.font = `900 ${size}px ${o.font || 'Nunito'}`; const gap = size * .27, ws = words.map(q => cx2.measureText(q.w).width); let x = FW / 2 - (ws.reduce((a, b) => a + b, 0) + gap * (words.length - 1)) / 2
  words.forEach((q, i) => { const p = (T - q.t) / .28, next = words[i + 1]; if (o.hide && p <= 0) { x += ws[i] + gap; return }
    const live = T >= q.t - .03 && T < (next?.t ?? o.until ?? 99) - .03 && T < q.t + .9
    word(q.w, x + ws[i] / 2, y + (o.hide ? (1 - back(Math.min(1, p))) * size * .35 : 0), size, { ...o, scale: o.hide ? lerp(.6, 1, back(Math.min(1, p))) : live ? 1.06 : 1, fill: o.fill || (live ? '#ffd566' : '#fff'), alpha: (o.alpha ?? 1) * (o.hide ? Math.min(1, p * 3) : 1) }); x += ws[i] + gap })
}
function titles(T) { // kept clear of Instagram's top bar, bottom text and side buttons
  const big = { font: 'Fraunces', hide: true, fill: '#fff6e6', edge: .13 }, sub = { hide: true, fill: '#ffd566', edge: .19 }, a = k01(0, 1, (3.2 - T) / .3)
  if (a > 0) { line([{ w: 'The', t: .15 }, { w: 'Last', t: .3 }], 390, 158, T, { ...big, alpha: a }); line([{ w: 'Lantern', t: .48 }], 565, 204, T, { ...big, alpha: a }); line([{ w: 'A Christmas story', t: .95 }], 660, 58, T, { ...sub, alpha: a }) }
  for (const c of CAPTIONS) if (T >= c.a && T < c.b) {
    const o = { alpha: Math.min(1, (T - c.a) / .12, (c.b - T) / .1), edge: .2 }, size = 76; cx2.font = `900 ${size}px Nunito`; const wide = l => l.reduce((n, q) => n + cx2.measureText(q.w).width + size * .27, 0); let n = c.words.length
    if (wide(c.words) > 880) { let best = 1e9; for (let i = 1; i < c.words.length; i++) { const d = Math.abs(wide(c.words.slice(0, i)) - wide(c.words.slice(i))); if (d < best) { best = d; n = i } } }
    if (n < c.words.length) { line(c.words.slice(0, n), 1360, size, T, { ...o, until: c.words[n].t }); line(c.words.slice(n), 1452, size, T, o) } else line(c.words, 1420, size, T, o)
  }
  const e = WORDS.slice(-2); if (T > e[0].t - .1) { line([e[0]], 400, 186, T, big); line([{ ...e[1], w: 'Christmas' }], 575, 176, T, big); line([{ w: 'from Bram’s village', t: 28.75 }], 670, 58, T, sub) }
}

let shot = -1, frameNo = -1
const tmp = V(0, 0, 0), col = new THREE.Color()
function advance() {
  const T = ++frameNo / FPS, i = SHOTS.findLastIndex(q => T >= q.at - 1e-6), S = SHOTS[i], end = SHOTS[i + 1]?.at ?? LENGTH, s = T - S.at
  arm = wavy = hop = droop = given = carry = treeOn = count = warmBack = 0; spinTo = headTo = sledAt = null; noTree = false; baa = 0; fly = burst = -1; night = .7; sunK = [40, 34, 1]; tilt = .7; flakeBox = 13
  if (i !== shot) { shot = i; Math.reseed(200 + i); S.init(); for (let j = 0; j < 4; j++) stepDwarf(1 / 30, 40 + T, false) }
  stepDwarf(1 / FPS, 40 + T, false); const pin = dogTrail.length === 1 ? dogTrail[0].clone() : null, face = dog.face; stepAnimals(1 / FPS, 40 + T)
  if (pin) { dogTrail.length = 0; dogTrail.push(pin); dog.p.copy(pin); dog.face = dog.g.rotation.y = face; dog.g.position.copy(pin) }
  if (dog.sit > .5) for (const l of [dog.legs[2], dog.legs[3]]) { l.rotation.x = -1.4; l.position.y = .08 } else dog.legs[2].position.y = dog.legs[3].position.y = .19
  const [cam, look, fov] = S.run(s, s / (end - S.at)); nightTo = night; pose(40 + T)
  limbs.arm.rotation.z = 0; if (arm) limbs.arm.rotation.x = lerp(limbs.arm.rotation.x, -2.15 + .06 * Math.sin(T * 5), arm)
  if (wavy) { limbs.arm.rotation.x = lerp(limbs.arm.rotation.x, -2.75, wavy); limbs.arm.rotation.z = wavy * (.35 + .3 * Math.sin(T * 13)) }
  if (droop) { dwarfHead.rotation.x = .24 * droop; body.rotation.x += .07 * droop } else dwarfHead.rotation.x = 0
  if (headTo !== null) dwarfHead.rotation.y = headTo; if (spinTo !== null) dwarf.rotation.y = rad(spinTo)
  if (baa) flock.slice(0, 4).forEach((a, j) => a.g.position.y += baa + .16 * Math.max(0, Math.sin((s - .7) * 7 + j * 1.3)) * k01(.7, .9, s)); dwarf.position.y += hop; dog.g.position.y += hop * .8; handLamp.visible = !!carry; handLamp.rotation.z = Math.sin(T * 2.4) * .06
  bucket.visible = false; moths.forEach(g => g.visible = false)
  sled.visible = !!sledAt; if (sledAt) { sled.position.set(sledAt[0], 0, sledAt[1]); sled.rotation.y = rad(sledAt[2]) } load.forEach((g, j) => g.visible = j < count)
  // doors light up as he goes
  doorLamps.forEach((g, j) => { const lit = j === 6 ? given > 3.5 : g === barnLamp ? given : g === millLamp ? given - 1 : g === penLamp ? given - 2 : T > 11.9 ? 1 : 0, L = Math.max(0, Math.min(1, +lit)); g.visible = L > 0 || (g !== homeLamp && (g === barnLamp && i === 2 || g === millLamp && i === 3 || g === penLamp && i === 4)); g.lit = L; g.rotation.z = Math.sin(T * 2 + j) * .05 })
  const hot = i === 2 ? barnHook : i === 3 ? millHook : i === 4 ? penHook : i === 9 ? homeHook : null
  if (hot) { handLight.position.copy(hot).add(from(V(0, .2, 0), i === 4 ? 180 : 20, 0, .35)); handLight.color.set('#ffae4a'); handLight.intensity = 3.6 * (i === 9 ? 1 : Math.min(1, given - (i - 2))) } else if (i === 1) { handLight.color.set('#ffae4a'); handLight.position.set(1.15, .8, 4.45); handLight.intensity = 4 } else if (i === 7) { handLight.color.set('#93a4ff'); handLight.position.copy(cam).add(V(-.3, .5, .2)); handLight.intensity = 3 } else handLight.intensity = 0
  // the lanterns come back
  flight.forEach((g, j) => { g.visible = fly >= 0; if (!g.visible) return
    const p = k01(.25 + g.d * 1.0, 2.5 + g.d * 1.3, fly), q = k01(4.0 + g.d * .3, 4.85 + g.d * .3, fly); tmp.copy(g.a).lerp(g.sky, p); tmp.y = lerp(-.6, g.sky.y, p) + Math.sin(T * 1.3 + j) * .12; tmp.x += Math.sin(T * .8 + j * 2) * .18 * p; g.position.copy(tmp).lerp(g.b, q); g.lit = Math.min(1, p * 3 + (fly > 90)); g.halo.scale.setScalar(lerp(1.9, 1.3, q)); g.rotation.z = Math.sin(T * 1.7 + j) * .08 })
  const on = Math.max(0, treeOn), strings = T > 22.5 ? Math.min(1, on) : 0
  for (let j = 0; j < bulbPts.length; j++) { const tw = .72 + .28 * Math.sin(T * 5 + j * 2.1), up = j < NTREE ? Math.min(1, Math.max(0, (burst < 0 ? 9 : burst) * 3 - j / NTREE)) : 1; col.set('#3a3c5e').lerp(new THREE.Color(BULB[j % 5]), strings * up * tw); j < NTREE ? treeBulbs.setColorAt(j, col) : bulbs.setColorAt(j - NTREE, col) } bulbs.instanceColor.needsUpdate = treeBulbs.instanceColor.needsUpdate = true; treeG.visible = !noTree
  treeHalos.forEach((h, j) => h.material.opacity = on * (.38 + .2 * Math.sin(T * 5 + j * 2.1))); star.material.color.set('#6a6480').lerp(new THREE.Color('#fff0a8'), Math.min(1, on)); star.scale.setScalar(1 + .35 * on * Math.exp(-Math.max(0, burst) * 3) * (burst >= 0)); star.rotation.y = on ? Math.sin(T * .9) * .5 : 0
  starHalo.material.opacity = on * .8; starHalo.scale.setScalar(2.4 + .25 * Math.sin(T * 4) + (burst >= 0 ? 4 * Math.exp(-burst * 4) : 0)); treeLight.intensity = on * 13 + warmBack * 5
  sparks.forEach((m, j) => { const q = burst - .05 - rand(j, 9) * .15; m.visible = q > 0 && q < 2.2; if (!m.visible) return; const a = j * 2.4, v = 1.2 + rand(j, 3) * 2.2, r = v * (1 - Math.exp(-q * 1.8)); m.position.set(TREE.x + Math.sin(a) * r, 3.4 + (rand(j, 4) * 2.4 - .4) * (1 - Math.exp(-q * 2)) - q * q * .55, TREE.z + Math.cos(a) * r); m.scale.setScalar(.3 * (1 - q / 2.2)); m.material.opacity = 1 - q / 2.2 })
  lanterns.forEach(g => g.visible && glowLantern(g, T))
  world.updateMatrixWorld(); const y = world.position.y; cam.y += y; look.y += y
  camera.position.copy(cam); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(look); snowfall(T, flakeBox > 30 ? V(0, 4, 0) : cam, flakeBox)
  clouds.forEach((g, j) => g.position.x = g.userData.x + T * .2 * (j % 2 ? 1 : .7))
  light(40 + T); const wide = cam.distanceTo(look) > 22; aimSun(wide ? 0 : look.x, wide ? 0 : look.z, wide ? 21 : 12)
  sun.position.copy(sun.target.position).add(from(V(0, 0, 0), sunK[0], sunK[1], 35)); sun.intensity *= sunK[2]; sunAt.x = 99; rim.intensity = .6; hemi.intensity *= .9; brew.intensity *= .35
}
const film = {
  frames: LENGTH * FPS, words: WORDS, captions: CAPTIONS,
  tallest() { dwarf.updateMatrixWorld(true); const b = new THREE.Box3(); dwarf.traverse(o => { if (o.isMesh && o.visible) { let p = o, v = true; while (p) { v = v && p.visible; p = p.parent } if (v) b.expandByObject(o, true) } }); return [b.max.y - b.min.y, DOOR_H] },
  async ready() { await Promise.all([document.fonts.load('900 60px Nunito'), document.fonts.load('900 60px Fraunces')]) },
  frame(n) {
    while (frameNo < n) advance(); const T = n / FPS; sky(); renderer.render(scene, camera); cx2.drawImage(canvas, 0, 0)
    sx.filter = 'blur(4px)'; sx.globalCompositeOperation = 'source-over'; sx.drawImage(out, 0, 0, FW / 2, FH / 2); sx.filter = 'none'
    mx.filter = 'brightness(.85) contrast(2.2) blur(8px)'; mx.drawImage(out, 0, 0, FW / 4, FH / 4); mx.filter = 'none'
    if (tilt) { sx.globalCompositeOperation = 'destination-in'; const g = sx.createLinearGradient(0, 0, 0, FH / 2); [[0, tilt], [.22, 0], [.8, 0], [1, tilt]].forEach(([a, b]) => g.addColorStop(a, `rgba(0,0,0,${b})`)); sx.fillStyle = g; sx.fillRect(0, 0, FW, FH); cx2.drawImage(soft, 0, 0, FW, FH) }
    cx2.globalCompositeOperation = 'screen'; cx2.globalAlpha = .32; cx2.drawImage(small, 0, 0, FW, FH); cx2.globalCompositeOperation = 'source-over'; cx2.globalAlpha = 1
    const v = cx2.createRadialGradient(FW / 2, FH / 2, FW * .7, FW / 2, FH / 2, FH * .62); v.addColorStop(0, '#0f143800'); v.addColorStop(1, '#0f143888'); cx2.fillStyle = v; cx2.fillRect(0, 0, FW, FH)
    const flash = T >= 22.45 ? Math.max(0, .5 - (T - 22.45) * 2.2) : 0; if (flash) { cx2.fillStyle = `rgba(255,236,196,${flash})`; cx2.fillRect(0, 0, FW, FH) }
    titles(T); const dim = Math.max(0, (T - 29.5) / .47); if (dim) { cx2.fillStyle = `rgba(15,20,56,${Math.min(1, dim)})`; cx2.fillRect(0, 0, FW, FH) }
    return out.toDataURL('image/jpeg', .96)
  }
}
window.film = film
}
