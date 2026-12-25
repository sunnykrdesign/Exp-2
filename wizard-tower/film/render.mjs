/* Renders frames of the film from ../index.html plus film.js.
   node render.mjs <out dir> [--tall | --story christmas] [--part 0/3] [--at 1.5,7,...]   (needs playwright; uses npm packages from <deps dir> in FILM_DEPS) */
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'
const { chromium } = createRequire(import.meta.url)('playwright'), here = path.dirname(fileURLToPath(import.meta.url)), D = process.env.FILM_DEPS || path.join(here, 'node_modules')
const [out, ...rest] = process.argv.slice(2), opt = n => rest[rest.indexOf(n) + 1], has = n => rest.includes(n); fs.mkdirSync(out, { recursive: true })
let html = fs.readFileSync(path.join(here, '../index.html'), 'utf8'); const swap = (a, b) => { if (html.split(a).length !== 2) throw Error('scene changed, cannot find: ' + a); html = html.replace(a, () => b) }
swap('renderer.setAnimationLoop(() => {', 'const pageLoop = (() => {'); swap("$('msg').remove()", fs.readFileSync(path.join(here, has('--story') ? opt('--story') + '.js' : 'film.js'), 'utf8'))
// the patch's ordinary small pumpkins would spoil the story, so sink them out of sight; film.js plants big ones
swap("at(q, .08, z, 0, rnd(0, 3), 0, s)", "at(q, -1.2, z, 0, rnd(0, 3), 0, s * .5)"); swap("at(q, .08 + .32 * s, z, .2)", "at(q, -1.2, z, .2)")
const font = (f, p, w) => `@font-face{font-family:${f};font-weight:${w};src:url(http://film.test/dep/@fontsource/${p}/files/${p}-latin-${w}-normal.woff2)}`
swap('</style>', font('Nunito', 'nunito', 900) + font('Fraunces', 'fraunces', 900) + '</style>')
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1000, height: 1000 } })
if (has('--tall')) await p.addInitScript(() => window.FILM_TALL = true)
p.on('pageerror', e => { console.log('ERR', e.message, e.stack?.split('\n')[1]); process.exit(1) })
// The signs are painted once, while the scene is being built, so the lettering has to be there first: three.js, which every script waits for, is only handed over then.
const lettering = () => p.evaluate(async () => { while (document.fonts.size < 2) await new Promise(r => setTimeout(r, 5)); for (const f of ['Nunito', 'Fraunces']) if (!(await document.fonts.load(`900 60px ${f}`)).length) throw Error('no font ' + f) })
await p.route('https://cdn.jsdelivr.net/npm/**', async r => { await lettering(); await r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(D, r.request().url().split('/npm/')[1].replace(/@[\d.]+\//, '/'))) }) })
await p.route('http://film.test/**', r => { const u = new URL(r.request().url()).pathname; return u.startsWith('/dep/') ? r.fulfill({ contentType: 'font/woff2', body: fs.readFileSync(path.join(D, u.slice(5))) }) : r.fulfill({ contentType: 'text/html', body: html }) })
await p.goto('http://film.test/'); await p.waitForFunction(() => window.film, null, { timeout: 60000 }); await p.evaluate(() => film.ready())
const total = await p.evaluate(() => film.frames), [k, n] = has('--part') ? opt('--part').split('/').map(Number) : [0, 1]
const list = has('--at') ? opt('--at').split(',').map(t => Math.round(t * 30)) : Array.from({ length: total }, (_, i) => i).filter(i => i % n === k)
if (has("--check")) console.log("tallest vs door", await p.evaluate(() => { film.frame(120); return film.tallest() }))
for (const f of list) { const file = path.join(out, String(f).padStart(4, '0') + '.jpg'), d = await p.evaluate(f => film.frame(f), f); fs.writeFileSync(file, Buffer.from(d.split(',')[1], 'base64')) }
await b.close()
