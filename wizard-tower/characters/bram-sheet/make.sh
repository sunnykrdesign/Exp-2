#!/bin/bash
# bash make.sh : draws ../bram-character-sheet.png from the model in ../bram.js, in about ten minutes. FAST=6 bash make.sh gives a quick look.
# It needs the packages of ../../film (npm install there, or name their folder in FILM_DEPS) and a Python with Blender inside (pip install bpy; name that Python in PYTHON).
set -e; cd "$(dirname "$0")"; S=2; if [ -n "$FAST" ]; then S=1; fi; C=$(( $(nproc) / 2 )); [ $C -gt 0 ] || C=1
rm -rf pictures; node models.mjs pictures $S
for k in 0 1; do PART=$k/2 CORES=$C "${PYTHON:-python3}" render.py pictures/jobs.json > pictures/$k.log 2>&1 & done; wait
echo "$(cat pictures/?.log | grep -c '^done') drawn"; node shot.mjs pictures "${OUT:-../bram-character-sheet.png}" $S
