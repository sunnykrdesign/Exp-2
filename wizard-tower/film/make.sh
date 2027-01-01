#!/bin/bash
# Builds the-littlest-pumpkin.mp4. Needs node, ffmpeg and python3 with numpy; run "npm install" here first.
# TALL=1 bash make.sh builds the vertical version, the-littlest-pumpkin-vertical.mp4.
# STORY=christmas bash make.sh builds the-last-lantern.mp4, which is upright only.
# STORY=crash bash make.sh builds the-night-santa-crashed.mp4, a minute long and silent; with TALL=1 its vertical version. merge.py adds the sound.
# STORY=snowman does the same for the-snowmans-only-rule.mp4 (then python3 merge.py --story snowman).
# STORY=gift TALL=1 does the same for the-present-with-no-name-vertical.mp4, which is upright only.
# STORY=rocket does the same for the-quietest-midnight.mp4, three minutes long and wide only.
# STORY=yawn does the same for the-great-big-yawn.mp4, also three minutes and wide only.
# STORY=cake does the same for who-ate-the-cake.mp4, five minutes long and wide only.
# STORY=promise does the same for the-new-year-promise.mp4, also five minutes and wide only, with the guests and helpers of cake.js.
# STORY=abc does the same for the-runaway-alphabet.mp4, a song from A to Z, three minutes long and wide only.
# STORY=numbers does the same for ten-at-the-picnic.mp4, a counting song with the props of abc.js, two minutes and twenty seconds long.
# STORY=colours does the same for the-lost-colours.mp4, a song about seven colours, also with the props of abc.js.
# STORY=shapes does the same for the-shape-train.mp4, a song about eight shapes, also with the props of abc.js.
# STORY=kite does the same for the-kite-that-wouldnt-come-down.mp4, three minutes and wide only, on the green stage of day.js with the refined Bram.
# STORY=snore does the same for who-is-snoring.mp4, three minutes and fifty seconds, by night on the stage of day.js.
# STORY=mixed does the same for the-mixed-up-farm.mp4, a sing-along of four minutes, by day on the stage of day.js.
# STORY=barn does the same for whos-behind-the-barn-door.mp4, a guessing game about animals, four minutes, by day on the stage of day.js.
# STORY=bush does the same for whos-behind-the-big-green-bush.mp4, the next guessing game, out in the grasslands.
# With frames already rendered: FRAMES=<dir> bash make.sh
set -e; cd "$(dirname "$0")"; W=$(mktemp -d); F=${FRAMES:-$W/frames}; O=the-littlest-pumpkin${TALL:+-vertical}.mp4; [ "$STORY" = christmas ] && O=the-last-lantern.mp4
A=(-i "$W/mix.wav"); E=(-t 30 -crf 17 -maxrate 14M -bufsize 20M -c:a aac -b:a 256k -ar 48000); N=; [ "$STORY" = bush ] && N=whos-behind-the-big-green-bush; [ "$STORY" = crash ] && N=the-night-santa-crashed; [ "$STORY" = snowman ] && N=the-snowmans-only-rule; [ "$STORY" = gift ] && N=the-present-with-no-name; [ "$STORY" = rocket ] && N=the-quietest-midnight; [ "$STORY" = yawn ] && N=the-great-big-yawn; [ "$STORY" = cake ] && N=who-ate-the-cake; [ "$STORY" = promise ] && N=the-new-year-promise; [ "$STORY" = abc ] && N=the-runaway-alphabet; [ "$STORY" = numbers ] && N=ten-at-the-picnic; [ "$STORY" = colours ] && N=the-lost-colours; [ "$STORY" = shapes ] && N=the-shape-train; [ "$STORY" = kite ] && N=the-kite-that-wouldnt-come-down; [ "$STORY" = snore ] && N=who-is-snoring; [ "$STORY" = mixed ] && N=the-mixed-up-farm; [ "$STORY" = barn ] && N=whos-behind-the-barn-door; [ -n "$N" ] && { O=$N${TALL:+-vertical}.mp4; A=(); E=(-an -crf 18 -maxrate 9M -bufsize 18M); }; [[ "$STORY" = rocket || "$STORY" = yawn || "$STORY" = abc || "$STORY" = numbers || "$STORY" = colours || "$STORY" = shapes ]] && E=(-an -crf 19 -maxrate 3900k -bufsize 7800k) # three minutes have to stay under the 100 MB that GitHub takes
[ "$STORY" = kite ] && E=(-an -crf 18 -maxrate 3900k -bufsize 7800k) # three minutes, to stay under what GitHub takes
[[ "$STORY" = snore || "$STORY" = mixed || "$STORY" = barn || "$STORY" = bush ]] && E=(-an -crf 18 -maxrate 3000k -bufsize 6000k) # nearly four minutes
[[ "$STORY" = cake || "$STORY" = promise ]] && E=(-an -crf 19 -maxrate 2300k -bufsize 4600k) # and five minutes too
if [ -z "$FRAMES" ]; then p=(); for k in 0 1 2; do node render.mjs "$F" ${TALL:+--tall} ${STORY:+--story $STORY} --quality .8 --part $k/3 & p+=($!); done; for q in "${p[@]}"; do wait "$q"; done; fi
[ -n "$N" ] || python3 mix.py "$W/mix.wav" $STORY
ffmpeg -y -v error -framerate 30 -i "$F/%04d.jpg" "${A[@]}" -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 "${E[@]}" -movflags +faststart "$O"
rm -r "$W"
