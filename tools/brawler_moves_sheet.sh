#!/bin/bash
# (for looking) many pictures of him on one sheet:  tools/brawler_moves_sheet.sh <dir> <out.png> <scale> <a row> <move:side:frame> ...     painted three jobs at once
D=$1 O=$2 K=$3 N=$4; shift 4; cd "$(dirname "$0")/.."; mkdir -p "$D"; rm -f "$D"/s_*.png
npx esbuild tools/brawler_moves_pics.ts --bundle --platform=node --format=esm --outfile="$D/pics.mjs" --log-level=error
i=0; for w in "$@"; do printf 's_%03d=%s\n' $i "$w"; i=$((i+1)); done > "$D/list"
for j in 0 1 2; do mkdir -p "$D/j$j"; (awk "NR%3==$j" "$D/list" | xargs -r node "$D/pics.mjs" "$D/j$j") & done; wait
python3 - "$D" "$O" "$K" "$N" <<'P'
import sys,glob,os
from PIL import Image,ImageDraw
D,O,K,N=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); names=[l.strip().split('=') for l in open(f'{D}/list')]
im=[Image.open(glob.glob(f'{D}/j*/{n}.png')[0]).convert('RGBA') for n,_ in names]
bb=[i.getbbox() for i in im]; y0=min(b[1] for b in bb); y1=max(b[3] for b in bb); h=y1-y0+4; R=(len(im)+N-1)//N
xs=[(min(bb[k][0] for k in range(c,len(im),N)),max(bb[k][2] for k in range(c,len(im),N))) for c in range(min(N,len(im)))]; at=[0]
for a,b in xs: at.append(at[-1]+max(b-a+4,40//K)*K)
o=Image.new('RGB',(at[-1],(h*K+12)*R),(86,84,104)); d=ImageDraw.Draw(o)
for k,(i,(n,t)) in enumerate(zip(im,names)):
    c=k%N; X,Y=at[c],(k//N)*(h*K+12); d.line([(X,Y+12+(160-y0)*K),(at[c+1],Y+12+(160-y0)*K)],fill=(70,68,88)); p=i.crop((xs[c][0],y0,xs[c][1],y1)); p=p.resize((p.width*K,p.height*K),0); o.paste(p,(X,Y+12),p); d.text((X+2,Y),t if K>2 else t.split(':')[0][:6]+' '+t.split(':')[2],fill=(255,255,255))
o.save(O); print(o.size)
P
