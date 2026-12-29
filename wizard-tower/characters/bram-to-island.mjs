/* Puts the Bram of bram.js and the dog of animals.js on the island, so that there is only one of each to look after. Run `npm install` in ../film once, then `node bram-to-island.mjs` after every change to either file.
   The page, ../index.html, gets them word for word, each between its two marks; of animals.js it gets no other animal than the dog. The model file, ../wizard-tower.glb, gets Bram where he stood before and the dog
   beside him, and everything else in it stays as it is. */
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'
const here = path.dirname(fileURLToPath(import.meta.url)), FILES = Object.fromEntries(['bram.js', 'animals.js'].map(f => [f, fs.readFileSync(path.join(here, f), 'utf8')]))

{ // the page
  const page = path.join(here, '../index.html'); let html = fs.readFileSync(page, 'utf8')
  for (const f in FILES) {
    const [a, b] = [`/* ${f} { */\n`, `\n/* } ${f} */`], i = html.indexOf(a) + a.length, j = html.indexOf(b); if (i < a.length || j < i - 1) throw Error(`cannot find the two marks of ${f} in index.html`)
    let code = FILES[f].replace(/^\/\*[^]*?\*\/\n/, '').replace(/^import .*\n+/m, '').replace(/^export /gm, '').trim() // without the notes at the top
    if (f === 'animals.js') code = code.replace(/^  (?!dog\b)\w+\(\) \{\n[^]*?\n  \},\n/gm, '').replace(/(?<=^const TRICKS = \{\n)[^]*?(?=^  dog: )/m, '') // nor the animals that live only in the films
    html = html.slice(0, i) + code + html.slice(j)
  }
  fs.writeFileSync(page, html); console.log('index.html: done')
}

{ // the model file
  const three = path.join(process.env.FILM_DEPS || path.join(here, '../film/node_modules'), 'three'), url = f => pathToFileURL(path.join(three, f)).href, file = path.join(here, '../wizard-tower.glb')
  globalThis.FileReader ??= class { readAsArrayBuffer(b) { b.arrayBuffer().then(r => { this.result = r; this.onloadend() }) } } // the exporter was written for browsers
  const { GLTFExporter } = await import(url('examples/jsm/exporters/GLTFExporter.js')), load = f => import('data:text/javascript,' + encodeURIComponent(FILES[f].replace("from 'three'", `from '${url('build/three.module.js')}'`)))
  const read = b => { const n = b.readUInt32LE(12); return [JSON.parse(b.toString('utf8', 20, 20 + n)), b.subarray(28 + n)] }, bytes = (J, bin) => J.bufferViews.map(v => bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength))
  const [G, island] = read(fs.readFileSync(file)), KINDS = ['nodes', 'meshes', 'accessors', 'materials', 'bufferViews'], data = bytes(G, island), node = name => G.nodes.find(n => n.name === name) || (() => { throw Error(`cannot find the ${name} in the model file`) })()
  // The things in such a file point at each other by number: nodes at meshes, meshes at accessors and materials, those at pieces of the data. This visits every such number.
  const links = (J, f) => {
    const at = (o, k, to) => { if (o[k] !== undefined) o[k] = f(to, o[k]) }
    for (const n of J.nodes) { at(n, 'mesh', 'meshes'); if (n.children) n.children = n.children.map(c => f('nodes', c)) }
    for (const m of J.meshes) for (const p of m.primitives) { for (const k in p.attributes) at(p.attributes, k, 'accessors'); at(p, 'indices', 'accessors'); at(p, 'material', 'materials') }
    for (const o of [...J.accessors, ...J.images || []]) at(o, 'bufferView', 'bufferViews')
    for (const s of J.scenes) s.nodes = s.nodes.map(c => f('nodes', c))
  }
  if (G.animations || G.skins) throw Error('this file has moves in it, which are not looked after here')
  const bring = async (name, group) => { // takes the place of the one who was there before; gives back both nodes
    group.traverse(o => { o.userData = {} }); const spot = node(name), [H, his] = read(Buffer.from(await new GLTFExporter().parseAsync(group, { binary: true }))); data.push(...bytes(H, his)); links(H, (to, i) => i + G[to].length)
    for (const k of KINDS) G[k].push(...H[k] || []); G.extensionsUsed = [...new Set([...G.extensionsUsed || [], ...H.extensionsUsed || []])]; const his_ = G.nodes[H.scenes[0].nodes[0]]; spot.children = his_.children; return [spot, his_]
  }
  const him = (await load('bram.js')).bram(), dog = (await load('animals.js')).animal('dog'); him.pose({ axe: 'back' }); await bring('Dwarf', him.group) // Bram stands where the Bram before him stood
  const [x, , z] = node('Dwarf').matrix.slice(12), away = [.93, .19]; dog.at(x + away[0], z + away[1], -42).act('sit', .5, { see: [x, .95, z] }); const [spot, his] = await bring('Dog', dog.group) // his dog sits beside him and looks up at him
  for (const k of ['matrix', 'translation', 'rotation', 'scale']) { delete spot[k]; if (his[k]) spot[k] = his[k] }
  // Leave out what nothing points at any more, which is the Bram and the dog before these, and count again
  const used = Object.fromEntries(KINDS.map(k => [k, new Set()])), visit = i => { used.nodes.add(i); (G.nodes[i].children || []).forEach(visit) }, add = (k, i) => i !== undefined && used[k].add(i)
  G.scenes.forEach(s => s.nodes.forEach(visit)); for (const i of used.nodes) add('meshes', G.nodes[i].mesh)
  for (const i of used.meshes) for (const p of G.meshes[i].primitives) { Object.values(p.attributes).forEach(a => add('accessors', a)); add('accessors', p.indices); add('materials', p.material) }
  for (const i of used.accessors) add('bufferViews', G.accessors[i].bufferView); (G.images || []).forEach(i => add('bufferViews', i.bufferView))
  const number = {}, views = data.filter((_, i) => used.bufferViews.has(i)); for (const k of KINDS) { let n = 0; number[k] = G[k].map((_, i) => used[k].has(i) ? n++ : -1); G[k] = G[k].filter((_, i) => used[k].has(i)) } links(G, (to, i) => number[to][i])
  let at = 0; const bin = [], put = (b, fill) => { bin.push(b, Buffer.alloc(-b.length & 3, fill)); at += b.length + (-b.length & 3) }; G.bufferViews.forEach((v, i) => { v.buffer = 0; v.byteOffset = at; put(views[i], 0) }); G.buffers = [{ byteLength: at }]
  const chunk = (type, b) => { const h = Buffer.alloc(8); h.writeUInt32LE(b.length); h.write(type, 4, 'latin1'); return Buffer.concat([h, b]) }, text = Buffer.from(JSON.stringify(G)), body = Buffer.concat([chunk('JSON', Buffer.concat([text, Buffer.alloc(-text.length & 3, 32)])), chunk('BIN\0', Buffer.concat(bin))])
  const head = Buffer.alloc(12); head.write('glTF'); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + body.length, 8); fs.writeFileSync(file, Buffer.concat([head, body])); console.log('wizard-tower.glb: done,', ((12 + body.length) / 1e6).toFixed(1), 'MB')
}
