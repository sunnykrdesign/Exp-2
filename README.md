# Mochi · Fur playground

A furry creature rendered in the browser with WebGL2: up to 60,000 strands of fur, soft spring physics, and a glass-style control panel. Everything lives in one file, `index.html`, with no build step.

## What you can do

- Switch scenes: Studio, Sky, Desk and AR.
- In AR, open the camera to see Mochi in your room.
- Pick him up and carry him: drag with a finger or mouse, or pinch him between thumb and index finger in front of the camera.
- Tap anywhere to call him over, and scroll to bring him nearer or push him away.
- Change coat presets, fur length, density, curl, colours, light and wind in the panel. Hide the panel with the sliders button or the H key.

## Running it

Open `index.html` from any web server. The camera only works over https or on localhost.

Hand tracking uses MediaPipe Hand Landmarker, loaded from a CDN the first time the camera opens, so it needs an internet connection. The video is processed in the browser and is not sent anywhere.

# Wizard tower island

A low-poly 3D village on a floating island, in `wizard-tower/`, built around a wizard's tower. A blocky dwarf with an axe lives there with his dog and cat. A waterfall feeds a river that crosses the village under a bridge, past crop fields, a barn, a windmill, cottages, a campfire, and sheep, hens, ducks and a cow.

The dwarf tours the village on his own, finding his way around obstacles. He fetches water from the river, waters the crops, chops wood, feeds the animals and warms himself at the fire. Tap the ground, or pick from "Send him to…", to choose where he goes. "Go inside" sends him into the tower, which slices away to show a small furnished room. His axe rides on his back. He takes it in both hands at the chopping stump, hangs it behind the cab when he drives, and leaves it leaning beside the tower door while he is indoors. When his hands are empty his arms hang or swing by his sides. He is scaled in code so that he always fits under the tower door.

His dog goes wherever he goes: a trot behind him on the way, and a run when he has fallen behind. When Bram stops, the dog comes round to his side, sits down and looks up at him, and he lies down when it takes long or when there is a fire. While Bram is in the tower he waits beside the door, falls asleep, and is beside himself with joy when it opens again. On the farm he jumps into Ember's trailer and lets his ears fly. Tap him, or press "Dwarf", and he gives you his paw.

The other animals have a day of their own. The cat keeps to the side of the fire where Bram is not: she sits, washes her face, dozes, stretches and strolls round to another warm spot. Sheep, cows and pigs graze, wander and lie down, and sleep more at night. The hens strut and scratch for grain, and the ducks dabble. A lamb, a calf, a piglet and two ducklings live among them. When Bram comes near they look up at him. Tap one of them to read its story and see its trick: the cow moos, the sheep jumps, the pig shakes off the mud, the hen flaps.

Drag to orbit, scroll or pinch to zoom, right-drag or use two fingers to move across the island. The other buttons switch night, spin and his tour on and off, follow the dwarf, and reset the view.

A bridge leads east to Bram's family farm: a farmhouse, big barn, treehouse, greenhouse, his brother's caravan, an orchard, cows, pigs, a pond and fields. "Drive" sends him to Ember, his red tractor. He climbs the steps, hangs his axe on the rack behind the cab and sits down in the bathtub that serves as her seat. She follows the farm lane by herself until you steer with the arrow keys, WASD or the on-screen pad, and "Get off" lets him climb down again. "Look at…" switches between the village, the farm and everything. Every building belongs to someone in Bram's life; tap one to read its story. The stories are in `STORIES` in `index.html`, ready to use for new films.

The village and the farm sit in one big floating island, a rounded diamond that the page shows corner-on: a rock castle with Echo Cave in it, a second river that flows out of the cave, under the long bridge and into a lake, two waterfalls over the edge, turf hanging in long tongues over slate cliffs, and a front meadow with a stepped path, a jetty and a small garden. This wider land is scenery; the dwarf stays in the village and on the farm.

The list at the top right of the page switches between two versions of the same island. `#v1` or `#v2` at the end of the address opens one directly.

- **v1 · Original** is the plain low-poly scene. The films and the `.glb` are made from it.
- **v2 · Cinematic** draws the same village like a film. Its trees are grown by space colonization, so they have real branches, blossom and needles. A shape grammar lays every stone, board and shingle, and copies a few shapes thousands of times. Wood, stone and grass get their patterns from one cube of noise. It adds soft shadows, ambient occlusion, clear water that bends the view, caustics, swimming koi, sunbeams, mist, falling petals, lens blur, glow and a film-like colour grade. "Look at… The pond" goes to the fish.

v2 is the second script in `index.html` (`<script type="module" id="v2">`). It changes nothing in v1: it hides the materials of v1 and puts richer twins in their place, and takes them away again when v1 is chosen. It is built once, in the background, while v1 is on screen. On slow computers it draws fewer pixels, then fewer leaves. If the browser cannot run it, the page stays on v1. `STEPS` lists how it is built, `RULES` holds the shape grammar and `LOOK` the light and exposure for day and night.

The land is built in the "wider land" part of `index.html`. `shore` is the outline of the island and `landY` gives the height at any point. `banks` are the river edges, `mouths` are where they meet the rim, `trails` are the paths and `TORS` are the rock towers. `woodline` is an older, smaller outline that still decides where the first woods grow. Leave it, the points of the two rivers and the recorded `seed` values alone unless you want those trees to move.

Fences, signposts, lamp posts, barrels, bridge rails and the farm gate share one set of rough wooden parts (`post`, `plank`, `railing`, `lampPost`, `cooper`) in the "wooden props" part of `index.html`. Build new ones inside `ownDraws`, which keeps the random numbers of everything after them unchanged. The film files share the page's names, so check a new helper's name isn't already used there.

Ember is modelled in the "Ember, the tractor" part of `index.html`, in units of her back wheel's radius, and scaled by `TR`. `drive.hop` runs from 0 to 1 as Bram gets in, and `climb` turns it into where he is and how far the cab door is open. Her roof is higher than the "Bram's Farm" sign at the gate, so `swingSign` lifts the sign on its chains when she drives under it.

Trees, logs and stumps are grown by `growPine`, `growLeafy`, `growLog` and `growStump` in the "trees and wood" part of `index.html`.

- `wizard-tower/index.html`: the interactive scene. All geometry is built in code; three.js loads from a CDN, so it needs an internet connection.
- `wizard-tower/wizard-tower.glb`: the same model for Blender, Unity, Godot and other 3D tools. It has vertex colours, simple textures on the water, and no animation. Buildings, trees, animals, Bram's joints and his axe are separate parts.

## The film

`wizard-tower/film/the-littlest-pumpkin.mp4` is a 30-second story (1920×1080) acted out in the village. `the-littlest-pumpkin-vertical.mp4` is the same story re-framed for phones (1080×1920). `film.js` holds the shots, captions and titles, `render.mjs` draws the frames from the scene, and `mix.py` cuts the soundtrack. The narration, music and sound effects in `audio/` were generated with ElevenLabs. To rebuild it, run `npm install` and `npm run film` in that folder. `TALL=1 npm run film` builds the vertical version.

`the-last-lantern.mp4` is a 30-second Christmas story for phones (1080×1920), with the village under snow. Its shots are in `christmas.js`. It has its own narration and music and reuses the first film's sound effects. `STORY=christmas npm run film` builds it.

`the-night-santa-crashed.mp4` (1920×1080) and `the-night-santa-crashed-vertical.mp4` (1080×1920) are one Christmas story with a twist, a minute long, in the look of v2. These two are silent; the ones with sound are named below. `crash.js` holds the characters, shots and titles, and `crash.json` lists the times, spoken words, captions and sounds. `winter.mjs` turns v2 into winter while a film is being rendered, so the page itself stays as it is. `STORY=crash npm run film` builds the wide video and `STORY=crash TALL=1 npm run film` the vertical one. Each takes about an hour and a half on four processor cores without a graphics card.

`the-night-santa-crashed-with-sound.mp4` and `the-night-santa-crashed-vertical-with-sound.mp4` are the finished films with narration, voices, effects and music. The recordings are in `audio/crash/`, made with ElevenLabs from `crash-script.md`, and `mix.mp3` there is the whole soundtrack. `python3 merge.py` lays them over the silent videos again. The times and loudness come from `crash.json`, and `python3 merge.py --script` writes `crash-script.md` again after a change.

`the-snowmans-only-rule-with-sound.mp4` (1920×1080) and `the-snowmans-only-rule-vertical-with-sound.mp4` (1080×1920) are the next Christmas story, 58.5 seconds long: a snowman may never go near fire, until Bram is lost in a storm and needs a light. It plays on the stage of `crash.js`, with the same people, snow and light; `snowman.js` holds only its own shots and titles, and `snowman.json` its times, words and sounds. `STORY=snowman npm run film` builds the wide picture and `STORY=snowman TALL=1 npm run film` the vertical one, and `python3 merge.py --story snowman` adds the sound from `audio/snowman/`.

`the-present-with-no-name-vertical-with-sound.mp4` (1080×1920 only, 58.5 seconds) is one more: every Christmas Eve Bram leaves a present without a name in the snow, and the dog stays up to find out who takes it. It works in the same way, with `gift.js`, `gift.json` and `audio/gift/`: `STORY=gift TALL=1 npm run film`, then `python3 merge.py --story gift`.

`the-quietest-midnight-with-sound.mp4` (1920×1080, 3 minutes) is a New Year story: Bram has built the loudest rocket there ever was, but the smallest lamb is afraid of the bang, so he takes the bang out. `rocket.js`, `rocket.json` and `audio/rocket/`: `STORY=rocket npm run film`, then `python3 merge.py --story rocket`.

`the-great-big-yawn-with-sound.mp4` (1920×1080, 3 minutes) is a New Year story with the nine animals of `characters/`: somebody has to ring the old bell at midnight, but the hippo yawns, and a yawn is catching. It has titles but no captions. `yawn.js`, `yawn.json` and `audio/yawn/`: `STORY=yawn npm run film`, then `python3 merge.py --story yawn`.

`who-ate-the-cake-with-sound.mp4` (1920×1080, 5 minutes) is another New Year story with the same nine animals: Bram bakes a cake and guards it himself, in the morning it is gone, and he turns detective. Its files are `film/cake.js`, `film/cake.json` and `film/audio/cake/`.

`the-new-year-promise-with-sound.mp4` (1920×1080, 5 minutes) is a New Year story with the nine animals too: everybody promises to be better, no roaring, no kicking, no grumbling, until Bram gets stuck in the snow and is too polite to call for help. Its files are `film/promise.js` (which borrows the guests and helpers of `cake.js`), `film/promise.json` and `film/audio/promise/`.

`the-kite-that-wouldnt-come-down-with-sound.mp4` (1920×1080, 3 minutes) is a story for the kite festival: Bram builds the biggest kite of all and lets nobody help, until the wind takes him, and the dog, the pig, the sheep and the cow who hold on to each other. It is the first film with the refined Bram and the animals of the farm. `film/day.js` is the stage for stories like this, by day on the green island; its first lines say what a story finds there. The film's own files are `film/kite.js`, `film/kite.json` and `film/audio/kite/`.

`who-is-snoring-with-sound.mp4` (1920×1080, just under 4 minutes) is a bedtime story: a terrible noise keeps the whole village awake, and Bram takes his lantern and listens to one friend after another, until everybody finds out who it really is. It plays on `film/day.js` by night; its files are `film/snore.js`, `film/snore.json` and `film/audio/snore/`.

`the-mixed-up-farm-with-sound.mp4` (1920×1080, just over 4 minutes) is a sing-along: a cheeky little wind mixes up the animals’ voices, and Bram sings “Old Bram, he had a farm” with every sound wrong until each voice is back where it belongs. It plays on `film/day.js` by day; its files are `film/mixed.js`, `film/mixed.json` and `film/audio/mixed/`.
`whos-behind-the-barn-door-with-sound.mp4` (1920×1080, just over 4 minutes) is a guessing game about animals: children see one clue, hear one sound, and say who is behind the door, and then learn one true thing about it and the name of its baby. It plays on `film/day.js` by day; its files are `film/barn.js`, `film/barn.json` and `film/audio/barn/`.

`whos-behind-the-big-green-bush-with-sound.mp4` (1920×1080, 4 minutes) is the next guessing game, out in the warm grasslands with five friends from Odo's travels and a cow. A lion's tail sways behind the rock all the way through, for sharp eyes. Its files are `film/bush.js`, `film/bush.json` and `film/audio/bush/`; about a third of its spoken lines are cut from the barn's.

`the-runaway-alphabet-with-sound.mp4` (1920×1080, 3 minutes) is a song that teaches the alphabet, on the green island in summer: the wind blows Bram's 26 wooden letters away, and he and the nine animals sing them home, from A to Z. Its files are `film/abc.js`, `film/abc.json` (when every letter is sung, and the outlines of the letters, from the MgOpen font that comes with three.js) and `film/audio/abc/`.

**Ten at the Picnic** (`ten-at-the-picnic-with-sound.mp4`, 2:20, 16:9) is a counting song from 1 to 10. Bram sits at his picnic and counts only one friend, himself. Nine animals join him, and every number brings something to count, from one cake to ten stars. `film/numbers.js` has its scenes and `film/numbers.json` its times; `"base": "abc"` gives it the props and helpers of `abc.js`.

**The Lost Colours** (`wizard-tower/film/the-lost-colours-with-sound.mp4`, 2:18, 16:9) is a song about seven colours. Rain washes every colour out of the village, and Bram brings them back with pots of red, yellow, blue and white, mixing the ones that are missing. Its scenes are in `film/colours.js` and its timing in `film/colours.json`; `STORY=colours bash make.sh` and `merge.py --story colours` build it.

**The Shape Train** (`wizard-tower/film/the-shape-train-with-sound.mp4`, 2:27, 16:9) is a song about eight shapes. Bram finds a box of shapes and builds a train out of them, and the oval lamp turns out to be an egg. Its scenes are in `film/shapes.js` and its timing in `film/shapes.json`; `STORY=shapes bash make.sh` and `merge.py --story shapes` build it.

## The menu

The button at the top left opens the menu: the island, all characters in 3D, all videos to download, every earlier version, and a message that starts a new story in a new Claude chat. It lives in `wizard-tower/studio/`: `catalogue.js` is the list of what there is, `studio.js` and `studio.css` show it, and `pics/` holds the pictures. While one of its pages is open the island rests. Films leave the menu out (`plain` in `film/open.mjs`).

Downloads come from this project on GitHub, from the branch named at the top of `catalogue.js`. Change it there if the files move to another branch.

### Adding to the menu

- **A character:** add one entry to `characters` in `studio/catalogue.js`. If it is a new kind in `characters/animals.js`, run `node characters/export.mjs lion` for its 3D model and `node studio/pictures.mjs lion` for its pictures, with its own name. A guest who is only in a video needs no `model`, just a picture `pics/<id>.webp`.
- **A video:** add one entry to the top of `videos`, with a still from it as `pics/<id>.webp`, 720 wide. The characters in `cast` get a link to it by themselves.
- **A version of the island:** add one entry to the top of `versions`, with the commit that holds it and a picture.

## The characters

`wizard-tower/characters/` is a library of characters that any story can call in. It starts with nine blocky animals in Bram's style. They are not on the island by themselves: Bram's travelling brother Odo met them on his way, so they turn up when a story gives them a reason.

| Name | Animal | Height | Trick |
| --- | --- | --- | --- |
| Bristle | `warthog` | 0.80 | digs on his knees |
| Kiki | `hyena` | 0.95 | laughs herself off her feet |
| Saffi | `gazelle` | 1.10 | springs straight up on stiff legs |
| Marmalade | `lion` | 1.15 | roars until his mane shakes |
| Dumpling | `hippo` | 1.30 | the widest yawn in the world |
| Domino | `zebra` | 1.40 | kicks up both back legs |
| Juniper | `antelope` | 1.55 | bows down to the ground |
| Pebble | `elephant` | 2.20 | trumpets with her trunk in the air |
| Maple | `giraffe` | 3.00 | does the splits to look you in the eye |

Heights are in the units of the island, where Bram is 1.11 high. Each animal has 14 moves (stand, walk, run, look, talk, yes, no, hello, dance, eat, sit, rest, sleep and its trick) and 7 moods (calm, happy, sad, cross, surprised, scared, sleepy). Any move goes with any mood.

A story in `film/` asks for one by its animal, at the top, before anything is drawn:

```js
const lion = cast('lion')                              // it stands on the island's ground by itself
lion.at(12, 14, 90)                                    // x, z and the way it faces, in degrees
lion.act('talk', t, { mood: 'happy', see: point })     // a move at second t, a mood, and a point to look at
lion.go([[12, 14], [15, 8]], 2, 9, t)                  // walks there between second 2 and second 9, or runs if time is short
lion.mix('stand', 'sit', k, t)                         // from one move to another, k from 0 to 1
lion.hold('back', dwarf)                               // puts a thing on its 'head' or 'back', or in its 'mouth'
```

The same second always gives the same picture, so frames can be rendered in any order. Version 2 paints a character like the other animals of the island. A story that plays in the snow of `crash.js` also sets `lion.floor = gy`, so that the animal stands on the snow.

**Bram** has a character sheet: `bram-character-sheet.png` shows him from every side, his faces, what he does, his size next to his friends, his things and his colours. The Bram on it is `bram.js`, the same one who lives on the island. When his hands are empty both arms hang straight down; an arm bends only when it holds something or does something. He is 1.11 high (1.28 with his axe), so he fits under the tower's door, which is 1.36.

```js
import { bram, POSES, FACES } from './bram.js'
const b = bram(); scene.add(b.group)
b.pose({ ...POSES.wave, ...FACES.Happy })              // or your own pose: the notes at the top of bram.js list every joint
```

`stride()` makes him walk or run without his feet sliding: `b.pose({ ...stride(u), ...FACES.Happy })`. On the island, `stepDwarf` in `index.html` decides what he does with his hands, feet and face.

**Bram's dog** is in `animals.js`, next to the nine: `animal('dog')`, or `cast('dog')` in a story. He stands 0.60 high and has the same moves and moods as they have, and he can trot, sit the way a dog sits and give you his paw. On the island, `stepDog` in `index.html` decides what he does; there he is `tower.dog`, and `tower.dog.a.act('sit', t)` poses him.

**The other animals of the island** are in `animals.js` as well: `cat`, `sheep`, `cow` and `pig` have the same moves and moods, `animal('cow', { coat: '#3f3a44' })` changes the colour and `young: true` makes a calf, a lamb, a piglet or a kitten, and also a calf of the elephant, giraffe and hippo, a foal of the zebra, and a cub of the lion and the hyena. `fowl('hen')` and `fowl('duck')` (`coat: 'chick'` makes their little ones) have two legs and are posed with `move({ peck: 1 })`, and there is `butterfly()`. In a story, `cast('cow')` and `cast('hen')` bring them in. On the island they are `tower.flock`, `tower.cat`, `tower.ducks`, `tower.pondDucks` and `tower.moths`.

After a change to `bram.js` or to one of these animals in `animals.js`, run `npm install` in `../film` once and then `node bram-to-island.mjs`. It copies them all into `index.html` and `wizard-tower.glb` and leaves everything else in them alone. `bash bram-sheet/make.sh` draws the character sheet again; it renders the pictures with Blender.

The thirteen stories up to The New Year Promise were filmed with an earlier Bram, whose right arm was always bent, and with earlier, simpler animals. `../film/first-bram.mjs` keeps them, and `open.mjs` puts them back when one of those stories is rendered again, so they come out as they are. New stories get the Bram and the animals of the island.

- `animals.js`: all nine and the animals of the island, built in code. The notes at its top list everything a character can do. `cast('lion', { size: 2 })` makes a bigger one.
- `index.html`: a page to try them: play the moves and moods, stop at any moment, turn an animal round, stand it next to Bram, and save a 3D model or a cut-out picture. Open it from a web server.
- `pictures/`: each character cut out, as a large PNG.
- `glb/`: each character as a 3D model, the animals with their 14 moves, for Blender, Unity, Godot and other 3D tools. Run `node export.mjs` after a change to `animals.js` (it needs `npm install` in `film/` once).
