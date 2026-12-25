#!/bin/bash
# EVERYTHING NEW ON, floor by floor: the flags of the test page's rows (godot/scripts/test_page.gd ROWS), given on the command line.
#   tools/all_on.sh flags                               the flags, one line
#   tools/all_on.sh <out dir> <check> "<hero:floor> ..." [more flags]   one run a pair, JOBS at once (4); check: autorun | soak | any other --only=
# SEEN=1: with a screen (xvfb), else headless. OFF=1: none of them on. PROJECT: another copy of godot/. At the end a line for each: script, shader and other
# errors counted (a script or shader error is a fault, whatever its last line says), and its check's own last words.
HERE=$(cd "$(dirname "$0")/.." && pwd); PROJECT=${PROJECT:-$HERE/godot}
FLAGS=$(python3 - "$PROJECT/scripts/test_page.gd" <<'P'
import re,sys
s=open(sys.argv[1]).read(); s=s[s.index('const ROWS := ['):]; s=s[:s.index('\n]')]
f=[]
for m in re.findall(r'"([a-z0-9]+=[a-z0-9]+)"',s):
    if m not in f: f.append(m)
print(' '.join('--'+q for q in f))
P
)
[ "$1" = flags ] && { echo "$FLAGS"; exit; }
OUT=$(realpath -m "$1"); CHECK=$2; PAIRS=$3; shift 3; mkdir -p "$OUT"; [ -n "$OFF" ] && FLAGS=""
export OUT CHECK FLAGS PROJECT SEEN MORE="$*" WS_OPEN=1
one() {
  c=${1%%:*}; f=${1##*:}; L="$OUT/${CHECK}_${c}_$f.log"; export XDG_DATA_HOME="$OUT/data_${CHECK}_${c}_$f"; rm -rf "$XDG_DATA_HOME"
  A="--path $PROJECT --fixed-fps 30"; B="-- --only=$CHECK --cls=$c --trial=$f --floor=$f --shots=$OUT ${SCREEN---phone=1266x585 --touch=1} $FLAGS $MORE"
  export WS_AUTORUN_FROM=$f WS_AUTORUN_TO=$f WS_SOAK="$c:$f"; s=$(date +%s)
  if [ -n "$SEEN" ]; then timeout ${SECS:-900} xvfb-run -a godot --rendering-driver opengl3 $A $B > "$L" 2>&1; else timeout ${SECS:-900} godot --headless $A $B > "$L" 2>&1; fi
  x=$?
  echo "$c $f: exit $x, $(($(date +%s)-s)) s, script $(grep -c 'SCRIPT ERROR' "$L"), shader $(grep -c 'SHADER ERROR' "$L"), pictures missing $(grep -c 'Resource file not found' "$L"), other $(grep -c '^ERROR' "$L") | $(grep -E '^[A-Z]{4,}[A-Z0-9 ]* ' "$L" | grep -v 'ERROR' | tail -2 | tr '\n' ' ' | cut -c1-260)"
}
export -f one
printf '%s\n' $PAIRS | xargs -P "${JOBS:-4}" -I{} bash -c 'one {}' | tee "$OUT/$CHECK.txt"
