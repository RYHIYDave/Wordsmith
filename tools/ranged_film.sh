#!/bin/bash
# A FILM OF THE FIGHTS FROM FAR: tools/ranged_film.sh <dir of tools/ranged_runs.sh with FILM=1> <out.mp4> <boss_hero:first:last> ...   (pictures by their numbers in <dir>/f_<boss_hero>/)
# Cut hard from one to the next, the sound of each its own, -17 LUFS, peak under -1 dB. KB: the film's size at most, kilobytes (11500).
D=$1; O=$2; shift 2; T=$(mktemp -d); : > "$T/list"; n=0; long=0
for q in "$@"; do
  IFS=: read -r k a b <<< "$q"; n=$((n + 1)); m=$((b - a + 1)); long=$((long + m))
  s=$(python3 -c "print($a/30)"); l=$(python3 -c "print($m/30)")
  ffmpeg -v error -y -framerate 30 -start_number "$a" -i "$D/f_$k/f_%05d.jpg" -ss "$s" -i "$D/$k.avi" -map 0:v -map 1:a -frames:v "$m" -t "$l" -vf "crop=1264:584:0:0" -c:v libx264 -preset ultrafast -qp 6 -pix_fmt yuv444p \
    -af "afade=t=in:d=0.04,afade=t=out:st=$(python3 -c "print($l-0.05)"):d=0.05,apad,atrim=0:$l" -c:a pcm_s16le "$T/$n.mkv" || exit 1
  echo "file '$T/$n.mkv'" >> "$T/list"
done
ffmpeg -v error -y -f concat -safe 0 -i "$T/list" -c copy "$T/all.mkv" || exit 1
J=$(ffmpeg -hide_banner -i "$T/all.mkv" -af loudnorm=I=-17:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import json,sys; print(json.load(sys.stdin)['$1'])"; }
AF="loudnorm=I=-17:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000"
KBPS=$(python3 -c "print(int(min(6000, ${KB:-11500}*8/($long/30)-150)))")
for p in 1 2; do
  ffmpeg -v error -y -i "$T/all.mkv" -c:v libx264 -preset slow -b:v "${KBPS}k" -pass $p -passlogfile "$T/p" -pix_fmt yuv420p $([ $p = 1 ] && echo "-an -f null /dev/null" || echo "-af $AF -c:a aac -b:a 128k -movflags +faststart $O") || exit 1
done
rm -rf "$T"
ls -l "$O"; ffmpeg -hide_banner -i "$O" -af ebur128=peak=true:framelog=quiet -f null - 2>&1 | grep -E "I:|Peak:|Duration"
