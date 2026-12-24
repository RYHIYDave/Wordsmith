#!/usr/bin/env bash
# FLOOR 12 ANEW, THE FILM: runs check_undercity.gd --part=film and cuts its scenes together, the phone's size, the game's own sound:
#   tools/undercity_film.sh <out.mp4> <work folder>       (CUT_ONLY=1: only cut again what is there)
set -euo pipefail
out=$1; w=$(realpath -m "$2"); mkdir -p "$w"
[ -n "${CUT_ONLY:-}" ] || { rm -f "$w"/f*.jpg; timeout 1700 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$w/s.avi" -- --only=undercity --part=film --placesanew=12 --bossintros=1 --ratkingintro=1 --shots="$w" --phone=1266x585 --touch=1 ${EXTRA:-} > "$w/log.txt" 2>&1; }
grep -E "SCRIPT ERROR|FILM" "$w/log.txt" || true
python3 - "$w" "$out" <<'P'
import re,subprocess,sys,os
w,out=sys.argv[1:]
M=[(m[1],int(m[2])) for m in re.finditer(r'^FILM (\w+) (\d+)',open(f'{w}/log.txt').read(),re.M)]
have={int(f[1:7]) for f in os.listdir(w) if re.fullmatch(r'f\d{6}\.jpg',f)}
P=[]
for (k,a),(_,b) in zip(M,M[1:]):
    n=sorted(x for x in have if a<x<=b)[8:]
    e=n[0]
    while e+1 in have and e+1<=b: e+=1
    p=f'{w}/{k}.mp4'; P.append(p); L=(e-n[0]+1)/30
    subprocess.run(['ffmpeg','-v','error','-y','-framerate','30','-start_number',str(n[0]),'-i',f'{w}/f%06d.jpg','-ss',str(n[0]/30),'-i',f'{w}/s.avi','-map','0:v','-map','1:a','-t',f'{L:.3f}','-vf','crop=1266:584:0:0','-af',f'afade=t=in:d=0.15,afade=t=out:st={max(0,L-0.2):.3f}:d=0.2','-c:v','libx264','-crf','20','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-ar','44100',p],check=True)
    print(k,f'{L:.1f} s')
open(w+'/list.txt','w').write(''.join(f"file '{p}'\n" for p in P))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',w+'/list.txt','-c','copy','-movflags','+faststart',out],check=True)
P
ffprobe -v error -show_entries stream=codec_type,width,height,duration -of csv=p=0 "$out"
