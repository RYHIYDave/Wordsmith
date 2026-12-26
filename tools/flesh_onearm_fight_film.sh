#!/bin/bash
# The Fleshmancer with one great arm, a WHOLE FIGHT of his in the running game, from his arrival to his end: the phone's picture, with its sound, nothing written over it:
#   tools/flesh_onearm_fight_film.sh <out dir> <name> <class> <film|filmfar> <seed> [more flags]      film: up close; filmfar: a shooter six to eight tiles off
# Leaves <out>/<name>.mp4 (under 12 MB, about -17 LUFS), <name>_music.m4a (the music of the same run alone, same start, same length, same level), .log and sounds_<name>.json (every sound of it: which,
# when, how loud: tools/flesh_onearm_sounds.py). KEEP=1 leaves the raw film too.
OUT=$(realpath -m "$1"); N=$2; C=$3; H=$4; SEED=$5; shift 5; mkdir -p "$OUT"; cd "$(dirname "$0")/.."
# (the movie writer takes the project's own size: the phone's, for this run only)
SIZE=$(printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584')
if [ -e godot/override.cfg ] && [ "$(cat godot/override.cfg)" != "$SIZE" ]; then echo "another godot/override.cfg is there already"; exit 1; fi
trap 'rm -f godot/override.cfg "$OUT/$N.wav" "$OUT/sounds_${N}_MusicOut.wav" "$OUT/sounds_${N}_AirOut.wav" "$OUT/$N"-2pass*; [ -n "$KEEP" ] || rm -f "$OUT/$N.avi"' EXIT; echo "$SIZE" > godot/override.cfg
timeout 5400 xvfb-run -a godot --path godot --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$OUT/$N.avi" -- \
  --only=onearm --what=fight --cls="$C" --hands="$H" --seed="$SEED" --secs=170 --asfilm=1 --clean=1 --tell=1 --fleshanew=1 --fleshfight=1 --onearm=1 --fleshintro=0 --prisonanew=1 --bossintros=0 --swipehold=1 \
  --shots="$OUT" --soundlog="$OUT/sounds_$N.json" --phone=1266x585 --touch=1 "$@" > "$OUT/$N.log" 2>&1
grep -E "^ONEARM (FIGHT|MOVES)|SCRIPT ERROR|SHADER ERROR" "$OUT/$N.log" | cut -c1-400 | sort | uniq -c
A=$(sed -n 's/.*FLESHFIGHT FROM \([0-9]*\).*/\1/p' "$OUT/$N.log" | head -1); B=$(sed -n 's/.*FLESHFIGHT OVER \([0-9]*\).*/\1/p' "$OUT/$N.log" | tail -1); [ -n "$A" ] && [ -n "$B" ] || exit 1
CUT="trim=start_frame=$A:end_frame=$B,setpts=PTS-STARTPTS"; F=$(python3 -c "print($A/30)"); T=$(python3 -c "print($B/30)"); L=$(python3 -c "print(($B-$A)/30)")
# (loudness: measured, then one gain, its peaks held under -1.5 dB)
ffmpeg -y -loglevel error -i "$OUT/$N.avi" -vn -af "atrim=$F:$T,asetpts=PTS-STARTPTS" "$OUT/$N.wav"
I=$(ffmpeg -hide_banner -i "$OUT/$N.wav" -af ebur128 -f null - 2>&1 | sed -n 's/^ *I: *\(-[0-9.]*\) LUFS.*/\1/p' | tail -1); G=${GAIN:-$(python3 -c "print(round(-17 - ($I), 2))")}; echo "loudness $I LUFS, gain $G dB"
# (under 12 MB: what is left for the picture)
R=$(python3 -c "print(min(6000, int(11.3 * 8000 / $L - 136)))"); echo "$L s from frame $A to $B, picture at $R kbit/s"
for P in 1 2; do ffmpeg -y -loglevel error -i "$OUT/$N.avi" -i "$OUT/$N.wav" -map 0:v -map 1:a -vf "$CUT" -c:v libx264 -preset slow -b:v ${R}k -pass $P -passlogfile "$OUT/$N-2pass" -pix_fmt yuv420p -af "volume=${G}dB,alimiter=limit=0.82:level=false" -c:a aac -b:a 128k -movflags +faststart -shortest $([ $P = 1 ] && echo "-f null /dev/null" || echo "$OUT/$N.mp4"); done
M=$(sed -n 's/.*ONEARM MUSIC FROM \([0-9]*\).*/\1/p' "$OUT/$N.log" | head -1)
[ -n "$M" ] && ffmpeg -y -loglevel error -i "$OUT/sounds_${N}_MusicOut.wav" -af "atrim=$(python3 -c "print(($A-$M)/30)"):$(python3 -c "print(($B-$M)/30)"),asetpts=PTS-STARTPTS,volume=${G}dB" -c:a aac -b:a 128k -movflags +faststart "$OUT/${N}_music.m4a" && ffprobe -v error -show_entries stream=duration -of csv=p=0 "$OUT/${N}_music.m4a"
ls -la "$OUT/$N.mp4"; ffprobe -v error -show_entries stream=codec_type,width,height,nb_frames,duration -of csv=p=0 "$OUT/$N.mp4"; ffmpeg -hide_banner -i "$OUT/$N.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ *(I|Peak):" | tail -2
