/* Renders frames of a film: ../index.html with film.js, or the story you name, acted out inside it.
   node render.mjs <out dir> [--tall] [--story christmas | crash] [--part 0/3] [--at 1.5,7,...] [--missing] [--back] [--size .4] [--quality .8] [--scene .75]
   --missing leaves out frames that are already there, so a long render can be stopped and carried on; --back starts at the end, for one more process beside others. --size draws small ones for a quick look, --quality works a little faster for
   slightly softer pictures (both: crash only). --scene .75 draws the 3D picture smaller and enlarges it, with full-size lettering: much faster, a little softer. */
import fs from 'fs'; import path from 'path'; import { openFilm } from './open.mjs'
const [out, ...rest] = process.argv.slice(2), opt = n => rest[rest.indexOf(n) + 1], has = n => rest.includes(n); fs.mkdirSync(out, { recursive: true })
const { b, p } = await openFilm({ story: has('--story') ? opt('--story') : 'film', tall: has('--tall'), quality: has('--quality') ? +opt('--quality') : 1 })
if (has('--size')) await p.evaluate(k => film.size(k), +opt('--size'))
await p.evaluate(() => film.first?.()) // the same picture, sooner
if (has('--scene')) await p.evaluate(k => film.scene(k), +opt('--scene'))
const total = await p.evaluate(() => film.frames), [k, n] = has('--part') ? opt('--part').split('/').map(Number) : [0, 1], name = f => path.join(out, String(f).padStart(4, '0') + '.jpg')
const list = (has('--at') ? opt('--at').split(',').map(t => Math.round(t * 30)) : Array.from({ length: total }, (_, i) => i).filter(i => i % n === k)).filter(f => !has('--missing') || !fs.existsSync(name(f)))
if (has("--check")) console.log("tallest vs door", await p.evaluate(() => { film.frame(120); return film.tallest() }))
if (has('--back')) list.reverse()
for (const f of list) { if (has('--missing') && fs.existsSync(name(f))) continue; const d = await p.evaluate(f => film.frame(f), f); fs.writeFileSync(name(f) + '~', Buffer.from(d.split(',')[1], 'base64')); fs.renameSync(name(f) + '~', name(f)) } // whole or not at all
await b.close()
