#!/bin/bash
# Art-monsters audit: film every boss's fight with the game's own profile-fight tool (check_boss_profile.gd film, today's side only,
# every 5th frame at 30 a second = 6 pictures a second), up to WS_PROFILE_FILM seconds or his death. Usage: boss_films.sh <outdir> <kind>...
OUT=$1; shift
cd "$(dirname "$0")/../../godot"
one() {
  k=$1; mkdir -p "$OUT/$k" "$OUT/xdg_$k"
  XDG_DATA_HOME="$OUT/xdg_$k" WS_AUDIT_AFTER=6 WS_AUDIT_ONLY_ON=1 WS_AUDIT_EVERY=5 WS_PROFILE_FILM=${SECS:-150} timeout 3600 xvfb-run -a godot --path . \
    --rendering-driver opengl3 --fixed-fps 30 -- --only=bossprofilefilm --boss=$k --shots="$OUT/$k" --phone=1266x585 --touch=1 \
    > "$OUT/$k/log.txt" 2>&1
  echo "$k done: $(grep -c . "$OUT/$k/log.txt") lines, $(ls "$OUT/$k/frames_on" 2>/dev/null | wc -l) frames; $(grep -o 'BOSSFILM.*' "$OUT/$k/log.txt" | cut -c1-200)"
}
export -f one; export OUT
printf "%s\n" "$@" | xargs -P ${PAR:-3} -I{} bash -c 'one {}'
