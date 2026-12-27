#!/bin/bash
# THE FIRST LOOK AT A HERO, for every pair: first as he is today, then as he is drawn new, by the same hand in the same crowd, with sound (godot/scripts/first/film_first.gd).
#   tools/first/film.sh <hero> <out.mp4> <x,y the place on the level> [more flags of film_first.gd, --far=1 --large=golem --taps=3]       LAYING=floor4v4 FLOOR=floor4
# Both are filmed at once. 1266 x 584, thirty pictures a second.
#   ONLY=1: only as he is drawn new.   CLOSE=2: cut twice as close, every dot four; he stands in the middle, room over him for what he lifts over his head.
HERO=$1; OUT=$(realpath -m "$2"); SPOT=$3; shift 3; ROOT=$(realpath "$(dirname "$0")/../.."); RUN=$(mktemp -d); G="$ROOT/godot"
[ -e "$G/override.cfg" ] && { echo "override.cfg is there already"; exit 1; }
trap 'rm -f "$G/override.cfg"; rm -rf "$RUN"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > "$G/override.cfg"
ONS="0 1"; [ -n "$ONLY" ] && ONS=1
CUT="crop=1266:584:0:0"; [ -n "$CLOSE" ] && CUT="crop=$((1266 / CLOSE)):$((584 / CLOSE)):$((633 - 633 / CLOSE)):$((317 - 402 / CLOSE)),scale=1266:584:flags=neighbor"
for on in $ONS; do
  MOVIE="$RUN/$on.avi" "$ROOT/tools/first/game.sh" "$RUN/$on" "${MOST:-280}" --only=firstfilm --of="$HERO" --heroesfirst=$on --hordes=0 --floor="${FLOOR:-floor4}" --spot="$SPOT" "$@" > "$RUN/$on.said" 2>&1 &
done
wait
rm -f "$RUN/list"
for on in $ONS; do
  grep -v cpu-note "$RUN/$on.said"
  ALL=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$RUN/$on.avi")
  FROM=$(grep -oE "^FILM [0-9.]+ $HERO" "$RUN/$on.said" | awk '{print $2}'); LAST=$(grep -oE "^FILM [0-9.]+ end" "$RUN/$on.said" | awk '{print $2}')
  [ -z "$LAST" ] && { echo "not filmed to its end"; exit 1; }
  # (the film ends 0.2 s after what is told as its end)
  ffmpeg -nostdin -v error -y -ss "$(awk "BEGIN{print $ALL - 0.2 - ($LAST - $FROM) + 0.034}")" -t "$(awk "BEGIN{print $LAST - $FROM - 0.07}")" -i "$RUN/$on.avi" -vf "$CUT" -r 30 -c:v libx264 -preset slow -crf "${CRF:-17}" -pix_fmt yuv420p -c:a aac -b:a 160k "$RUN/$on.mp4"
  echo "file '$RUN/$on.mp4'" >> "$RUN/list"
done
mkdir -p "$(dirname "$OUT")"
# (which sounds are heard in it, when: beside the film)
python3 -I -c 'import json,sys
w=lambda p:[{k:e.get(k) for k in ("at","name","file","db")} for e in json.load(open(p))["log"]]
json.dump({k:w(p) for k,p in zip(("today","new"),sys.argv[2:4]) if p},open(sys.argv[1],"w"),indent=0)' "${SOUNDS:-$(dirname "$OUT")/sounds.json}" "$([ -z "$ONLY" ] && echo "$RUN/0/sounds.json")" "$RUN/1/sounds.json" || echo "no sounds.json"
ffmpeg -v error -y -f concat -safe 0 -i "$RUN/list" -c copy -movflags +faststart "$OUT"
ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate,nb_frames:format=duration,size -of default=nw=1 "$OUT"
