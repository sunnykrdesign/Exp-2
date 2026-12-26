/* Winter for the cinematic version of the island. Used only while a film is rendered: render.mjs hands over `swap`, which
   replaces one exact piece of index.html and complains when it cannot find it. The page itself never changes. */
export function winter(all, summer = false) { // summer: only what every film needs, without the snow, the frost and the bare trees
  const swap = all, cold = (a, b) => summer || all(a, b)
  // Snow lies on whatever faces the sky: thick and soft on the land, ragged at the edges, trodden thin where people walk. Leaves and needles carry it on their upper side.
  cold('const patchers = new Map()', `const patchers = new Map()
const snowOn = o => o.snow === false || /^(koi|bed|petal|bud|grass)$/.test(o.key) ? '' : /* glsl */\`
  if (kind != ${13}) { // not on people and animals
    vec4 sa = nz(vec3(vW.xz * .23, .3)), sb = nz(vec3(vW.xz * 1.31, vW.y * .7)), sc = nz(vW * 4.3); float rough_ = (sa.r - .5) * .5 + (sb.r - .5) * .55 + (sc.g - .5) * .18;
    \${o.leaf ? 'float lie = smoothstep(-.05, .55, (vec4(vNormal, 0.) * viewMatrix).y + rough_ * .7) * .92;' : 'float lie = smoothstep(.40, .54, up.y + rough_ * .22);'}
    \${o.key === 'land' || o.key === 'pieceland' ? 'float trod = smoothstep(1.06, 1.30, diffuseColor.r / max(diffuseColor.g, 1e-3)) * step(-.4, vW.y - uBob) * step(vW.y - uBob, .30); lie *= 1. - trod * (.10 + .40 * smoothstep(.44, .68, sb.r * .6 + sc.g * .4)); lie *= smoothstep(-.01, .05, vW.y - poured(vW.xz));' : ''}
    float fine_ = 1. - smoothstep(.004, .03, length(fwidth(vP))), glint = step(.9965, fract(sin(dot(floor(vW * 47.), vec3(12.9898, 78.233, 37.719))) * 43758.5453)) * fine_;
    vec3 snow_ = vec3(.80, .86, .95) * (.90 + .16 * sa.r + .06 * sc.g) + glint * vec3(2.4, 2.6, 3.);
    diffuseColor.rgb = mix(diffuseColor.rgb, snow_, lie); surfR = mix(surfR, .82, lie); surfH = mix(surfH, (sb.r * .6 + sa.r * .8) * .05 + sc.g * .004, lie);
  }\``)
  cold("diffuseColor.rgb, surfR, surfH); ${o.paint || ''}", "diffuseColor.rgb, surfR, surfH); ${o.paint || ''}\n${snowOn(o)}\n${o.late || ''}")
  // Frost instead of blossom, and darker needles under the snow
  cold("['#ffb3cb', '#ffc4d6', '#f99bbd', '#ffd9e2', '#fff1ee', '#fbe7ea', '#ee86b0', '#ffcfc0']", "['#dfe9f7', '#d3e0f4', '#e6ecf8', '#cfdcf2', '#e9eff9', '#dbe4f5', '#d8def4', '#e2e9f6']")
  cold("['#93b55c', '#a6c266', '#86aa58']", "['#aebccf', '#b9c7d8', '#a5b4ca']"); cold("['#4c7a4c', '#3f6e4a', '#5b8751', '#476f56']", "['#3f6a56', '#386150', '#476f58', '#3c6557']")
  // The night sky: deep blue with a brighter rim, and northern lights
  swap('vec3 dark = mix(vec3(.075, .075, .17), vec3(.012, .016, .052), sat(h * 1.3));', `vec3 dark = mix(vec3(.050, .072, .185), vec3(.008, .015, .055), pow(sat(h * 1.25), .62));
  if (uAurora.x > 0. && h > .02) { vec2 a = d.xz / (h + .42); float w = .5 + .20 * sin(a.x * .9 + 1.7 * sin(a.y * .6 + uTime * .05) + uTime * .04) + .13 * sin(a.y * 1.3 + a.x * .5 + 2.1 - uTime * .03), x = a.x * .55 + a.y * .32 + (w - .5) * 4.4; float band = exp(-pow(abs(fract(x * .32 + .2) - .5) * 5.2, 2.)), rays = .45 + .75 * nz(vec3(x * .55, a.y * .045, uTime * .012)).r + .5 * nz(vec3(x * 2.3, .4, uTime * .03)).g; float up_ = smoothstep(.05, .22, h) * smoothstep(.95, .35, h);
    dark += band * rays * rays * up_ * uAurora.x * mix(vec3(.02, .36, .25), vec3(.20, .10, .42), smoothstep(.18, .62, h + (w - .5) * .3)); }`)
  swap('uniform highp sampler3D uNoise;', 'uniform vec4 uAurora; uniform highp sampler3D uNoise;'); swap('uNoise: { value: null }, uTime', 'uAurora: { value: new THREE.Vector4(1, 0, 0, 0) }, uNoise: { value: null }, uTime')
  // Dawn: gold where the sun comes up, then rose, then a pale winter blue
  swap('day += uSunCol * (.035 * pow(s, 8.) + .07 * pow(s, 60.));', `if (uAurora.y > 0.) { vec3 rose = mix(vec3(.80, .47, .50), vec3(2.05, 1.02, .42), pow(s, 2.2)); rose = mix(rose, mix(vec3(.44, .40, .64), vec3(.86, .60, .60), pow(s, 3.)), smoothstep(.02, .30, h)); rose = mix(rose, vec3(.17, .27, .52), smoothstep(.22, .95, h)); rose = mix(rose, vec3(.42, .40, .58), smoothstep(0., -.6, h)); day = mix(day, rose, uAurora.y); }
  day += uSunCol * (.035 * pow(s, 8.) + .07 * pow(s, 60.));`)
  // What little grass there is stands dry and frosted; less grain, so that the snow stays clean
  cold('* (.42 + .80 * tip) * (.8 + .4 * vOwn); surfH = 0.;', '* 0. + mix(vec3(.26, .20, .11), vec3(.80, .84, .92), sat(tip * .9 - .1)) * (.8 + .3 * vOwn); surfH = 0.;'); swap('c += g * .030 * (1. - .6 * l)', 'c += g * .013')
  swap('vec3(mix(60., .25, uNight))', 'vec3(mix(60., 1.1, uNight))') // a bright moon keeps its light where something out of focus passes in front of it
  // Films are drawn frame by frame, in any order: shadows every time, and the lens is set by the film
  swap('vec4 q = tap(tIn, vUv + vec2(cos(b), sin(b)) * uPx * r); float k', 'vec4 q = tap(tIn, 1. - abs(1. - abs(vUv + vec2(cos(b), sin(b)) * uPx * r))); float k') // mirrored at the edge, or a glint there would be smeared into a blot
  // Where a big surface is cut off at the edge of the picture, a colour can come out as an absurd number, and the lens would smear that single dot into a white disc
  swap('int kind = int(vGrain.w * 127. + .5);', 'diffuseColor.rgb = clamp(diffuseColor.rgb, 0., 4.); int kind = int(vGrain.w * 127. + .5);'); swap('`#include <opaque_fragment>\\n${o.leaf', '`#include <opaque_fragment>\\ngl_FragColor.rgb = clamp(gl_FragColor.rgb, 0., 200.);\\n${o.leaf')
  swap('frame < 3 || frame % 2 === 0', 'true'); swap('* h * .95, .0125 * h, 1.7)', '* h * .95 * (LOOK.blur ?? 1), .0125 * h * (LOOK.wide ?? 1), 1.7)'); swap('camera.aspect > 1.2 ? .042 * bars : 0', 'LOOK.bars ?? 0')
  swap('put(P.air, { tShadow:', 'if (LOOK.mist) M.set(...LOOK.mist); put(P.air, { tShadow:') // a snowstorm hides what is far away
  swap('T.rim.position.set(.25, .32, 1); T.rim.color.setRGB(.86, .90, 1); T.rim.intensity = lerp(1.15, .22, n)', 'if (LOOK.rim) { T.rim.position.set(...LOOK.rim.slice(0, 3)); T.rim.color.setRGB(...LOOK.rim.slice(3, 6)); T.rim.intensity = LOOK.rim[6] }')
  swap('|Pig|Butterfly)$/, hsl', '|Pig|Butterfly|Santa|Reindeer|Sleigh|Gift)$/, hsl')
  swap('Object.assign(v2, { show,', 'Object.assign(v2, { dress, std, kinds: { PLAIN, WOOD, PAINTED, STONE, METAL, CLOTH, SAND }, movers, noRay, wet, show,')
  if (!summer) return
  // A clear summer day: a blue sky, white near the ground, and only a little haze
  swap('vec3 low = mix(vec3(.78, .66, .52), vec3(1.55, .98, .52), pow(s, 2.));', 'vec3 low = mix(vec3(.62, .78, .92), vec3(1.35, 1.10, .80), pow(s, 3.));'); swap('mix(low, vec3(.20, .43, .56), pow(sat(h * 1.15), .70))', 'mix(low, vec3(.10, .33, .78), pow(sat(h * 1.25), .62))')
}
