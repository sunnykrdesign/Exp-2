/* Everything the menu of the island shows. To add a character, a video or a version, add one entry here and put its picture into pics/ (see "Adding to the menu" in the README).
   Files that people can download are named by their path inside wizard-tower/. They are fetched from the project on GitHub, from the branch named here. */
window.STUDIO = {
  project: 'https://github.com/sunnykrdesign/Exp-2', branch: 'claude/focused-franklin-k31mhy',

  /* ---------- characters ----------
     id: also the page's address (#lion) and the picture (pics/lion.webp).  paper: the colour behind it.  model: how the 3D view makes it.
     forms: the shapes it comes in, each with what animal(), fowl() or butterfly() needs.  before: a picture of an earlier design. */
  groups: [['home', 'Bram and his home'], ['farm', 'On the farm'], ['friends', 'Odo’s nine friends'], ['guests', 'Guests in the videos']],
  characters: [
    { id: 'bram', group: 'home', name: 'Bram', kind: 'The hero, a dwarf', paper: '#f2b705', model: 'bram', high: 1.11, about: 'Looks grumpy and is the kindest soul in the village. He builds, bakes, farms and helps everybody, and he grumbles while he does it.', trick: 'Carries his axe on his back, and works with both hands', voice: 'Fjalar, a gruff Scottish dwarf (ElevenLabs)', ask: 'Use the refined Bram from wizard-tower/characters/bram.js.', before: 'was-bram.webp', files: [['Character sheet', 'characters/bram-character-sheet.png']] },
    { id: 'dog', group: 'home', name: 'Bram’s dog', kind: 'Dog', paper: '#7cc6e8', model: 'animal', high: .6, about: 'One morning he was sitting outside the tower door, and he has walked one step behind Bram ever since.', trick: 'Sits down and gives you his paw', ask: 'cast(\'dog\')', before: 'first-dog.webp' },
    { id: 'cat', group: 'home', name: 'The cat', kind: 'Cat', paper: '#f49a7b', model: 'animal', high: .47, about: 'She came in out of the rain one night and took the warm side of the fire. She lives with Bram. She would say it is the other way round.', trick: 'Has a good long stretch', ask: 'cast(\'cat\')', before: 'first-cat.webp' },

    { id: 'cow', group: 'farm', name: 'Buttercup', kind: 'Cow', paper: '#9ad17a', model: 'animal', high: 1.25, forms: [['Cow', {}], ['Calf', { young: true }]], about: 'Has seen everything, and chewed on it. Daisy, Clover and Pudding are her calves. Pudding thinks she is a dog.', trick: 'Moos', ask: 'cast(\'cow\')', before: 'first-cow.webp' },
    { id: 'sheep', group: 'farm', name: 'The jumping sheep', kind: 'Sheep', paper: '#86b8f0', model: 'animal', high: .7, forms: [['Sheep', {}], ['Lamb', { young: true }]], about: 'Thinks about grass, then thinks about it again. Every so often one of them jumps straight up.', trick: 'Jumps for no reason at all', ask: 'cast(\'sheep\')', before: 'first-sheep.webp' },
    { id: 'pig', group: 'farm', name: 'The mud club', kind: 'Pig', paper: '#8fd3c0', model: 'animal', high: .56, forms: [['Pig', {}], ['Piglet', { young: true }]], about: 'Clean once, and did not care for it. Bram built the pigs a lovely clean house. They sleep in the mud and use the house for visitors.', trick: 'Shakes off the mud', ask: 'cast(\'pig\')', before: 'first-pig.webp' },
    { id: 'hen', group: 'farm', name: 'The early birds', kind: 'Hen', paper: '#ffd05c', model: 'fowl', high: .47, forms: [['Red', { coat: 'red' }], ['White', { coat: 'white' }], ['Black', { coat: 'black' }]], about: 'Five hens and no rooster. Bram gets them out of bed every morning, and they have never forgiven him.', trick: 'Flaps her wings', ask: 'cast(\'hen\')', before: 'first-hen.webp' },
    { id: 'duck', group: 'farm', name: 'The ducks', kind: 'Duck', paper: '#f3a0b8', model: 'fowl', high: .44, forms: [['Drake', { coat: 'drake' }], ['Mother', { coat: 'brown' }], ['Duckling', { coat: 'chick' }]], about: 'Bram taught them to stay close to the bank. They taught him that a splash is a kind of hello.', trick: 'Dips its head under water', ask: 'cast(\'duck\')', before: 'first-duck.webp' },
    { id: 'butterfly', group: 'farm', name: 'Butterflies', kind: 'Butterfly', paper: '#b7a6f0', model: 'butterfly', forms: [['Yellow', { coat: 'yellow' }], ['Pink', { coat: 'pink' }], ['Blue', { coat: 'blue' }]], about: 'Six of them live among the flowers, two of each colour.', trick: 'Never lands when you want it to' },

    { id: 'lion', group: 'friends', name: 'Marmalade', kind: 'Lion', paper: '#5fb6f3', model: 'animal', high: 1.15, about: 'Has the loudest roar and the softest heart.', trick: 'Roars until his mane shakes', ask: 'cast(\'lion\')' },
    { id: 'elephant', group: 'friends', name: 'Pebble', kind: 'Elephant', paper: '#ffb38a', model: 'animal', high: 2.2, about: 'The biggest friend, and the best at secrets.', trick: 'Trumpets with her trunk in the air', ask: 'cast(\'elephant\')' },
    { id: 'giraffe', group: 'friends', name: 'Maple', kind: 'Giraffe', paper: '#8fd694', model: 'animal', high: 3, about: 'Sees tomorrow’s weather before anyone else.', trick: 'Does the splits to look you in the eye', ask: 'cast(\'giraffe\')' },
    { id: 'zebra', group: 'friends', name: 'Domino', kind: 'Zebra', paper: '#ff8f8f', model: 'animal', high: 1.4, about: 'Cannot walk past a race without winning it.', trick: 'Kicks up both back legs', ask: 'cast(\'zebra\')' },
    { id: 'hippo', group: 'friends', name: 'Dumpling', kind: 'Hippo', paper: '#a5dd9b', model: 'animal', high: 1.3, about: 'Eats first and worries never.', trick: 'The widest yawn in the world', ask: 'cast(\'hippo\')' },
    { id: 'antelope', group: 'friends', name: 'Juniper', kind: 'Antelope', paper: '#7fd0d6', model: 'animal', high: 1.55, about: 'Good manners, long horns, longer memory.', trick: 'Bows down to the ground', ask: 'cast(\'antelope\')' },
    { id: 'gazelle', group: 'friends', name: 'Saffi', kind: 'Gazelle', paper: '#a9a4f7', model: 'animal', high: 1.1, about: 'Hears everything, and jumps at most of it.', trick: 'Springs straight up on stiff legs', ask: 'cast(\'gazelle\')' },
    { id: 'hyena', group: 'friends', name: 'Kiki', kind: 'Hyena', paper: '#8fdcae', model: 'animal', high: .95, about: 'Laughs first and finds out why later.', trick: 'Laughs herself off her feet', ask: 'cast(\'hyena\')' },
    { id: 'warthog', group: 'friends', name: 'Bristle', kind: 'Warthog', paper: '#ffdd55', model: 'animal', high: .8, about: 'Brave right up to the moment something moves.', trick: 'Digs on his knees', ask: 'cast(\'warthog\')' },

    { id: 'santa', group: 'guests', name: 'Santa', kind: 'Christmas guest', paper: '#e4695f', about: 'Crashed on Bram’s farm one Christmas Eve, and has been back since.', voice: 'Mr. Claus (ElevenLabs)' },
    { id: 'reindeer', group: 'guests', name: 'The reindeer', kind: 'Christmas guest', paper: '#d9a066', about: 'Bram took it for a cow with small horns.' },
    { id: 'snowman', group: 'guests', name: 'The snowman', kind: 'Christmas guest', paper: '#9cc4ea', about: 'Has only one rule: never go near fire. He breaks it for Bram.' },
    { id: 'pumpkin', group: 'guests', name: 'The littlest pumpkin', kind: 'Autumn guest', paper: '#f08a3c', about: 'The smallest pumpkin in the patch, until Bram keeps coming back to it.' }
  ],

  /* ---------- videos ----------
     Newest first. files: [shape, file in film/, size in MB]; "silent" is the same video without sound.  thumb: its YouTube thumbnail in channel/. */
  videos: [
    { id: 'the-new-year-promise', title: 'The New Year Promise', type: 'Story', season: 'New Year', date: '2026-12-29', secs: 300, cast: 'bram nine', about: 'Everybody promises to be better: no roaring, no kicking, no grumbling. Then Bram gets stuck in the snow and is too polite to call for help.', files: [['16:9', 'the-new-year-promise-with-sound.mp4', 88]] },
    { id: 'the-shape-train', title: 'The Shape Train', type: 'Song', season: 'Learning', date: '2026-12-27', secs: 147, cast: 'bram dog nine', about: 'Bram finds a box of shapes and builds a train out of all eight.', files: [['16:9', 'the-shape-train-with-sound.mp4', 76]], silent: [['16:9', 'the-shape-train.mp4', 71]], thumb: 'thumbnail-shapes.jpg' },
    { id: 'the-lost-colours', title: 'The Lost Colours', type: 'Song', season: 'Learning', date: '2026-12-27', secs: 138, cast: 'bram nine', about: 'Rain washes every colour out of the village, and Bram paints and mixes them back.', files: [['16:9', 'the-lost-colours-with-sound.mp4', 72]], silent: [['16:9', 'the-lost-colours.mp4', 67]], thumb: 'thumbnail-colours.jpg' },
    { id: 'ten-at-the-picnic', title: 'Ten at the Picnic', type: 'Song', season: 'Learning', date: '2026-12-26', secs: 140, cast: 'bram nine', about: 'Count from 1 to 10 as one friend after another comes to Bram’s picnic.', files: [['16:9', 'ten-at-the-picnic-with-sound.mp4', 72]], silent: [['16:9', 'ten-at-the-picnic.mp4', 67]], thumb: 'thumbnail-numbers.jpg' },
    { id: 'the-runaway-alphabet', title: 'The Runaway Alphabet', type: 'Song', season: 'Learning', date: '2026-12-26', secs: 183, cast: 'bram dog nine', about: 'The wind blows Bram’s 26 wooden letters away, and everybody sings them home from A to Z.', files: [['16:9', 'the-runaway-alphabet-with-sound.mp4', 93]], silent: [['16:9', 'the-runaway-alphabet.mp4', 87]], thumb: 'thumbnail-alphabet.jpg' },
    { id: 'who-ate-the-cake', title: 'Who Ate the Cake?', type: 'Story', season: 'New Year', date: '2026-12-26', secs: 300, cast: 'bram nine', about: 'Bram bakes a cake and guards it himself. In the morning it is gone, and he turns detective.', files: [['16:9', 'who-ate-the-cake-with-sound.mp4', 87]], thumb: 'thumbnail-cake.jpg' },
    { id: 'the-great-big-yawn', title: 'The Great Big Yawn', type: 'Story', season: 'New Year', date: '2026-12-26', secs: 180, cast: 'bram nine', about: 'Somebody has to ring the bell at midnight, but the hippo yawns, and a yawn is catching.', files: [['16:9', 'the-great-big-yawn-with-sound.mp4', 89]], thumb: 'thumbnail-yawn.jpg' },
    { id: 'the-quietest-midnight', title: 'The Quietest Midnight', type: 'Story', season: 'New Year', date: '2026-12-25', secs: 180, cast: 'bram dog sheep santa', about: 'Bram has built the loudest rocket there ever was, but the smallest lamb is afraid of the bang.', files: [['16:9', 'the-quietest-midnight-with-sound.mp4', 89]] },
    { id: 'the-present-with-no-name', title: 'The Present With No Name', type: 'Story', season: 'Christmas', date: '2026-12-25', secs: 59, cast: 'bram dog santa', about: 'Every Christmas Eve Bram leaves a present without a name in the snow. This year the dog stays up to see who takes it.', files: [['9:16', 'the-present-with-no-name-vertical-with-sound.mp4', 48]], silent: [['9:16', 'the-present-with-no-name-vertical.mp4', 46]] },
    { id: 'the-snowmans-only-rule', title: 'The Snowman’s Only Rule', type: 'Story', season: 'Christmas', date: '2026-12-25', secs: 59, cast: 'bram dog sheep snowman', about: 'A snowman may never go near fire, until Bram is lost in a storm and needs a light.', files: [['9:16', 'the-snowmans-only-rule-vertical-with-sound.mp4', 39], ['16:9', 'the-snowmans-only-rule-with-sound.mp4', 42]], silent: [['9:16', 'the-snowmans-only-rule-vertical.mp4', 37], ['16:9', 'the-snowmans-only-rule.mp4', 40]] },
    { id: 'the-night-santa-crashed', title: 'The Night Santa Crashed', type: 'Story', season: 'Christmas', date: '2026-12-25', secs: 60, cast: 'bram dog santa reindeer', about: 'Bram does not believe in Santa. Then a sleigh comes down on his farm, and he has a tractor.', files: [['16:9', 'the-night-santa-crashed-with-sound.mp4', 48], ['9:16', 'the-night-santa-crashed-vertical-with-sound.mp4', 48]], silent: [['16:9', 'the-night-santa-crashed.mp4', 46], ['9:16', 'the-night-santa-crashed-vertical.mp4', 46]] },
    { id: 'the-last-lantern', title: 'The Last Lantern', type: 'Story', season: 'Christmas', date: '2026-12-24', secs: 30, cast: 'bram dog', about: 'Bram makes a lantern for every door in the village, and keeps none for himself.', files: [['9:16', 'the-last-lantern.mp4', 31]] },
    { id: 'the-littlest-pumpkin', title: 'The Littlest Pumpkin', type: 'Story', season: 'Autumn', date: '2026-12-24', secs: 30, cast: 'bram dog sheep pumpkin', about: 'Every pumpkin on the farm grows big, except one. Bram keeps coming back to it.', files: [['16:9', 'the-littlest-pumpkin.mp4', 35], ['9:16', 'the-littlest-pumpkin-vertical.mp4', 28]] }
  ],

  /* ---------- versions ----------
     Newest first. at: the commit that holds this version of the island; it is one web page that opens by itself.  pics: one picture, or before and after. */
  versions: [
    { title: 'New farm animals', date: '2026-12-29', at: 'c5f3198', pics: ['was-farm.webp', 'now-farm.webp'], wide: true, text: 'The cat, sheep, cows, pigs, hens, ducks and butterflies were rebuilt. Each has its own day and a trick when you tap it, and there are young ones.' },
    { title: 'A new dog', date: '2026-12-29', at: 'a10f7b2', pics: ['was-dog.webp', 'now-dog.webp'], text: 'He sits at Bram’s side, runs to catch up, gives you his paw and rides in the trailer.' },
    { title: 'The refined Bram', date: '2026-12-29', at: 'd3cbf5e', pics: ['was-bram.webp', 'bram.webp'], text: 'Both arms hang straight when his hands are empty. Before, his right arm was always bent. He also got cleaner hands, moustache, buckle and boots, and a character sheet.' },
    { title: 'The cinematic island (v2)', date: '2026-12-25', at: '9d97a51', pics: ['island-7.webp'], text: 'Blossom trees, laid stone, soft shadows, mist and a clear pond with koi. The original look stayed as v1.' },
    { title: 'The floating diamond', date: '2026-12-24', at: '89a9f53', pics: ['island-6.webp'], text: 'The land became one big diamond in the sky, with a winding river and two waterfalls. New trees and timber came just before.' },
    { title: 'One wide island', date: '2026-12-24', at: '6d2e0ac', pics: ['island-5.webp'], text: 'Village and farm grew together, with hills, cliffs, woods and a river out of a cave.' },
    { title: 'Bram’s family farm', date: '2026-12-24', at: 'bf973d1', pics: ['island-4.webp'], text: 'A second island with a farmhouse, a barn, fields and a tractor to drive. Every house got a story.' },
    { title: 'The village', date: '2026-12-24', at: 'ad07cd4', pics: ['island-3.webp'], text: 'Cottages, a windmill, a waterfall, a river and pets. Bram could walk everywhere.' },
    { title: 'Bram arrives', date: '2026-12-24', at: 'a1d34eb', pics: ['island-2.webp'], text: 'The first Bram stood beside the tower, made to fit under its door.' },
    { title: 'The first tower', date: '2026-12-24', at: 'f6e70eb', pics: ['island-1.webp'], text: 'Where it all began: one wizard’s tower on a small rock.' }
  ],

  /* ---------- other files to take along ---------- */
  files: [
    ['The whole island as a 3D model', 'wizard-tower.glb', 'GLB, 55 MB'], ['Bram’s character sheet', 'characters/bram-character-sheet.png', 'PNG, 8 MB'],
    ['Profile picture for the channel', 'channel/profile-picture.png', 'PNG'], ['Banner picture without a name', 'channel/art/banner.png', 'PNG, 5 MB']
  ]
}
