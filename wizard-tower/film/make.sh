#!/bin/bash
# Builds the-littlest-pumpkin.mp4. Needs node, ffmpeg and python3 with numpy; run "npm install" here first.
# TALL=1 bash make.sh builds the vertical version, the-littlest-pumpkin-vertical.mp4.
# STORY=christmas bash make.sh builds the-last-lantern.mp4, which is upright only.
# With frames already rendered: FRAMES=<dir> bash make.sh
set -e; cd "$(dirname "$0")"; W=$(mktemp -d); F=${FRAMES:-$W/frames}; O=the-littlest-pumpkin${TALL:+-vertical}.mp4; [ "$STORY" = christmas ] && O=the-last-lantern.mp4
if [ -z "$FRAMES" ]; then p=(); for k in 0 1 2; do node render.mjs "$F" ${TALL:+--tall} ${STORY:+--story $STORY} --part $k/3 & p+=($!); done; for q in "${p[@]}"; do wait "$q"; done; fi
python3 mix.py "$W/mix.wav" $STORY
ffmpeg -y -v error -framerate 30 -i "$F/%04d.jpg" -i "$W/mix.wav" -t 30 -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf 17 -maxrate 14M -bufsize 20M -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -ar 48000 -movflags +faststart "$O"
rm -r "$W"
