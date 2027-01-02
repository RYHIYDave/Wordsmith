#!/bin/bash
# THE CENSOR'S FIGHT FILMED, one run with its sound, nothing of ours in the picture (check_censor_anew.gd --what=fight --barefilm=1):
#   tools/censor_film.sh <out dir> [more arguments of the run]        (KEEP=<dir>: the pictures and the raw sound stay there)
#   from far (HELPERS.md 40): tools/censor_film.sh <out dir> --far=1 --hero=mage; NAME=<name>: what its files are called (he_fights)
#   his fight with the sculptures: ONLY=censculp tools/censor_film.sh <out dir> --censorlight=1 --censorbusts=1 --rangeranew=1 --words=power,power,power
#   without the walk to him and his entrance: FROM=fight tools/censor_film.sh ...
# Makes he_fights.mp4 (about -17 LUFS, its highest peak under -1 dB), sounds.json and fight_music.m4a.
set -e
OUT=$(realpath -m "$1"); shift; cd "$(dirname "$0")/.."; RUN=${KEEP:-$(mktemp -d)}; mkdir -p "$RUN/f" "$OUT"
timeout 3000 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/f.avi" -- --only=${ONLY:-censoranew} --what=fight --newfights=censor --placesanew=15 \
  --warrioranew=1 --mageanew=1 --swipehold=1 --bossintros=1 --censorintro=1 --barefilm=1 --phone=1266x585 --touch=1 --shots="$RUN" --frames="$RUN/f" --soundlog="$RUN/sounds.json" "$@" > "$RUN/log" 2>&1 || true
grep -E "CENSFIGHT|SCRIPT ERROR|SHADER ERROR" "$RUN/log" | cut -c1-200
python3 tools/censor_film.py "$RUN" "$OUT" "${NAME:-he_fights}"
[ -n "$KEEP" ] || rm -rf "$RUN"
