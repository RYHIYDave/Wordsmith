#!/bin/bash
# THE FILM OF ALL HIS MOVES, with sound (godot/scripts/first/whole.gd --plan=film):   tools/first/whole.sh <out.mp4> <floor> <x,y the place> <group of parts> [<group> ...]
# Each group (sword,whirlwind) is a run of its own, all at once; the parts are cut out of what was filmed and laid one behind the other, in the order they are named. 1266 x 584, thirty pictures a second.
#   KEEP=<folder>: what was filmed stays there (for stills: each group's <group>.avi and its log).    CRF=18
OUT=$(realpath -m "$1"); FLOOR=$2; SPOT=$3; shift 3; ROOT=$(realpath "$(dirname "$0")/../.."); G="$ROOT/godot"; RUN=${KEEP:-$(mktemp -d)}; mkdir -p "$RUN" "$(dirname "$OUT")"
[ -e "$G/override.cfg" ] && { echo "override.cfg is there already"; exit 1; }
trap 'rm -f "$G/override.cfg"; [ -z "$KEEP" ] && rm -rf "$RUN"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > "$G/override.cfg"
for g in "$@"; do
  LAYING=${LAYING:-${FLOOR}v4} MOVIE="$RUN/$g.avi" "$ROOT/tools/first/game.sh" "$RUN/$g" "${MOST:-560}" --only=firstwhole --heroesfirst=1 --hordes=0 --plan=film --floor="$FLOOR" --spot="$SPOT" --part="$g" > "$RUN/$g.said" 2>&1 &
done
wait
rm -f "$RUN/list"
for g in "$@"; do
  grep -v cpu-note "$RUN/$g.said" | grep -v "^FILM done" | head -6
  for p in ${g//,/ }; do
    read -r A B < <(awk -v p="$p" '$1=="PART" && $2==p {a=$3; on=1; next} $1=="PART" && $2=="end" && on {print a, $3; exit}' "$RUN/$g/log")
    [ -z "$B" ] && { echo "$p: not filmed to its end"; exit 1; }
    ffmpeg -nostdin -v error -y -i "$RUN/$g.avi" -filter_complex "[0:v]trim=start_frame=$((A + 1)):end_frame=$B,setpts=PTS-STARTPTS,crop=1266:584:0:0[v];[0:a]atrim=start=$(awk "BEGIN{print ($A + 1) / 30}"):end=$(awk "BEGIN{print $B / 30}"),asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st=$(awk "BEGIN{print ($B - $A - 1) / 30 - 0.06}"):d=0.06[a]" -map "[v]" -map "[a]" -r 30 -c:v libx264 -preset medium -crf 12 -pix_fmt yuv420p -c:a pcm_s16le "$RUN/$p.mkv"
    echo "file '$RUN/$p.mkv'" >> "$RUN/list"; echo "PART $p $(awk "BEGIN{print ($B - $A - 1) / 30}") s"
  done
done
ffmpeg -nostdin -v error -y -f concat -safe 0 -i "$RUN/list" -c:v libx264 -preset slow -crf "${CRF:-18}" -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$OUT"
ls -la "$OUT" | awk '{print $5, $9}'; ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
