#!/bin/bash
# A FEW SECONDS OF EVERY NEW FIGHT, for one film: tools/new_fights_film.sh <dir> shoot [names]   each fight played by its own check, on film: <dir>/<name>.avi
#   tools/new_fights_film.sh <dir> cut "stag:31 king:12 ..." [seconds each: 6]                    from those seconds on, one after another: <dir>/new_fights.mp4
OUT=$(realpath -m "$1"); cd "$(dirname "$0")/.."; mkdir -p "$OUT"; DO=$2; shift 2
one() {
  k=$1; S=${SECS:-40}; C="--what=fight --secs=$S"
  case $k in
    warden) A="--only=wardenfight"; export WS_WF=film WS_WF_SECS=$S;; headsman) A="--only=headsmanfight --what=film --film=1 --secs=$S";; chained) A="--only=chainedfight --what=play --hand=knows --secs=$S --bossintros=0";; crier) A="--only=crierfight --what=play --hand=good --secs=$S";;
    physician) A="--only=physicianfight $C";; cantor) A="--only=cantorfights --what=film --secs=$S";; turnkey) A="--only=turnkeyanew $C --life=4";; stoker) A="--only=stokeranew $C --hands=film --tough=1.2";;
    amalgam) A="--only=amalgamdeadly --boss=amalgam"; export WS_PROFILE_CLS=warrior WS_AM_FIGHTS=1 WS_AM_HANDS=middling;;
    queen) A="--only=queenanew $C";; stag) A="--only=staganew $C --hand=good";; pair) A="--only=pairpainted $C";; censor) A="--only=censoranew $C --life=0.9";;
    prince) A="--only=princefight --what=fight --heroes=warrior --hands=middling --film=1";; king) A="--only=gkinganew $C --life=0.7";; moth) A="--only=mothanew $C";;
  esac
  XDG_DATA_HOME="$OUT/data_$k" timeout 1500 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$OUT/$k.avi" -- $A --newfights=1 $MORE --shots="$OUT" --phone=1266x585 --touch=1 > "$OUT/$k.log" 2>&1
  echo "$k: exit $?, script errors $(grep -c 'SCRIPT ERROR' "$OUT/$k.log"), $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/$k.avi") s"
}
export -f one; export OUT MORE SECS
if [ "$DO" = shoot ]; then printf '%s\n' ${*:-warden headsman turnkey chained stoker amalgam queen cantor stag crier pair physician censor prince king moth} | xargs -P "${JOBS:-4}" -I{} bash -c 'one {}'; exit; fi
N=0; rm -f "$OUT"/cut_*.mp4 "$OUT/list"
for q in $1; do N=$((N+1)); f=$(printf "$OUT/cut_%02d.mp4" $N); echo "file '$f'" >> "$OUT/list"
  ffmpeg -v error -y -ss "${q#*:}" -i "$OUT/${q%%:*}.avi" -t "${2:-6}" -vf "scale=1266:584,setsar=1,drawtext=text='${q%%:*}':x=(w-tw)/2:y=8:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=5" -r 30 -c:v libx264 -crf "${CRF:-24}" -pix_fmt yuv420p -c:a aac -ar 44100 -ac 2 -b:a 96k "$f"; done
ffmpeg -v error -y -f concat -safe 0 -i "$OUT/list" -c copy "$OUT/new_fights.mp4"; ls -la "$OUT/new_fights.mp4"
