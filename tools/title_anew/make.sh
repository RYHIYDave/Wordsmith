#!/bin/bash
# THE FOUR STILLS FOR THE START SCREEN, made from nothing: tools/title_anew/make.sh [samples 1..5] [which, e.g. "1 4"]
# Each is built solid (pic<n>.cpp), then painted over by hand (over<n>.py); each in two forms: as wide as a phone, and "tall" for a tablet (the name in two rows).
# Out: godot/assets/title_anew/<name>.png and <name>_tall.png, 768 x 512 dots. Needs g++ with OpenMP, python3 with numpy and Pillow, for picture 1 zstandard besides. Nothing by chance: the same again each time.
set -e
D="$(cd "$(dirname "$0")" && pwd)"; O="$D/../../godot/assets/title_anew"; N="${1:-4}"; W="${2:-1 2 3 4}"; T="${TITLE_TMP:-$(mktemp -d)}"; mkdir -p "$O" "$T"
name() { case $1 in 1) echo 1_wheel;; 2) echo 2_behind_you;; 3) echo 3_the_name;; 4) echo 4_the_mountain;; esac; }
build() { g++ -std=c++20 -O2 -march=native -ffast-math -fopenmp -I"$D" "$D/pic$1.cpp" -o "$T/pic$1"; }
for n in $W; do build $n & [ -f "$D/pic${n}a.cpp" ] && build ${n}a & done; wait
for n in $W; do
  o="$O/$(name $n)"; "$T/pic$n" $N "$T/$n" full 2>/dev/null; "$T/pic$n" $N "$T/${n}t" full tall 2>/dev/null; far=(); [ -f "$D/pic${n}a.cpp" ] && "$T/pic${n}a" $N "$T/${n}a" full
  case $n in # (the phone's form also leaves who is where, for sheet.py)
    1) TITLE_WHO="$T/who1.npy" python3 "$D/over1.py" "$T/1.raw" "$o.png" "$T/1a.raw"; python3 "$D/over1.py" "$T/1t.raw" "${o}_tall.png" "$T/1a.raw"; TITLE_TMP="$T" python3 "$D/live.py" "$N";; # (it is alive: live.py makes what moves, and the still once more as its first picture)
    4) TITLE_WHO="$T/who4.npy" python3 "$D/over4.py" "$T/4a.raw" "$T/4.raw" "$o.png"; python3 "$D/over4.py" "$T/4a.raw" "$T/4t.raw" "${o}_tall.png" tall;;
    *) TITLE_WHO="$T/who$n.npy" python3 "$D/over$n.py" "$T/$n.raw" "$o.png"; python3 "$D/over$n.py" "$T/${n}t.raw" "${o}_tall.png" tall;;
  esac
  echo "made $(name $n)"
done
