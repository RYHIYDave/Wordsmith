#!/bin/bash
# THE MAP'S FILM FOR THE OWNER: tools/plain_map_film.sh <run dir> <out.mp4>   (check_plain_map.gd --part=film says in its log with which picture each piece begins and ends)
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; RUN="$1"; OUT="$2"
mkdir -p "$RUN"; cd "$ROOT/godot"
trap 'rm -f "$ROOT/godot/override.cfg"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n[editor]\nmovie_writer/mjpeg_quality=0.96\n' > override.cfg
WS_CARD=tusk WS_LEVEL=9 timeout 1500 xvfb-run -a godot --path . --rendering-driver opengl3 --fixed-fps 60 --write-movie "$RUN/f.avi" -- --only=plainmap --part=film --shots="$RUN" --phone=1266x585 --touch=1 > "$RUN/log" 2>&1
n() { grep -a -o "FILM $1 with picture [0-9]*" "$RUN/log" | grep -o "[0-9]*$"; }
s() { python3 -c "print($1/60)"; }
A=$(s "$(n begins)"); B=$(s "$(n cut)"); C=$(s "$(n 'goes on')"); D=$(s "$(n ends)")
F="[0:v]trim=$A:$B,setpts=PTS-STARTPTS[a];[0:v]trim=$C:$D,setpts=PTS-STARTPTS[b];[0:a]atrim=$A:$B,asetpts=PTS-STARTPTS[c];[0:a]atrim=$C:$D,asetpts=PTS-STARTPTS[d];[a][c][b][d]concat=n=2:v=1:a=1[v][w];[v]crop=1266:584:0:0,fps=30[x]"
ffmpeg -v error -y -i "$RUN/f.avi" -filter_complex "$F" -map "[x]" -map "[w]" -c:v libx264 -crf 12 -preset fast -pix_fmt yuv420p -c:a pcm_s16le "$RUN/all.mkv"
I=$(ffmpeg -hide_banner -i "$RUN/all.mkv" -af ebur128 -vn -f null - 2>&1 | grep "I:" | tail -1 | grep -o "\-[0-9.]*")
G=$(python3 -c "print(-17-($I))")
ffmpeg -v error -y -i "$RUN/all.mkv" -af "volume=${G}dB,alimiter=limit=0.80:level=false" -c:v libx264 -crf "${CRF:-24}" -preset slow -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$OUT"
ffmpeg -hide_banner -i "$OUT" -af ebur128=peak=true -vn -f null - 2>&1 | grep "I:\|Peak:" | tail -2
ls -la "$OUT"
