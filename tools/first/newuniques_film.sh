#!/bin/bash
# THE NEW UNIQUE WEAPONS OF ONE HERO, ONE FILM (godot/scripts/first/film_newuniques.gd):  tools/first/newuniques_film.sh <assassin|spellslinger|cleric> <out.mp4> [more flags]
#   Each weapon's name stands under the picture (1266 x 584, and a strip of 56 below it), thirty pictures a second, with the game's own sound.  STILLS="2.1 7.3": these seconds as PNG beside it.
WHO=$1; OUT=$(realpath -m "$2"); shift 2; ROOT=$(realpath "$(dirname "$0")/../.."); RUN=$(mktemp -d); G="$ROOT/godot"
[ -e "$G/override.cfg" ] && { echo "override.cfg is there already"; exit 1; }
trap 'rm -f "$G/override.cfg"; rm -rf "$RUN"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > "$G/override.cfg"
export LAYING="${LAYING:-floor6v3}"
MOVIE="$RUN/m.avi" "$ROOT/tools/first/game.sh" "$RUN/o" "${MOST:-560}" --only=newuniques --part=film --newuniques=1 --of=$WHO --paintedmoves=1 --hordes=0 --plan=three --floor="${FLOOR:-floor6}" --spot=${SPOT:-59,107} --kinds=skeleton --large=qgolem "$@"
mkdir -p "$(dirname "$OUT")"; cp "$RUN/o/log" "$OUT.log"
ALL=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$RUN/m.avi"); LAST=$(grep -oE "^FILM [0-9.]+ end$" "$OUT.log" | awk '{print $2}'); FROM=$(grep -oE "^FILM [0-9.]+ $WHO$" "$OUT.log" | awk '{print $2}')
[ -z "$LAST" ] && { echo "not filmed to its end"; tail -5 "$OUT.log"; exit 1; }
AT=$(awk "BEGIN{print $ALL - 0.2 - ($LAST - $FROM) + 0.034}"); LONG=$(awk "BEGIN{print $LAST - $FROM - 0.07}")
# (the names, each from where its weapon begins)
VF=$(python3 - "$OUT.log" "$FROM" "$G" <<'P'
import re, sys
log, f0, g = open(sys.argv[1]).read(), float(sys.argv[2]), sys.argv[3]
src = open(g + '/scripts/heroes/new_uniques.gd').read()
name = dict(re.findall(r'^\t"(\w+)": \["([^"]+)"', src, re.M))
at = [(float(a) - f0, k) for a, k in re.findall(r'^FILM ([0-9.]+) ID (\w+)', log, re.M)] + [(1e4, '')]
import glob
font = (glob.glob(g + '/assets/fonts/*.ttf') + glob.glob(g + '/assets/**/*.ttf', recursive=True) + glob.glob('/usr/share/fonts/**/*.ttf', recursive=True))[0]
out = ['crop=1266:584:0:0', 'pad=1266:640:0:0:color=0x15121f']
for (a, k), (b, _) in zip(at, at[1:]):
    out.append(f"drawtext=fontfile={font}:text='{name[k]}':fontsize=32:fontcolor=0xf2e6cc:x=(w-tw)/2:y=584+(56-th)/2:enable='between(t,{a:.2f},{b:.2f})'")
print(','.join(out))
P
)
ffmpeg -nostdin -v error -y -ss "$AT" -t "$LONG" -i "$RUN/m.avi" -vf "$VF" -r 30 -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$OUT"
for s in $STILLS; do ffmpeg -nostdin -v error -y -ss "$s" -i "$OUT" -frames:v 1 "${OUT%.mp4}_$s.png"; done
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"
