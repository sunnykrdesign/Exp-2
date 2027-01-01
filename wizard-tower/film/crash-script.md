# The Night Santa Crashed

A Christmas story in 60 seconds. The two videos are finished and silent: `the-night-santa-crashed.mp4` (16:9) and `the-night-santa-crashed-vertical.mp4` (9:16). The same two with sound end in `-with-sound.mp4`.
This page holds the story and everything ElevenLabs needs to give it a voice, sounds and music.

## The story

Bram the dwarf does not believe in Santa. As a little boy he wrote to him once, and nobody ever wrote back. So on Christmas Eve he hammers a sign into the snow: NO SANTA. That very night Santa falls out of the sky and lands in Bram's field, with a broken sleigh, a limping reindeer and a full sack of presents. Bram grumbles, looks at his old tractor, and has an idea. With a pinch of magic dust the tractor flies, and Bram pulls the sleigh over every rooftop and past the moon. At sunrise Santa gives him an old letter. It is Bram's own: "Dear Santa, I wish I could FLY! Bram, age 6."

**The twist:** Behind Bram's back the reindeer pulls off its bandage and jumps for joy, and Santa snaps the runner back on with one tap. Nothing was ever broken. Santa crashed on purpose, because it was the only way to give Bram his wish.

**Hidden clues for the second time you watch it:** In the very first picture Santa is reading an old letter, nods and then pulls the reins on purpose. In the wide video the reindeer already wears its bandage there, before anything has crashed. And when it limps, it and Santa look at each other for a moment, and Santa winks.

## How to add the sound

1. Connect ElevenLabs to Claude (the ElevenLabs MCP) and open this project.
2. Paste the request below. Claude makes the files and puts them in `wizard-tower/film/audio/crash/`.
3. The last step of the request joins everything with one command. It writes `the-night-santa-crashed-with-sound.mp4` and `the-night-santa-crashed-vertical-with-sound.mp4` and leaves the silent videos as they are:

```bash
python3 merge.py
```

You can run it after every new file. What is still missing is simply left out. To only see what is missing and which lines are too long:

```bash
python3 merge.py --check
```

### The request to paste

```text
Use the ElevenLabs tools to make the sound for "The Night Santa Crashed". The full script is in wizard-tower/film/crash-script.md. Follow it exactly.
1. Narrator: one text-to-speech request with the whole text block under "Narrator". Voice George, voice ID JBFqnCBsd6RMkjVDRZzb, model eleven_v4. Name the file narrator.mp3.
2. Santa and Bram: one request each, with the texts under "Santa and Bram". Find a fitting voice first.
3. Sound effects: one request for each row of the table under "Sound effects", with the length given there.
4. Music: one request with the prompt under "Music", instrumental, 60 seconds. Name the file music.mp3.
Save every file in wizard-tower/film/audio/crash/ under the name given in the script. If a tool gives you a link instead of a file, download it there.
Start with the voices, then the effects, then the music. Tell me what the music will cost before you make it.
Then run "python3 merge.py" in wizard-tower/film and read what it says. If a line is too long for its place, make only that line again, a little faster, as voice-NN.mp3. Show me both videos.
```

## Narrator

George, voice ID `JBFqnCBsd6RMkjVDRZzb`, model `eleven_v4`, stability 0.5, similarity 0.75. One request, saved as `narrator.mp3`. The words in square brackets tell the voice how to speak; they are not read out.
You do not need to cut anything: `merge.py` finds the pauses and puts each line in its place.

```text
[calm, low storyteller voice] One Christmas Eve... Santa CRASHED.
[long pause]
[dry, amused] Right onto the farm of a dwarf who didn't BELIEVE in him.
[long pause]
[soft, a little sad] Bram wrote to him once.
[long pause]
[soft, sad] Nobody ever wrote back.
[long pause]
[hushed, careful] Something had landed in the field.
[long pause]
[whispers] Something... with HORNS.
[long pause]
[flat, relieved] SMALL horns.
[long pause]
[matter-of-fact, counting] A broken sleigh.
[long pause]
A limping reindeer.
[long pause]
And a FULL sack of presents.
[long pause]
[warm, with a grin] But Bram had a TRACTOR.
[long pause]
[wonder growing] And Santa had a pinch of MAGIC.
[long pause]
[joyful, light] Over every rooftop.
[long pause]
Down every chimney.
[long pause]
[slow, full of awe] For one night... Bram could FLY.
[long pause]
[gentle, quiet] At sunrise, Santa gave him a letter.
[long pause]
[tender, surprised] It was his own.
[long pause]
[reading a child's letter aloud, moved] Dear Santa... I wish I could FLY. Bram, age six.
[long pause]
[slowly, letting it sink in] Santa NEVER crashes.
[long pause]
[smiling, mischievously] Not by ACCIDENT.
[long pause]
[warm, soft, closing the book] Some wishes just take a little longer.
```

If one line does not sound right, make only that line again and save it as `voice-NN.mp3` with the number from this table. It then replaces the line in the long recording.

| No. | When | Words |
| --- | --- | --- |
| 01 | 0:00.5–0:03.5 | One Christmas Eve... Santa crashed. |
| 02 | 0:03.7–0:07.6 | Right onto the farm of a dwarf who didn't believe in him. |
| 03 | 0:07.8–0:09.3 | Bram wrote to him once. |
| 04 | 0:09.4–0:10.9 | Nobody ever wrote back. |
| 05 | 0:13.4–0:15.4 | Something had landed in the field. |
| 06 | 0:15.6–0:17.2 | Something... with horns. |
| 07 | 0:17.9–0:19.2 | Small horns. |
| 09 | 0:23.1–0:24.4 | A broken sleigh. |
| 10 | 0:24.6–0:26.1 | A limping reindeer. |
| 11 | 0:26.1–0:28.2 | And a full sack of presents. |
| 12 | 0:28.5–0:30.2 | But Bram had a tractor. |
| 13 | 0:30.4–0:32.6 | And Santa had a pinch of magic. |
| 14 | 0:35.4–0:36.8 | Over every rooftop. |
| 15 | 0:36.9–0:38.4 | Down every chimney. |
| 17 | 0:41.6–0:45.0 | For one night... Bram could fly. |
| 18 | 0:45.5–0:47.9 | At sunrise, Santa gave him a letter. |
| 19 | 0:48.0–0:49.2 | It was his own. |
| 20 | 0:49.7–0:53.8 | Dear Santa... I wish I could fly. Bram, age six. |
| 21 | 0:54.0–0:55.5 | Santa never crashes. |
| 22 | 0:55.8–0:57.0 | Not by accident. |
| 23 | 0:57.4–0:59.8 | Some wishes just take a little longer. |

## Santa and Bram

| File | When | Voice | Text to send |
| --- | --- | --- | --- |
| `voice-08.mp3` | 0:21.2–0:22.9 | Santa: Mr. Claus, voice ID `uDsPstFWFBUXjIBimV7s`, model `eleven_v4`, stability 0.4, similarity 0.75 | [quick, dazed] Ho ho, ow! |
| `voice-16.mp3` | 0:39.1–0:40.6 | Bram: Fjalar, a gruff Scottish dwarf, voice ID `TLS15X9bCEDl1vGoUK57`, model `eleven_v4`, stability 0.4, similarity 0.75 | [overjoyed, shouting] WOO-HOO! |

Search the ElevenLabs voice library for these two. If you would rather not, let George say both lines.

## Sound effects

15 short sounds, 23 seconds together. Several are used more than once.

| File | Seconds | Prompt | Used for |
| --- | --- | --- | --- |
| `fx-fall.mp3` | 2.5 | Cartoon falling whistle of something heavy tumbling down from the night sky, long and descending, with rushing wind, no impact at the end | Santa tumbles out of the sky; later the light comes down behind Bram |
| `fx-hammer.mp3` | 1 | Loud single wooden mallet hit on a wooden stake, solid knock, close-up | Bram hammers in the sign, three blows |
| `fx-creak.mp3` | 1 | Small rusty metal letterbox lid creaks open slowly | The letter box opens |
| `fx-boom.mp3` | 2.5 | Something heavy crashes into deep snow not far away, big soft boom with a low rumbling tail | The crash behind Bram |
| `fx-slam.mp3` | 0.6 | Small metal letterbox lid slams shut once, sharp and hollow | The letter box slams shut |
| `fx-flump.mp3` | 1.2 | A big heap of soft snow slides off a roof and lands with one heavy, muffled flump | The snow lands on Bram; later Santa lands in the snow |
| `fx-step.mp3` | 0.5 | One single slow footstep in deep crunchy snow, close | Careful steps towards the field; later the reindeer's happy jumps |
| `fx-snort.mp3` | 1 | Cute small baby reindeer gives one short friendly snort | The very small reindeer; later its limp |
| `fx-clink.mp3` | 0.8 | A curved iron sleigh runner drops onto frozen ground, one clear metallic clink | The runner drops off; at the end it snaps back on |
| `fx-cough.mp3` | 0.7 | Small old tractor engine coughs once and fails to start, comical | Ember coughs, twice |
| `fx-engine.mp3` | 5 | Small old tractor engine starts with a happy roar, then chugs along steadily | Ember starts and drives off |
| `fx-magic.mp3` | 2.5 | Magic dust, bright rising shimmer of tiny glass bells and sparkles, wondrous | The pinch of magic; again when the sleigh mends itself |
| `fx-whoosh.mp3` | 2 | One big soft whoosh as something large flies up and passes close overhead | Take-off over our heads; at the end the sleigh leaves |
| `fx-paper.mp3` | 1.2 | An old folded paper letter is slowly unfolded, soft dry crackle, close | The old letter |
| `fx-rip.mp3` | 0.6 | A cloth bandage is pulled off in one quick rip | Off comes the bandage |

These cost nothing, because they come from the earlier films or are made by `merge.py`: the pop when Santa comes out of the snow, the little chimes, the winter wind, the morning birds and the sleigh bells.

## Music

One piece, 60 seconds, instrumental, saved as `music.mp3`. Until it is there, `merge.py` uses the music of the first film, so this can wait.

```text
Instrumental orchestral film score for a one-minute animated Christmas comedy, warm and playful, no vocals, exactly 60 seconds. 0 to 11 seconds: soft celesta, pizzicato strings and sleigh bells, a sly storyteller mood, then it stops dead. 11 to 17 seconds: almost silent, creeping low strings, mock suspense. 17 to 28 seconds: relief, funny pizzicato and bassoon, light woodblocks. 28 to 35 seconds: the rhythm builds, snare, strings and sleigh bells climb. 35 to 45 seconds: soaring full orchestra with French horns and a wordless choir, a huge joyful melody that peaks at 41 seconds. 45 to 54 seconds: tender solo piano with soft strings, a quiet sunrise. 54 to 57 seconds: mischievous pizzicato and celesta. 57 to 60 seconds: one warm final chord with bells.
```

If your tool takes a composition plan, this one gives every part its exact length. It is for model `music_v2` and has not been tried yet:

```json
{ "chunks": [
  {"text": "[Intro] {the last note is cut off}", "duration_ms": 11000, "positive_styles": ["instrumental", "orchestral film score", "Christmas", "soft celesta", "pizzicato strings", "light sleigh bells", "sly storyteller mood", "100 BPM"], "negative_styles": ["vocals", "electronic drums", "pop"]},
  {"text": "[Suspense]", "duration_ms": 6300, "positive_styles": ["instrumental", "almost silent", "creeping low strings", "quiet tremolo", "mock horror", "tiptoe rhythm"], "negative_styles": ["vocals", "loud", "drums"]},
  {"text": "[Comedy]", "duration_ms": 11000, "positive_styles": ["instrumental", "playful pizzicato", "comic bassoon", "light woodblocks", "clarinet", "warm and funny", "100 BPM"], "negative_styles": ["vocals", "sad", "electronic"]},
  {"text": "[Build]", "duration_ms": 6900, "positive_styles": ["instrumental", "driving strings", "snare roll", "sleigh bells", "rising brass", "growing excitement"], "negative_styles": ["vocals", "electronic"]},
  {"text": "[Flight] {the melody peaks after six seconds}", "duration_ms": 10000, "positive_styles": ["instrumental", "soaring full orchestra", "French horns", "sweeping strings", "wordless choir", "sleigh bells", "huge joyful melody"], "negative_styles": ["lyrics", "electronic"]},
  {"text": "[Sunrise]", "duration_ms": 8500, "positive_styles": ["instrumental", "tender solo piano", "soft warm strings", "quiet", "touching", "slow"], "negative_styles": ["vocals", "drums", "brass"]},
  {"text": "[Twist]", "duration_ms": 3300, "positive_styles": ["instrumental", "mischievous pizzicato", "celesta", "light", "cheeky"], "negative_styles": ["vocals", "drums"]},
  {"text": "[End] {one warm final chord that rings out}", "duration_ms": 3000, "positive_styles": ["instrumental", "warm final chord", "strings", "choir", "bells"], "negative_styles": ["lyrics", "drums"]}
] }
```

## Second by second

The words are already written on the picture, in both videos. If you change a line, change it in `crash.json` too and render the video again.

| Time | What we see | What we hear said | Sounds |
| --- | --- | --- | --- |
| 0:00.0–0:01.9 | In front of a huge moon, Santa reads an old letter by lantern light. He nods, puts it away and pulls the reins. Hard. | One Christmas Eve... Santa crashed. | fall, paper, sleigh bells |
| 0:01.9–0:03.7 | The snowy island from far away. A light tumbles down on it. Title: The Night Santa Crashed. | (nobody speaks) | – |
| 0:03.7–0:07.7 | Bram hammers a sign into the snow: NO SANTA. Only the dog sees the light in the sky. | Right onto the farm of a dwarf who didn't believe in him. | hammer |
| 0:07.7–0:11.1 | From inside the letter box: Bram opens it and hopes. It is empty. Behind him the light comes down, and the lid slams shut. | Bram wrote to him once.<br>Nobody ever wrote back. | fall, creak, boom, slam |
| 0:11.1–0:13.3 | All the snow from the roof lands on Bram. He blinks. | (nobody speaks) | flump |
| 0:13.3–0:17.3 | With a lantern, Bram and the dog creep towards a glow in the field. A huge shadow with horns grows over the snow. | Something had landed in the field.<br>Something... with horns. | step |
| 0:17.3–0:19.4 | It is a very small reindeer. The dog and the reindeer touch noses. | Small horns. | snort, chime |
| 0:19.4–0:23.0 | Two boots stick out of a snowdrift. One pull, two pulls, pop: Santa. | Santa: Ho... ho... ow. | flump, pop |
| 0:23.0–0:24.5 | The runner drops off the sleigh. | A broken sleigh. | clink |
| 0:24.5–0:26.1 | The reindeer holds up a bandaged leg. For a moment it and Santa look at each other. | A limping reindeer. | snort |
| 0:26.1–0:28.3 | A sack three times as big as Bram. Then he has an idea. | And a full sack of presents. | chime |
| 0:28.3–0:30.3 | Ember the tractor coughs, coughs, and starts. Her Christmas lights come on. | But Bram had a tractor. | cough, engine |
| 0:30.3–0:32.6 | Santa throws a pinch of magic dust. The wheels leave the ground. | And Santa had a pinch of magic. | magic |
| 0:32.6–0:35.2 | Tractor and sleigh race down the lane and fly off over our heads. | (nobody speaks) | whoosh |
| 0:35.2–0:36.8 | Over the snowy village. Presents float down on little parachutes. | Over every rooftop. | sleigh bells |
| 0:36.8–0:38.4 | A present drops down a chimney in a puff of gold. | Down every chimney. | chime |
| 0:38.4–0:41.2 | Bram's face at the wheel. He has never been so happy. | Bram: Woo-hoo! | – |
| 0:41.2–0:45.2 | Tractor and sleigh cross the moon. | For one night... Bram could fly. | – |
| 0:45.2–0:49.3 | Sunrise on the farm. Santa hands Bram an old letter. | At sunrise, Santa gave him a letter.<br>It was his own. | paper |
| 0:49.3–0:53.7 | The letter, in a child's crayon: Dear Santa, I wish I could FLY! Bram, age 6. | Dear Santa... I wish I could fly. Bram, age six. | paper |
| 0:53.7–0:55.4 | Behind everybody's back the reindeer pulls off the bandage and jumps for joy. The leg was never hurt. | Santa never crashes. | step, rip |
| 0:55.4–0:57.1 | Santa taps the sleigh and the runner snaps back on. He winks, a finger on his lips. | Not by accident. | clink, magic, chime |
| 0:57.1–1:00.0 | The sign now says SANTA; the NO is crossed out. Bram waves as the sleigh flies into the sunrise. Some wishes just take a little longer. | Some wishes just take a little longer. | whoosh, sleigh bells |

`merge.py` keeps the music quiet while somebody speaks and sets the whole sound to –14 LUFS, a usual loudness for online video. All times and loudness values are in `crash.json`. After a change there, `python3 merge.py --script` writes this page again.
