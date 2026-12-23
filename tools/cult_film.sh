#!/bin/bash
# THE CULT ANEW, its film: tools/cult_film.sh <the check's shots dir> <out.mp4>. First the pack of eight standing, today and new, at one times
# (pack_floor4_today.png, pack_floor4_new.png: check_cult_anew.gd --part=pack), then the check's own frames (cultfilm/) with Godot's sound (film.avi).
set -e
S=$1; F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
N=$(ls "$S/cultfilm" | head -1 | tr -dc 0-9 | sed 's/^0*//')
T="drawtext=fontfile=$F:x=(w-tw)/2:y=16:fontsize=26:fontcolor=0xfff0d6:text="
ffmpeg -v error -y -loop 1 -framerate 30 -t 2.5 -i "$S/pack_floor4_today.png" -loop 1 -framerate 30 -t 3 -i "$S/pack_floor4_new.png" -framerate 30 -start_number "$N" -i "$S/cultfilm/f%05d.jpg" \
  -ss "$(python3 -c "print($N/30)")" -i "$S/film.avi" -f lavfi -t 5.5 -i anullsrc=r=44100:cl=stereo -filter_complex \
  "[0:v]crop=1266:584:0:0,setsar=1,format=yuv420p,${T}'TODAY'[a];[1:v]crop=1266:584:0:0,setsar=1,format=yuv420p,${T}'NEW'[b];[2:v]crop=1266:584:0:0,setsar=1,format=yuv420p[c];[a][b][c]concat=n=3:v=1[v];[3:a]aresample=44100,aformat=channel_layouts=stereo[s];[4:a][s]concat=n=2:v=0:a=1[o]" \
  -map '[v]' -map '[o]' -shortest -c:v libx264 -crf 21 -preset medium -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$2"
