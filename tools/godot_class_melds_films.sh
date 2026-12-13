#!/usr/bin/env bash
# THE CLASS MELDS' FILMS (class_melds.gd; godot/scripts/film_class_melds.gd): each part played by the game under Godot's movie maker
# (its picture and its own sound mix, 30 frames a second), the caption drawn by the game at the top, written as mp4 (1920x1080,
# H.264, AAC) into docs/mockups/class_melds/.
#   tools/godot_class_melds_films.sh <work dir (absolute)> [part ...]   parts: smoking_1..5 charging_1..5 (all by default)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$1"; shift || true
OUT="$ROOT/docs/mockups/class_melds"
mkdir -p "$WORK" "$OUT"
PARTS=("$@"); [ ${#PARTS[@]} -eq 0 ] && PARTS=(smoking_1 smoking_2 smoking_3 smoking_4 smoking_5 charging_1 charging_2 charging_3 charging_4 charging_5)
# (a part is taken again, up to three times, until every meld in it showed its twist in front and behind: the floor is laid anew
# each time, and a wall in the way can cut a lunge short; FILMFX lines, film_class_melds.gd)
shown() {
  python3 - "$1" <<'PY'
import sys
plain = {"lunge", "unstoppable", "cloud"}
# (where the move's own moment is the twist: Comet's burning ground, Stampede's and Gallop's longer lunges, Onward's held blow,
# Inexorable's moving bubble)
own = {("comet", "front"), ("stampede", "front"), ("gallop", "front"), ("onward", "front"), ("inexorable", "behind"), ("adder", "behind")}
bad = []
for l in open(sys.argv[1]):
    if not l.startswith("FILMFX"):
        continue
    w = l.split()
    if (w[1], w[2]) in own:
        continue
    if not set(w[3:]) - plain:
        bad.append(w[1] + " " + w[2])
print(" ".join(bad))
sys.exit(1 if bad else 0)
PY
}
for p in "${PARTS[@]}"; do
  mkdir -p "$WORK/$p"
  for take in 1 2 3; do
    xvfb-run -a -s "-screen 0 1920x1080x24" timeout 900 godot --path "$ROOT/godot" --rendering-driver opengl3 \
      --resolution 1920x1080 --fixed-fps 30 --write-movie "$WORK/$p/film.avi" -- \
      --only=classmeldsfilm --part="$p" --paid=1 --shop=fake --classwords=1 --classmelds=1 --newsounds=1 --shots="$WORK/$p" \
      > "$WORK/$p/log.txt" 2>&1 || true
    if missing=$(shown "$WORK/$p/log.txt"); then break; fi
    echo "part $p, take $take: not shown: $missing"
  done
  # (from the first caption on: what came before it is the floor being laid)
  START=$(grep -m1 "^FILMCAP" "$WORK/$p/log.txt" | awk '{print $2}')
  START=${START:-0}
  SS=$(python3 -c "print(max(0.0, ($START - 2) / 30.0))")
  ffmpeg -v error -y -ss "$SS" -i "$WORK/$p/film.avi" -vf "scale=1920:1080:flags=neighbor" \
    -af "volume=-4dB,alimiter=limit=0.89:level=false" -c:v libx264 -pix_fmt yuv420p -crf 28 -c:a aac -b:a 160k -ar 48000 "$OUT/$p.mp4"
  echo "film $p: $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/$p.mp4") s, $(grep -c '^FILMCAP' "$WORK/$p/log.txt") captions, $(grep -c '^FILMSND' "$WORK/$p/log.txt") sounds"
done
