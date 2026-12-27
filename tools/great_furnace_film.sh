#!/bin/bash
# The Great Furnace's two films (godot/scripts/check_great_furnace.gd): the walk through the level, and his fight; true life, bare, sounds in.
#   tools/great_furnace_film.sh walk <laying> "<x,y>x,y;...>" <secs a leg> <out.mp4>      tools/great_furnace_film.sh fight <laying> "<more flags>" <from s> <to s> <out.mp4>
set -e
cd "$(dirname "$0")/.."
RUN=${RUN:-$(mktemp -d)}
# (the movie writer takes the project's own size, 960 x 540: for this run the phone's)
trap 'rm -f godot/override.cfg' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > godot/override.cfg
export WS_LEVEL=3 WS_CARD=furnace WS_LAYING=$2
C="--only=greatfurnace --greatfurnace=1 --bossclean=1 --barefilm=1 --shots=$RUN --phone=1266x585 --touch=1 --film=1"
G="timeout 1700 xvfb-run -a godot --path godot --rendering-driver opengl3 --resolution 1266x585 --fixed-fps 30 --write-movie $RUN/f.avi --"
if [ "$1" = walk ]; then
  $G $C --what=walk "--legs=$3" --secs=$4 > "$RUN/log" 2>&1 || true
  python3 - "$RUN" "$5" <<'P'
import re,subprocess,sys
run,out=sys.argv[1:3]; L=[tuple(map(int,m)) for m in re.findall(r"^FILM (\d+) (\d+)",open(run+"/log").read(),re.M)]
v="".join(f"[0:v]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS,crop=1266:584:0:0[v{i}];[0:a]atrim=start={a/30}:end={b/30},asetpts=PTS-STARTPTS,afade=t=in:d=0.08,afade=t=out:st={(b-a)/30-0.12}:d=0.12[a{i}];" for i,(a,b) in enumerate(L))
v+="".join(f"[v{i}][a{i}]" for i in range(len(L)))+f"concat=n={len(L)}:v=1:a=1[v][q];[q]loudnorm=I=-17:TP=-2:LRA=11,aresample=48000[a]"
subprocess.run(["ffmpeg","-v","error","-y","-i",run+"/f.avi","-filter_complex",v,"-map","[v]","-map","[a]","-c:v","libx264","-preset","slow","-crf","22","-maxrate","4200k","-bufsize","8M","-pix_fmt","yuv420p","-c:a","aac","-b:a","128k","-movflags","+faststart",out],check=True)
P
else
  $G $C --what=fight $3 > "$RUN/log" 2>&1 || true
  ffmpeg -v error -y -ss "$4" -to "$5" -i "$RUN/f.avi" -vf crop=1266:584:0:0 -af "loudnorm=I=-17:TP=-2:LRA=11,aresample=48000" -c:v libx264 -preset slow -crf 24 -maxrate 1480k -bufsize 4M -pix_fmt yuv420p -c:a aac -b:a 112k -movflags +faststart "$6"
fi
grep -E "STOKERFIGHT|FILM|SCRIPT ERROR" "$RUN/log" | cut -c1-240
ls -la "$RUN/f.avi" "${@: -1}"
