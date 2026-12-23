#!/usr/bin/env bash
# THE PRISON'S DEAD, THE FILM: runs check_dead2.gd --part=film twice at once (the moves; the pack's fight) and joins them:
#   tools/dead_film.sh <out.mp4> <work folder>       [scenes: "champion boneward marksman big"] (CUT_ONLY=1: only cut again what is there)
# (CAPTION_Y=12 puts the captions at the top, off the game's buttons; at most three scenes run at a time)
# The moves one by one are shown at twice the phone's size, the fight as the phone shows it. The sound is the game's own.
set -euo pipefail
out=$1; w=$(realpath -m "$2"); scenes=${3:-moves fight}; for s in $scenes; do mkdir -p "$w/$s"; done; export SCENES="$scenes"
one() { rm -f "$w/$1"/*; XDG_DATA_HOME="$w/data_$1" timeout 600 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$w/$1/s.avi" -- --only=dead2 --part=film --scene=$1 --shots="$w/$1" --phone=1266x585 --touch=1 > "$w/$1/log.txt" 2>&1; }
[ -n "${CUT_ONLY:-}" ] || { for s in $scenes; do one $s & while [ "$(jobs -rp | wc -l)" -ge 3 ]; do sleep 1; done; done; wait; }
python3 - "$w" "$out" <<'P'
import re,subprocess,sys,os
w,out=sys.argv[1:]
T={'run':'HE SEES HIM: THE RUN, THE BLOWS','struck':'STRUCK','held':'PUT DOWN, AND UP AGAIN','archers':'THE ARCHERS','die':'TWO DEATHS','rise':'OUT OF THE FLOOR','niche':'OUT OF THE WALL','big_champion':'THE CHAMPION','big_boneward':'THE BONEWARD','big_marksman':'THE MARKSMAN','big_big':'FLOOR 3, AS THE PHONE SHOWS IT','fight':'A PACK, AS THE PHONE SHOWS IT','door':'THE BONEWARD BEHIND HIS CELL DOOR','wallshade':'THE SHADE: OUT OF THE FOOT OF A WALL','shade':'ITS TWO BLOWS','shadehit':'STRUCK, AND PUT DOWN','shadedie':'THE LIGHT TAKES ONE, THE FLOOR THE OTHER','golem':'THE OSSUARY GOLEM','golemhit':'STRUCK; AND DOWN, ROW BY ROW','pack2':'FLOOR 2, AS THE PHONE SHOWS IT','pack4':'FLOOR 4, AS THE PHONE SHOWS IT'}
F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; J=[]; P=[]
for d in os.environ['SCENES'].split():
    M=[(m[1],int(m[2])) for m in re.finditer(r'^FILM (\w+) (\d+)',open(f'{w}/{d}/log.txt').read(),re.M)]
    have=sorted(int(f[1:7]) for f in os.listdir(f'{w}/{d}') if f.endswith('.jpg'))
    for (k,a),(_,b) in zip(M,M[1:]):
        n=[x for x in have if a<x<=b]
        # (one run without a gap: the waits between two parts are not filmed)
        e=n[0]
        while e+1 in n: e+=1
        z='' if k in('fight','big_big','pack2','pack4') else 'crop=634:292:316:146,scale=1268:584:flags=neighbor,crop=1266:584,'
        p=f'{w}/{k}.mp4'; P.append(p)
        J.append(subprocess.Popen(['ffmpeg','-v','error','-y','-framerate','30','-start_number',str(n[0]),'-i',f'{w}/{d}/f%06d.jpg','-ss',str(n[0]/30),'-i',f'{w}/{d}/s.avi','-map','0:v','-map','1:a','-frames:v',str(e-n[0]+1),'-shortest','-vf',f"crop=1266:584:0:0,{z}drawtext=fontfile={F}:text='{T[k].replace(chr(58),chr(92)+chr(58))}':x=(w-tw)/2:y={os.environ.get('CAPTION_Y','h-34')}:fontsize=18:fontcolor=0xf4e6c4:borderw=2:bordercolor=0x17151f",'-c:v','libx264','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-ar','48000','-b:a','128k',p]))
for j in J: assert j.wait()==0
open(w+'/list.txt','w').write(''.join(f"file '{p}'\n" for p in P))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',w+'/list.txt','-c','copy','-movflags','+faststart',out],check=True)
P
ffprobe -v error -show_entries stream=codec_type,width,height,nb_frames,duration -of csv=p=0 "$out"
