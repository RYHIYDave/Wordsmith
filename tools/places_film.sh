#!/usr/bin/env bash
# A FLOOR PAINTED ANEW, ITS FILM (check_places.gd --part=film), as the phone shows it, with the game's own sound: tools/places_film.sh <out.mp4> <work folder> <floor> <laying>
# (PART=walls: floor 6's cut walls. CUT_ONLY=1: only cut again what is there.)
set -euo pipefail
n=$3; lay=$4; out=$1; w=$(realpath -m "$2"); mkdir -p "$w"
[ -n "${CUT_ONLY:-}" ] || { rm -f "$w"/f*.jpg; XDG_DATA_HOME="$w/data" timeout 1500 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$w/s.avi" -- --only=places --part=${PART:-film} --floor=$n --placesanew=$n --laying=$lay --deadanew=1 --hudwordsedged=1 ${FILM_ARGS:-} --shots="$w" --phone=1266x585 --touch=1 > "$w/log.txt" 2>&1; }
python3 - "$w" "$out" <<'P'
import re,subprocess,sys,os
w,out=sys.argv[1:]
M=[(m[1],int(m[2])) for m in re.finditer(r'^FILM (\w+) (\d+)',open(f'{w}/log.txt').read(),re.M)]
have=sorted(int(f[1:7]) for f in os.listdir(w) if re.match(r'f\d{6}\.jpg',f))
P=[]
for (k,a),(_,b) in zip(M,M[1:]):
    n=[x for x in have if a<x<=b]; e=n[0]
    while e+1 in n: e+=1
    p=f'{w}/{k}.mp4'; P.append(p); s=(e-n[0]+1)/30
    subprocess.run(['ffmpeg','-v','error','-y','-framerate','30','-start_number',str(n[0]),'-i',f'{w}/f%06d.jpg','-ss',str(n[0]/30),'-i',f'{w}/s.avi','-map','0:v','-map','1:a','-frames:v',str(e-n[0]+1),'-shortest','-vf','crop=1266:584:0:0','-af',f'afade=t=in:d=0.15,afade=t=out:st={s-0.2}:d=0.2','-c:v','libx264','-crf',os.environ.get('CRF','21'),'-preset','slow','-pix_fmt','yuv420p','-c:a','aac','-ar','48000','-b:a','128k',p],check=True)
    print(k,round(s,1),'s')
open(w+'/list.txt','w').write(''.join(f"file '{p}'\n" for p in P))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',w+'/list.txt','-c','copy','-movflags','+faststart',out],check=True)
P
ffprobe -v error -show_entries stream=codec_type,width,height,nb_frames,duration -of csv=p=0 "$out"
