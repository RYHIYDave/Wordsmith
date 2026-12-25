#!/bin/bash
# THE CULT'S KIN, their film: tools/kin_film.sh <the check's shots dir> <its frames' dir> <its log> <out.mp4>. The two standing by the hero today and
# new (kin_today.png, kin_new.png: check_cult_anew.gd --part=kin), then the check's own frames (--part=kinfilm) with Godot's sound (kin.avi).
set -e
S=$1; D=$2; LOG=$3; F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
N=$(ls "$D" | head -1 | tr -dc 0-9 | sed 's/^0*//')
at() { python3 -c "print(($(grep -a "KINFILM $1" "$LOG" | head -1 | awk '{print $3}')-$N)/30)"; }
A=$(at flame); B=$(at both)
T="drawtext=fontfile=$F:x=(w-tw)/2:y=16:fontsize=24:fontcolor=0xfff0d6:shadowcolor=0x120d18:shadowx=2:shadowy=2:text="
ffmpeg -v error -y -loop 1 -framerate 30 -t 2 -i "$S/kin_today.png" -loop 1 -framerate 30 -t 2.5 -i "$S/kin_new.png" -framerate 30 -start_number "$N" -i "$D/f%05d.jpg" \
  -ss "$(python3 -c "print($N/30)")" -i "$S/kin.avi" -f lavfi -t 4.5 -i anullsrc=r=44100:cl=stereo -filter_complex \
  "[0:v]crop=1266:584:0:0,setsar=1,format=yuv420p,${T}'TODAY'[a];[1:v]crop=1266:584:0:0,setsar=1,format=yuv420p,${T}'NEW'[b];[2:v]crop=1266:584:0:0,setsar=1,format=yuv420p,${T}'THE KEYBEARER OF THE KNIFE':enable='lt(t,$A)',${T}'THE KEYBEARER OF THE FLAME':enable='between(t,$A,$B)',${T}'BOTH, AND THEIR FLOCK':enable='gt(t,$B)'[c];[a][b][c]concat=n=3:v=1[v];[3:a]aresample=44100,aformat=channel_layouts=stereo[s];[4:a][s]concat=n=2:v=0:a=1[o]" \
  -map '[v]' -map '[o]' -shortest -c:v libx264 -crf 21 -preset medium -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$4"
