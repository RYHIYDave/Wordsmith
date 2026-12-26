#!/bin/bash
# THE FILM OF THE SIX, CUT from one run of tools/animals_film.sh, picture and sound together:  tools/animals_cut.sh <film.avi> <out.mp4> <gain dB> <from-to>...  (the pictures' numbers)   CRF=25 makes it smaller
set -e; in=$1; out=$2; g=$3; shift 3; f=""; l=""; i=0
for r in "$@"; do a=${r%-*}; b=${r#*-}; s=$(python3 -c "print($a/30)"); e=$(python3 -c "print($b/30)"); d=$(python3 -c "print(($b-$a)/30-0.04)")
f="$f[0:v]trim=start_frame=$a:end_frame=$b,setpts=PTS-STARTPTS[v$i];[0:a]atrim=$s:$e,asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st=$d:d=0.04[a$i];"; l="$l[v$i][a$i]"; i=$((i+1)); done
ffmpeg -v error -y -i "$in" -filter_complex "$f${l}concat=n=$i:v=1:a=1[v][a];[a]volume=${g}dB,alimiter=limit=0.82:level=false:attack=2:release=60,aresample=48000[o]" -map "[v]" -map "[o]" -c:v libx264 -preset slow -crf ${CRF:-19} -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -movflags +faststart "$out"
