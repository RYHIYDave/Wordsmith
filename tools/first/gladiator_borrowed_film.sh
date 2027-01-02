#!/bin/bash
# The bare film of his borrowed arms (tools/first/gladiator_borrowed_film.ts): 15 s, trident, chain, net, 5 s each. Above: the four blows at the game's pace, from the front right and from behind left; below: the same four at a third of it.
#   tools/first/gladiator_borrowed_film.sh <out.mp4> [folder for its pictures]
set -e
D=${2:-$(mktemp -d)}; T=tools/first/gladiator_borrowed_film.ts; J=()
for w in trident chain net; do for s in front backL; do for z in 0 1; do J+=("$w $s $z"); done; done; done
printf '%s\n' "${J[@]}" | xargs -P 4 -L 1 bash -c 'npx tsx '"$T"' "'"$D"'/$0_$1_$2" $0 $1 $2'
: > "$D/list"
for w in trident chain net; do
  ffmpeg -nostdin -v error -y $(for p in front_0 backL_0 front_1 backL_1; do echo "-framerate 30 -i $D/${w}_$p/%04d.png"; done) -filter_complex "[0]scale=924:654:flags=neighbor[a];[1]scale=924:654:flags=neighbor[b];[2]scale=924:654:flags=neighbor[c];[3]scale=924:654:flags=neighbor[d];[a][b]hstack[u];[c][d]hstack[l];[u][l]vstack,drawbox=x=923:y=0:w=2:h=1308:color=0x3a3744:t=fill,drawbox=x=0:y=653:w=1848:h=2:color=0x3a3744:t=fill,format=yuv420p" -c:v libx264 -preset medium -crf 20 "$D/$w.mp4"; echo "file '$D/$w.mp4'" >> "$D/list"
done
ffmpeg -nostdin -v error -y -f concat -safe 0 -i "$D/list" -c copy -movflags +faststart "$1"
ffprobe -v error -show_entries stream=width,height:format=duration,size -of default=nw=1 "$1"
