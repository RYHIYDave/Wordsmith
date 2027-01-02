#!/bin/bash
# The bare film of his taps (tools/first/gladiator_slash_film.ts): under 12 s, 1266 by 585, three times as large as drawn.   tools/first/gladiator_slash_film.sh <out.mp4> <a folder with src and tools as they were before>
#   1  sword and shield from the front right at the game's pace, without words: left as he was, right as he is      2  left from behind, at the game's pace; right the slash and the shield blow at a third of it      3  two swords, from the front right and from behind
set -e
HERE=$(cd "$(dirname "$0")/../.." && pwd); D=$(mktemp -d); T=tools/first/gladiator_slash_film.ts
panel() { (cd "$1" && npx tsx $T "$D/$2" $3 $4 $5 $6 $7 0 1); }
cp "$HERE/$T" "$2/$T"
(panel "$2" a0 chain front 0 118 1 & panel "$HERE" a1 chain front 0 118 1 & panel "$HERE" b0 chain backL -12 137 1 & wait)
(panel "$HERE" b1 chain front 22 71 3 & panel "$HERE" c0 two_chain front 0 84 1 & panel "$HERE" c1 two_chain backL 0 84 1 & wait)
F=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf
part() { ffmpeg -nostdin -v error -y -framerate 30 -i "$D/$1/%04d.png" -framerate 30 -i "$D/$2/%04d.png" -filter_complex "[0]scale=633:585:flags=neighbor,drawtext=fontfile=$F:text='$3':fontsize=17:fontcolor=white:x=14:y=12[l];[1]scale=633:585:flags=neighbor,drawtext=fontfile=$F:text='$4':fontsize=17:fontcolor=white:x=14:y=12,drawbox=x=0:y=0:w=2:h=585:color=0x3a3744:t=fill[r];[l][r]hstack,crop=1266:584:0:0,format=yuv420p" -c:v libx264 -preset slow -crf 17 "$D/$1.mp4"; echo "file '$D/$1.mp4'" >> "$D/list"; }
part a0 a1 "" ""
part b0 b1 "new, from behind" "new, a third of the pace"
part c0 c1 "new, two swords" "new, two swords, from behind"
ffmpeg -nostdin -v error -y -f concat -safe 0 -i "$D/list" -c copy -movflags +faststart "$1"
ffprobe -v error -show_entries stream=width,height,r_frame_rate:format=duration,size -of default=nw=1 "$1"; echo "its pictures: $D"
