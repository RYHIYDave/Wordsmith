#!/bin/bash
# FLOOR 12 ANEW, THE GIANT IN HIS HALL (check_undercity_king.gd): tools/undercity_king_film.sh <out.mp4> [seed]; KEEP=<folder> keeps the raw run   (`WS_RK_TRY=1`: the fight's log only, no film)
OUT=$(realpath -m "$1"); ROOT=$(cd "$(dirname "$0")/.." && pwd); RUN=${KEEP:-$(mktemp -d)}; mkdir -p "$RUN"; cd "$ROOT/godot"; export WS_RK_SEED=${2:-5}
A="--only=undercityking --placesanew=12 --bosskind=ratking --bossintros=1 --ratkingintro=1 --ratkinggiant=1 --shots=$RUN --phone=1266x585 --touch=1"
if [ -n "$WS_RK_TRY" ]; then timeout 600 godot --headless --path . --fixed-fps 30 -- $A 2>&1 | grep "RKKING\|RATKING\|SCRIPT ERR"; exit; fi
[ -e override.cfg ] && { echo "godot/override.cfg is there already"; exit 1; }
trap 'rm -f "$ROOT/godot/override.cfg"' EXIT
printf '[display]\nwindow/size/viewport_width=1266\nwindow/size/viewport_height=584\n' > override.cfg
WS_RK_TRACE=1 timeout 900 xvfb-run -a godot --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie "$RUN/f.avi" -- $A > "$RUN/log" 2>&1
grep "RKKING\|RATKING\|SCRIPT ERR" "$RUN/log"
python3 - "$RUN" "$OUT" <<'P'
import re,subprocess,sys
run,out=sys.argv[1:]; g=open(run+'/log').read(); n=lambda k:int(re.search(k+r'\D*(\d+)',g)[1])
a,c,o,f,to=n('FILM FROM'),n('RKKING CUT'),n('RKKING ON'),n('his fight begins at frame'),n('FILM TO')
end=min(to,f+int(31.4*30)); P=[(a,c),(o,end)]
v=''.join(f"[0:v]trim=start_frame={x}:end_frame={y},setpts=PTS-STARTPTS,crop=1266:584:0:0[v{i}];[0:a]atrim=start={x/30}:end={y/30},asetpts=PTS-STARTPTS[a{i}];" for i,(x,y) in enumerate(P))
subprocess.run(['ffmpeg','-v','error','-y','-i',run+'/f.avi','-filter_complex',v+'[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]','-map','[v]','-map','[a]','-c:v','libx264','-crf','21','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',out],check=True)
print('walk %.1f s, hall %.1f s, his fight from %.1f s on'%((c-a)/30,(end-o)/30,(c-a+f-o)/30))
P
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"; [ -n "$KEEP" ] || rm -rf "$RUN"
