#!/bin/bash
# The Mist Wolf's whole fight on his frozen lake, filmed: his arrival, the fight, his end; bare, with sound (check_wolf_seen.gd). Needs the project imported.
#   tools/mist_wolf_seen_film.sh <out dir> <class> <seed> [more flags]
# In it: he_fights.mp4, sounds.json (every sound of it, from the film's first picture on), fight_music.m4a (its music alone, of the same run, as loud as it is in the film); beside it
# <out dir>_log.txt: every move second by second, and the counts.
OUT=$(realpath -m "$1"); CLS=$2; SEED=$3; shift 3; cd "$(dirname "$0")/.."; RUN=${RUN:-$(mktemp -d)}; [ -n "$KEEP" ] || rm -rf "$RUN/f"; mkdir -p "$RUN/f" "$OUT"
A="--only=wolfseen --what=film --cls=$CLS --seed=$SEED --end=6.6 --barefilm=1 --swipehold=1 --bossintros=1 --newfights=wolf --placesanew=9 --wolfice=1 --place=wolf_lake --shots=$RUN --phone=1266x585 --touch=1"
if [ -z "$KEEP" ]; then # (KEEP=1: only made up again from the run in RUN)
timeout 2400 xvfb-run -a godot --path godot --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie "$RUN/s.avi" -- $A --frames="$RUN/f" --sounds="$RUN/sounds.json" --musicto="$RUN/music.wav" "$@" > "$RUN/log.txt" 2>&1
fi
FROM=$(sed -n 's/^WOLFFILM FROM \([0-9]*\).*/\1/p' "$RUN/log.txt"); N=$(ls "$RUN/f" | wc -l); L=$(python3 -c "print($N/30)")
IN=(-framerate 30 -i "$RUN/f/f_%05d.jpg" -ss "$(python3 -c "print($FROM/30)")" -t $L -i "$RUN/s.avi" -map 0:v -map 1:a -vf "crop=1266:584:0:0" -c:v libx264 -preset slow -pix_fmt yuv420p)
# (-17 LUFS, its highest peak under -1 dB: the whole of it by one measure, and only its few highest peaks held)
I=$(ffmpeg -nostats -ss "$(python3 -c "print($FROM/30)")" -t $L -i "$RUN/s.avi" -vn -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | sed 's/.*I: *\([-0-9.]*\).*/\1/')
SND=(-af "volume=$(python3 -c "print(-17-($I))")dB,alimiter=limit=0.84:level=0:attack=2:release=60" -c:a aac -b:a 128k -movflags +faststart)
# (as good as 11.4 MB make it)
RATE=${RATE:-$(python3 -c "print(min(1100, int(11.4e6*8/$L/1000 - 132)))")k}
( cd "$RUN" && ffmpeg -v error -y "${IN[@]}" -b:v $RATE -pass 1 -an -f null /dev/null && ffmpeg -v error -y "${IN[@]}" -b:v $RATE -pass 2 "${SND[@]}" "$OUT/he_fights.mp4" )
cp "$RUN/sounds.json" "$OUT/sounds.json"
ffmpeg -v error -y -i "$RUN/music.wav" -t $L -af "volume=$(python3 -c "print($(sed -n 's/^WOLFFILM its music kept, the master.s at \([-0-9.]*\) dB/\1/p' "$RUN/log.txt")-17-($I))")dB" -c:a aac -b:a 128k "$OUT/fight_music.m4a"
ffprobe -v error -show_entries format=duration,size -of csv "$OUT/he_fights.mp4"; ffmpeg -nostats -i "$OUT/he_fights.mp4" -vn -af ebur128=peak=true -f null - 2>&1 | grep "I:\|Peak:" | tail -2
echo "was $I LUFS"; grep "WOLFPLAY\|WOLFFILM\|WOLFSECS\|WOLFMIST\|WOLFEND\|SCRIPT ERR" "$RUN/log.txt" | cut -c1-300 > "$OUT/../$(basename "$OUT")_log.txt"; tail -3 "$OUT/../$(basename "$OUT")_log.txt"
