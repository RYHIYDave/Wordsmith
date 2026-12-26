#!/bin/bash
# THE SWITCHES OFF, EVERY BOSS IS WHAT HE WAS: tools/same_off.sh <this build's godot folder> <the other's> <dir> [more flags for this one]
# Every boss's pictures of both (check_same_off.gd `--every=1`, copied there first), both on the same layings and dice. AGAIN="3 9": those floors of the other a second time, to know
# how much two runs of one build differ.
A=$(realpath "$1"); B=$(realpath "$2"); OUT=$(realpath -m "$3"); shift 3; MORE="$*"
run() { mkdir -p "$OUT/$2"; XDG_DATA_HOME="$OUT/data_$2_$3" timeout 1500 xvfb-run -a godot --path "$1" --rendering-driver opengl3 --fixed-fps 30 -- --only=sameoff --every=1 --floors=$3 --shots="$OUT/$2" --phone=1266x585 --touch=1 $4 > "$OUT/$2_$3.log" 2>&1; }
export -f run; export OUT
[ -n "$AGAIN" ] && { for f in $AGAIN; do run "$B" again "$f" "" & done; wait; }
all() { for f in ${FLOORS:-1,2 3 4,5 6,7,8 9 11,12 13,14 15,16 17,18 19,20 10}; do echo "$1|$f"; done; }
[ -n "$AGAIN" ] || { all "$A|now|$MORE" | paste -d '\n' - <(all "$B|was|"); } | xargs -P "${JOBS:-4}" -d '\n' -I{} bash -c 'IFS="|" read -r p n m f <<< "{}"; run "$p" "$n" "$f" "$m"'
python3 - "$OUT" <<'P'
import glob,os,sys,numpy as np
from PIL import Image
d=sys.argv[1]; R={}
def off(a,b):
    if not (os.path.exists(a) and os.path.exists(b)): return None
    x,y=(np.asarray(Image.open(p).convert('RGB')).astype(int) for p in (a,b))
    return 100.0 if x.shape!=y.shape else 100*float((np.abs(x-y).max(axis=2)>8).mean())
for p in sorted(glob.glob(d+'/was/every_*.png')):
    n=os.path.basename(p); k=n[6:-7]; R.setdefault(k,[]).append((off(p,d+'/now/'+n),off(p,d+'/again/'+n)))
for k,v in R.items():
    f=lambda i:' '.join('  - ' if q[i] is None else f'{q[i]:4.1f}' for q in v)
    print(f'{k:20s} now against was  {f(0)}\n{"":20s} was, run twice    {f(1)}')
P
