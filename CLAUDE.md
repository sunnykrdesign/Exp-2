# Working on this project

Two things live here: `index.html` at the root is Mochi, a separate page that stays as it is. Everything else is **Wizard Tower Island** in `wizard-tower/`: a 3D island, its characters, and the kids' videos made with them. `README.md` explains how each part works.

Start with `wizard-tower/studio/catalogue.js`. It lists every character, video and version, and the menu on the island shows what it says.

## Whenever something new is made

- **A new character, video or version of the island always goes into the menu**, with its picture and its download links. The README says how, under "Adding to the menu".
- Finished videos and old versions stay as they are.

## Characters

- Bram is the hero. Use the refined one, `wizard-tower/characters/bram.js`. Empty hands hang straight down: an arm that is always bent is a mistake. He must fit under the tower door.
- Stay with the blocky low-poly style, with care in every detail.
- Everything on the island has something to do with Bram.

## Videos

- 16:9 for long videos and songs, 9:16 for reels, always with titles, voice, music and effects.
- No captions or script written under the picture.
- Stories suit children of about 2 to 6, and end well.
- Voices, music and effects come from ElevenLabs. Reuse recordings in `wizard-tower/film/audio/` before making new ones, because new ones cost credits. The voices are named in the `.json` file of each film.
- New stories by day play on `film/day.js`, with today's Bram and animals; `film/kite.js` shows how. The stage in `film/crash.js` still poses the first Bram, so a new story in the snow needs his moves written for `bram.js`.
