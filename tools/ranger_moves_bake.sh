#!/bin/bash
# THE RANGER'S NEW MOVES, BAKED WHOLE (tools/ranger_moves_bake.ts): he, and his seven bows a layer each.   tools/ranger_moves_bake.sh <scratch dir>        (some minutes)
set -e
mkdir -p "$1"
seq 0 7 | xargs -P 4 -I{} node --import tsx tools/ranger_moves_bake.ts paint {} "$1"
node --import tsx tools/ranger_moves_bake.ts join "$1"
# (the same pictures packed tighter: python's zopfli, where it is there)
python3 tools/ranger_moves_squeeze.py
