#!/bin/bash
# What each place takes in and never draws (godot/scripts/check_nothing_old.gd), one game a place, AT of them side by side.
#   tools/nothing_old/run.sh <out dir> "<level:card:class> <level:card:class> ..." [flags of the game; none: everything new on (rows.py)]
# AT=3 (how many at once); GAME=godot (another state of the game's folder); PAINT=1 (really painted: slower, for pictures);
# CHECK="--only=portalwait --portalrun=1 --levels=@s" another check of the game's in the place of this one, @s one of <specs>; FPS= (empty: by the wall clock, for what is
# timed). A log a place beside its .json; ERRORS.txt: whatever was asked for and not there.
HERE=$(cd "$(dirname "$0")" && pwd)
OUT=$(realpath -m "$1"); SPECS=$2; shift 2
GAME=${GAME:-$HERE/../../godot}
mkdir -p "$OUT"
cc -O2 -shared -fPIC -o "$OUT/gl_seen.so" "$HERE/gl_seen.c" -ldl 2>/dev/null || exit 1
[ $# = 0 ] && set -- $(python3 "$HERE/rows.py" "$GAME")
one() {
	s=$1; shift; n=${s//:/_}; d=$(mktemp -d); c=${CHECK:---only=nothingold --portalrun=1 --spec=@s}
	GL_FILES=$d/files GL_SEEN=$d/seen GL_SEEN_DRAW=${PAINT:-0} LD_PRELOAD= XDG_DATA_HOME=$d/data timeout ${LONG:-2400} xvfb-run -a -s "-screen 0 1280x720x24" \
		env LD_PRELOAD="$OUT/gl_seen.so" godot --path "$GAME" --rendering-driver opengl3 --audio-driver Dummy ${FPS---fixed-fps 30} ${VERBOSE:+--verbose} -- --shots="$OUT" --phone=1266x585 --touch=1 \
		${c//@s/$s} "$@" >"$OUT/$n.log" 2>&1
	echo "$n $? $(grep -c 'NOTHINGOLD DONE\|PORTALWAIT DONE' "$OUT/$n.log")"
	sort -u "$d/files" 2>/dev/null | grep -aoE "(assets|imported)/.*" >"$OUT/$n.files"
	rm -rf "$d"
}
export -f one; export OUT GAME CHECK LONG PAINT VERBOSE FPS
printf '%s\n' $SPECS | xargs -P "${AT:-3}" -I{} bash -c 'one "$@"' _ {} "$@"
grep -HnE "ERROR|Failed|not found|No loader" "$OUT"/*.log | grep -vE "audio|ObjectDB|resources still in use|leaked" | cut -c1-260 | sort | uniq -c | sort -rn >"$OUT/ERRORS.txt"
echo "errors: $(wc -l <"$OUT/ERRORS.txt")"
