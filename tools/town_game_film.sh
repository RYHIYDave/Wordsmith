#!/bin/bash
# THE OASIS TOWN'S MONSTERS IN THE GAME, ON FILM: stretches of play recorded one by one (godot/scripts/check_townfolk.gd --folk=film), cut to where
# each begins and ends, joined:   tools/town_game_film.sh <out.mp4> <a.avi> <b.avi> …     (each with its log beside it, .log; the log says the frames)
set -e
OUT=$1; shift; T=$(mktemp -d); N=0
for F in "$@"; do
  L="${F%.avi}.log"; A=$(grep -a "BEGINS AT" "$L" | grep -o '[0-9]*$'); B=$(grep -a "FILM ENDS" "$L" | grep -o '[0-9]*$')
  ffmpeg -v error -y -i "$F" -vf "trim=start_frame=$((A+4)):end_frame=$B,setpts=PTS-STARTPTS" -af "atrim=start=$(echo "scale=4;($A+4)/30" | bc):end=$(echo "scale=4;$B/30" | bc),asetpts=PTS-STARTPTS,afade=t=in:d=0.05" -c:v libx264 -preset fast -crf 28 -pix_fmt yuv420p -c:a aac -b:a 160k "$T/$N.mp4" &
  echo "file '$T/$N.mp4'" >> "$T/list"; N=$((N+1))
done
wait
ffmpeg -v error -y -f concat -safe 0 -i "$T/list" -c copy -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size:stream=width,height,codec_name -of default=nw=1 "$OUT"
