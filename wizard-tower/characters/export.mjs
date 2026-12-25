// Writes one .glb file for each animal into glb/, with all its moves inside. Run `npm install` in ../film once, then `node export.mjs` (or `node export.mjs lion zebra`).
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'
const here = path.dirname(fileURLToPath(import.meta.url)), three = path.join(here, '../film/node_modules/three'), url = f => pathToFileURL(path.join(three, f)).href
globalThis.FileReader ??= class { readAsArrayBuffer(b) { b.arrayBuffer().then(r => { this.result = r; this.onloadend() }) } } // the exporter was written for browsers
const { GLTFExporter } = await import(url('examples/jsm/exporters/GLTFExporter.js')), code = fs.readFileSync(path.join(here, 'animals.js'), 'utf8').replace("from 'three'", `from '${url('build/three.module.js')}'`)
const { glb, CAST } = await import('data:text/javascript,' + encodeURIComponent(code)), out = path.join(here, 'glb'); fs.mkdirSync(out, { recursive: true })
for (const kind of process.argv.length > 2 ? process.argv.slice(2) : CAST) { const f = Buffer.from(await glb(kind, GLTFExporter)); fs.writeFileSync(path.join(out, kind + '.glb'), f); console.log(kind.padEnd(9), (f.length / 1024).toFixed(0).padStart(5), 'KB') }
