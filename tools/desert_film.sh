#!/usr/bin/env bash
# THE OPEN DUNES' SIX, IN MOTION: every part made (three at a time), named, and joined: tools/desert_film.sh <out.mp4> [work folder] [parts to make again]
set -euo pipefail
out=$1; w=${2:-$(mktemp -d)}; again=${3:-"jackal devil grub raider archer giant horde_a horde_b"}
mkdir -p "$w"
make() { case $1 in horde_a) node --import tsx tools/desert_film.ts horde "$w/$1.mkv" 0,163;; horde_b) node --import tsx tools/desert_film.ts horde "$w/$1.mkv" 163,326;; *) node --import tsx tools/desert_film.ts "$1" "$w/$1.mkv";; esac; }
export -f make; export w
echo $again | tr ' ' '\n' | xargs -P 3 -I{} bash -c 'make {}'
F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
n=0; in=(); f=""
for p in "jackal:JACKALS" "devil:DUST DEVILS" "grub:BEETLE GRUBS" "raider:RAIDERS" "archer:RAIDER ARCHERS" "giant:SAND GIANTS" "horde_a:THE HORDE" "horde_b:THE HORDE"; do
  in+=(-i "$w/${p%%:*}.mkv"); f+="[$n:v]drawtext=fontfile=$F:text='${p#*:}':x=24:y=20:fontsize=20:fontcolor=0x22122c[v$n];"; n=$((n+1))
done
ffmpeg -v error -y "${in[@]}" -filter_complex "$f$(for i in $(seq 0 $((n-1))); do printf '[v%d]' $i; done)concat=n=$n:v=1[o]" -map '[o]' -c:v libx264 -crf 14 -preset medium -pix_fmt yuv420p -movflags +faststart "$out"
ffprobe -v error -show_entries stream=width,height,nb_frames,duration -of csv=p=0 "$out"
