#!/usr/bin/env bash
# THE NEW SOUND BATCH'S FILMS (sfx.gd NEW_SOUNDS; godot/scripts/film_new_sounds.gd): each part played by the game under Godot's
# movie maker (its picture and its own sound mix, 30 frames a second), captioned at each moment it prints (FILMCAP <frame> <text>),
# the parts of a group joined, written as mp4 (1920x1080, H.264, AAC) into docs/mockups/new_sounds/.
#   tools/godot_new_sounds_films.sh <work dir (absolute)> [group ...]   groups: hero words choir monsters screens (all by default)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$1"; shift || true
OUT="$ROOT/docs/mockups/new_sounds"
mkdir -p "$WORK" "$OUT"
FONT=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
declare -A PLACE=([hero1]=floor1 [hero2]=floor10 [words]=floor1 [choir]=floor8 [golem]=floor6 [brute]=floor1 [chained]=floor3
  [stag]=floor9 [patient]=floor14 [screens]=floor1)
declare -A GROUP=([hero]="hero1 hero2" [words]="words" [choir]="choir" [monsters]="golem brute chained stag patient"
  [screens]="screens")
GROUPS_WANTED=("$@"); [ ${#GROUPS_WANTED[@]} -eq 0 ] && GROUPS_WANTED=(hero words choir monsters screens)

part() {
  local p="$1" cls="${2:-brawler}"
  mkdir -p "$WORK/$p"
  xvfb-run -a -s "-screen 0 1920x1080x24" timeout 600 godot --path "$ROOT/godot" --rendering-driver opengl3 \
    --resolution 1920x1080 --fixed-fps 30 --write-movie "$WORK/$p/film.avi" -- \
    --only=newsoundsfilm --part="$p" --newsounds=1 --place="${PLACE[$p]}" --cls="$cls" --shots="$WORK/$p" \
    > "$WORK/$p/log.txt" 2>&1 || true
  grep "^FILMCAP" "$WORK/$p/log.txt" > "$WORK/$p/caps.txt" || true
  grep "^FILMSND" "$WORK/$p/log.txt" > "$WORK/$p/sounds.txt" || true
  # (its captions, each from its frame to the next's, drawn low in the middle on a dark band)
  python3 - "$WORK/$p/caps.txt" "$WORK/$p/caps.filter" "$FONT" <<'EOF'
import sys
caps=[l.split(" ",2) for l in open(sys.argv[1]).read().splitlines()]
caps=[(int(f)/30.0, t) for _,f,t in caps]
out=[]
for i,(t,text) in enumerate(caps):
    if text=="END": continue
    end=caps[i+1][0] if i+1<len(caps) else t+3
    txt=text.replace("\\","\\\\").replace(":","\\:").replace("'","\u2019").replace(",","\\,")
    out.append(f"drawtext=fontfile={sys.argv[3]}:text='{txt}':fontsize=46:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=18:x=(w-text_w)/2:y=140:enable='between(t,{t:.2f},{end:.2f})'")
open(sys.argv[2],"w").write(",".join(out) if out else "null")
EOF
  ffmpeg -v error -y -i "$WORK/$p/film.avi" -vf "scale=1920:1080:flags=neighbor,$(cat "$WORK/$p/caps.filter")" \
    -af "volume=-4dB,alimiter=limit=0.89:level=false" -c:v libx264 -pix_fmt yuv420p -crf 20 -c:a aac -b:a 160k -ar 48000 "$WORK/$p/part.mp4"
  echo "part $p: $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$WORK/$p/part.mp4") s, $(wc -l < "$WORK/$p/caps.txt") captions"
}

for g in "${GROUPS_WANTED[@]}"; do
  list="$WORK/$g.txt"; : > "$list"
  for p in ${GROUP[$g]}; do
    cls=brawler; [ "$p" = words ] && cls=tinkerer
    part "$p" "$cls"
    echo "file '$WORK/$p/part.mp4'" >> "$list"
  done
  ffmpeg -v error -y -f concat -safe 0 -i "$list" -c:v libx264 -pix_fmt yuv420p -crf 20 -c:a aac -b:a 160k "$OUT/new_sounds_$g.mp4"
  echo "film $g: $OUT/new_sounds_$g.mp4 $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/new_sounds_$g.mp4") s"
done
