#!/bin/bash
# Builds the-littlest-pumpkin.mp4. Needs node, ffmpeg and python3 with numpy; run "npm install" here first.
# TALL=1 bash make.sh builds the vertical version, the-littlest-pumpkin-vertical.mp4.
# STORY=christmas bash make.sh builds the-last-lantern.mp4, which is upright only.
# STORY=crash bash make.sh builds the-night-santa-crashed.mp4, a minute long and silent; with TALL=1 its vertical version. merge.py adds the sound.
# With frames already rendered: FRAMES=<dir> bash make.sh
set -e; cd "$(dirname "$0")"; W=$(mktemp -d); F=${FRAMES:-$W/frames}; O=the-littlest-pumpkin${TALL:+-vertical}.mp4; [ "$STORY" = christmas ] && O=the-last-lantern.mp4
A=(-i "$W/mix.wav"); E=(-t 30 -crf 17 -maxrate 14M -bufsize 20M -c:a aac -b:a 256k -ar 48000); [ "$STORY" = crash ] && { O=the-night-santa-crashed${TALL:+-vertical}.mp4; A=(); E=(-an -crf 18 -maxrate 9M -bufsize 18M); }
if [ -z "$FRAMES" ]; then p=(); for k in 0 1 2; do node render.mjs "$F" ${TALL:+--tall} ${STORY:+--story $STORY} --quality .8 --part $k/3 & p+=($!); done; for q in "${p[@]}"; do wait "$q"; done; fi
[ "$STORY" = crash ] || python3 mix.py "$W/mix.wav" $STORY
ffmpeg -y -v error -framerate 30 -i "$F/%04d.jpg" "${A[@]}" -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 "${E[@]}" -movflags +faststart "$O"
rm -r "$W"
