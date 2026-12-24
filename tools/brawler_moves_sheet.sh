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
bb=[i.getbbox() for i in im]; x0=min(b[0] for b in bb);y0=min(b[1] for b in bb);x1=max(b[2] for b in bb);y1=max(b[3] for b in bb)
w,h=(x1-x0+4),(y1-y0+4); R=(len(im)+N-1)//N; o=Image.new('RGB',(w*N*K,(h*K+12)*R),(86,84,104)); d=ImageDraw.Draw(o)
for k,(i,(n,t)) in enumerate(zip(im,names)):
    X,Y=(k%N)*w*K,(k//N)*(h*K+12); d.line([(X,Y+12+(160-y0)*K),(X+w*K,Y+12+(160-y0)*K)],fill=(70,68,88)); c=i.crop((x0,y0,x1,y1)).resize(((x1-x0)*K,(y1-y0)*K),0); o.paste(c,(X,Y+12),c); d.text((X+2,Y),t,fill=(255,255,255))
o.save(O); print(o.size)
P
