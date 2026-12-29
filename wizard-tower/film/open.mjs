/* Opens ../index.html with a film's story acted out inside it. Needs playwright; the npm packages come from <deps dir> in FILM_DEPS or from node_modules here. */
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { FIRST, firstBram } from './first-bram.mjs'
const { chromium } = createRequire(import.meta.url)('playwright'), here = path.dirname(fileURLToPath(import.meta.url)), D = process.env.FILM_DEPS || path.join(here, 'node_modules')
const script = story => { // a story whose list names a "stage" plays with that film's people, snow and light, and brings only its own shots and titles
  const read = f => fs.readFileSync(path.join(here, f), 'utf8'), list = path.join(here, story + '.json'), stage = fs.existsSync(list) && JSON.parse(read(story + '.json')).stage; if (!stage) return read(story + '.js')
  const summer = JSON.parse(read(story + '.json')).summer, cut = (s, a, b, to) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw Error('stage changed, cannot find: ' + a); return s.slice(0, i) + to + s.slice(j) }
  let own = read(story + '.js'); const base = JSON.parse(read(story + '.json')).base; if (base) { const t = read(base + '.js'), acts = t.indexOf('const ACTS = {'); if (acts > 0) own = t.slice(0, acts) + own; else { const a = t.indexOf('/* ---------- the scenes'), b = t.indexOf('/* ---------- the lesson'), c = t.indexOf('function titles(T) {'); if (a < 0 || b < a || c < b) throw Error('cannot find the parts of ' + base + '.js'); own = t.slice(0, a) + t.slice(b, c) + own } } // a second song uses the first one's props and helpers
  const all = cut(cut(read(stage + '.js'), 'function titles(T) {', 'const film = {', ''), 'const SHOTS = {', 'const NAMES =', own + '\n')
  if (!summer || stage !== 'crash') return all; const warm = [['const gy = (x, z) => snowAt(x, z, crashed)', 'const gy = (x, z) => landY(x, z)'], ["for (const n of ['v2 petals', 'v2 flowers']) { const m = v.stage.getObjectByName(n); if (m) m.visible = false } const g = v.stage.getObjectByName('v2 grass'); g.count = Math.floor(g.count * .07); ", ''], ['blanket[0].visible = !crashed; blanket[1].visible = crashed;', 'blanket[0].visible = blanket[1].visible = false;']]
  return warm.reduce((q, [a, b]) => { if (q.split(a).length !== 2) throw Error('stage changed, cannot find: ' + a); return q.replace(a, () => b) }, all) // a story in summer: the same people on the green island
}
/* The characters of ../characters, for a story that asks for one with cast('lion'), cast('cow') or cast('hen'). They stand on the page's own ground, and version 2 paints them like the other animals. */
const troupe = () => `const cast = (() => { ${fs.readFileSync(path.join(here, '../characters/animals.js'), 'utf8').replace(/^import .*$/m, '').replace(/^export /gm, '')}
return (kind, o) => { const a = FOWL[kind] ? fowl(kind, o) : animal(kind, o); a.group.traverse(m => m.isMesh && PARTS.set(m.geometry, FOWL[kind] || HOME.includes(kind) ? m.geometry.parts : [[0, m.geometry.attributes.position.count, '#ffffff']])); a.floor = landY; (window.CASTED ??= new Set()).add(a.group.name); world.add(a.group); return a } })()\n`
/* The page without its menu, which has no part in a film. */
export const plain = html => html.replace(/<!-- menu -->.*<!-- \/menu -->\n/, '').replace(/ {2}if \(window\.resting\).*\n/, '').replace(/ A menu opens a gallery[^"]*/, '')
export async function openFilm({ story = 'film', tall = false, quality = 1, width = 1000, height = 1000 } = {}) {
  let html = plain(fs.readFileSync(path.join(here, '../index.html'), 'utf8')); if (FIRST.test(story)) html = firstBram(html); const swap = (a, b) => { if (html.split(a).length !== 2) throw Error('scene changed, cannot find: ' + a); html = html.replace(a, () => b) }
  swap('renderer.setAnimationLoop(() => {', 'const pageLoop = (() => {'); const code = script(story), casts = /(?<![.\w])cast\(/.test(code); swap("$('msg').remove()", (casts ? troupe() : '') + code)
  // the patch's ordinary small pumpkins would spoil the story, so sink them out of sight; film.js plants big ones
  swap("at(q, .08, z, 0, rnd(0, 3), 0, s)", "at(q, -1.2, z, 0, rnd(0, 3), 0, s * .5)"); swap("at(q, .08 + .32 * s, z, .2)", "at(q, -1.2, z, .2)")
  const list = path.join(here, story + '.json'); if (fs.existsSync(list)) { (await import('./winter.mjs')).winter(swap, JSON.parse(fs.readFileSync(list, 'utf8')).summer); swap('</head>', `<script>window.STORY = ${fs.readFileSync(list, 'utf8')}</script></head>`) } // a story in the cinematic version, with its times and lines in a list of its own
  if (casts) { swap('const BEASTS = /^(', 'const BEASTS = { test: n => window.CASTED?.has(n) || /^('); swap(')$/, hsl = {}', ')$/.test(n) }, hsl = {}') }
  const font = (f, p, w) => `@font-face{font-family:${f};font-weight:${w};src:url(http://film.test/dep/@fontsource/${p}/files/${p}-latin-${w}-normal.woff2)}`
  swap('</style>', font('Nunito', 'nunito', 900) + font('Fraunces', 'fraunces', 900) + font('Schoolbell', 'schoolbell', 400) + '</style>')
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width, height } })
  if (tall) await p.addInitScript(() => window.FILM_TALL = true)
  p.on('pageerror', e => { console.log('ERR', e.message, e.stack?.split('\n')[1]); process.exit(1) }); p.on('console', m => m.type() === 'error' && console.log('console:', m.text().slice(0, 1500)))
  // The signs are painted once, while the scene is being built, so the lettering has to be there first: three.js, which every script waits for, is only handed over then.
  const lettering = () => p.evaluate(async () => { while (document.fonts.size < 2) await new Promise(r => setTimeout(r, 5)); for (const f of ['Nunito', 'Fraunces']) if (!(await document.fonts.load(`900 60px ${f}`)).length) throw Error('no font ' + f) })
  await p.route('https://cdn.jsdelivr.net/npm/**', async r => { await lettering(); await r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(D, r.request().url().split('/npm/')[1].replace(/@[\d.]+\//, '/'))) }) })
  await p.route('http://film.test/**', r => { const u = new URL(r.request().url()).pathname; return u.startsWith('/dep/') ? r.fulfill({ contentType: 'font/woff2', body: fs.readFileSync(path.join(D, u.slice(5))) }) : r.fulfill({ contentType: 'text/html', body: html }) })
  await p.goto('http://film.test/'); await p.waitForFunction(() => window.film, null, { timeout: 60000 }); await p.evaluate(q => film.ready(q), quality)
  return { b, p }
}
