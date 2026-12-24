#!/usr/bin/env bash
# ALL THE FLOORS PAINTED ANEW IN ONE FILM (check_all_places.gd --part=film), some 3.4 s a floor, as the phone shows it, with the game's own sound:
# tools/places_all.sh <out.mp4> <work folder> [floors ...]   (CUT_ONLY=1: only cut again what is there; CRF=27: how fine)
set -uo pipefail
out=$(realpath -m "$1"); w=$(realpath -m "$2"); shift 2; mkdir -p "$w"
F=("$@"); [ ${#F[@]} -gt 0 ] || F=(1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21)
for f in "${F[@]}"; do
  d="$w/$f"; mkdir -p "$d"
  [ -n "${CUT_ONLY:-}" ] || { rm -f "$d"/f*.jpg; XDG_DATA_HOME="$d/data" timeout 600 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --write-movie "$d/s.avi" -- --only=allplaces --part=film --floor=$f --placesanew=all --shots="$d" --phone=1266x585 --touch=1 > "$d/log.txt" 2>&1; }
done
python3 - "$w" "$out" "${F[@]}" <<'P'
import re,subprocess,sys,os
w,out,*F=sys.argv[1:]; P=[]
for f in F:
    d=f'{w}/{f}'; M=[int(m[1]) for m in re.finditer(r'^FILM \w+ (\d+)',open(f'{d}/log.txt').read(),re.M)]
    if len(M)<2: print('no film of floor',f); continue
    n=sorted(int(q[1:7]) for q in os.listdir(d) if re.match(r'f\d{6}\.jpg',q)); n=[x for x in n if M[0]<x<=M[1]][:102]; p=f'{d}/cut.mp4'; s=len(n)/30; P.append(p)
    subprocess.run(['ffmpeg','-v','error','-y','-framerate','30','-start_number',str(n[0]),'-i',f'{d}/f%06d.jpg','-ss',str(n[0]/30),'-i',f'{d}/s.avi','-map','0:v','-map','1:a','-frames:v',str(len(n)),'-shortest','-vf','crop=1266:584:0:0','-af',f'afade=t=in:d=0.1,afade=t=out:st={s-0.15}:d=0.15','-c:v','libx264','-crf',os.environ.get('CRF','27'),'-preset','slow','-pix_fmt','yuv420p','-c:a','aac','-ar','48000','-b:a','96k',p],check=True)
open(f'{w}/list.txt','w').write(''.join(f"file '{p}'\n" for p in P))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',f'{w}/list.txt','-c','copy','-movflags','+faststart',out],check=True)
P
