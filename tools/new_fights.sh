#!/bin/bash
# THE NEW FIGHTS (anew.gd FIGHTS), each by its own check with the one switch on: tools/new_fights.sh <dir> <phase> [names; none: all]
#   intro    his entrance, cut short, his fall and "Fight again" (check_boss_intro.gd; the Stoker's, the wolf's and the Turnkey's: check_arrivals.gd; the Warped Wordsmith's: --only=final)
#   deadly   his whole fight to its end: CLS heroes ("warrior mage"), HANDS hands ("middling"), one fight each
#   sides    left and right (check_left_right.gd)
# OFF=1: the switch off. A log a fight; at the end a line for each: script errors, and its check's own last word. JOBS at once (4).
OUT=$(realpath -m "$1"); PH=$2; shift 2; cd "$(dirname "$0")/.."; mkdir -p "$OUT"
ALL="warden headsman turnkey chained stoker amalgam fleshmancer unfinished queen cantor stag wolf chieftain eye crier pair physician censor princess prince gqueen king moth wordsmith"; N=${*:-$ALL}
export WS_OPEN=1 OUT PH CLS=${CLS:-warrior mage} HANDS=${HANDS:-middling} SW=$([ -n "$OFF" ] && echo "" || echo "--newfights=1") MORE
one() {
  k=$1; L="$OUT/${PH}_$k.log"; C=${CLS// /,}; F="--shots=$OUT --phone=1266x585 --touch=1 $SW $MORE"
  case $k in king) K=gking;; wolf) K=mistwolf;; chieftain) K=warchief;; pair) K=scraper;; *) K=$k;; esac
  H="timeout ${SECS:-1500} godot --headless --path godot --fixed-fps 30 -- $F"
  # (MOVIE=1: and the whole of it on film, <dir>/<phase>_<name>.avi)
  X="timeout ${SECS:-1500} xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 ${MOVIE:+--write-movie $OUT/${PH}_$k.avi} -- $F"
  export XDG_DATA_HOME="$OUT/data_${PH}_$k"
  case $PH in
    intro) case $k in wordsmith|unfinished) return;; stoker|wolf|turnkey) $X --only=arrivals --side=$k;; chieftain) $X --only=arrivals --side=chief;; *) $X --only=bossintro --bosskind=$K;; esac;;
    deadly) case $k in
      warden) WS_WF_CLS="$CLS" WS_WF_SEEDS=1 WS_WF_PLAYERS=$([ "$HANDS" = middling ] && echo good || echo "good careless") $H --only=wardenfight;;
      headsman) $H --only=headsmanfight --what=fights --heroes=$C --players=$([ "$HANDS" = middling ] && echo good || echo good,careless) --n=1;;
      chained) for c in $CLS; do $H --only=chainedfight --what=play --cls=$c --hand=good --secs=150 --bossintros=0; done;;
      fleshmancer) for c in $CLS; do $H --only=onearm --what=fight --cls=$c --hands=mid --secs=240 --fair=5 --bossintros=0; done;;
      unfinished) $H --only=unfinishedfight --what=fights --heroes=$C --players=good --n=1;;
      wordsmith) $H --only=wsbossanew --what=fight;;
      crier) $H --only=crierfight --what=hard --cls=$C --fights=1 $([ "$HANDS" = middling ] && echo --hand=middling);;
      physician) WS_HANDS="$HANDS" WS_PROFILE_CLS="$CLS" WS_RK_FIGHTS=${FIGHTS:-1} $H --only=physiciandeadly --boss=physician --hands=${HANDS// /,};;
      turnkey) $H --only=turnkeyanew --what=hands --hand=fair --heroes=$C;;
      stoker) for c in $CLS; do $H --only=stokeranew --what=fight --cls=$c --secs=120; done;;
      amalgam) WS_PROFILE_CLS="$CLS" WS_AM_FIGHTS=1 WS_AM_HANDS="$HANDS" $H --only=amalgamdeadly --boss=amalgam;;
      prince) $H --only=princefight --what=fight --heroes=$C --hands=${HANDS// /,};;
      princess) # (without her entrance: this check puts away all who are not the boss, her birds with them)
      WS_PROFILE_CLS="$CLS" WS_RK_FIGHTS=1 WS_RK_HAND=$HANDS $H --only=princessdeadly --boss=princess --princessintro=0;;
      eye) $H --only=eyefeast --what=deadly --secs=260 --heroes=$C --hands=${HANDS// /,};;
      gqueen) WS_PROFILE_CLS="$CLS" WS_RK_FIGHTS=1 WS_RK_HAND=$HANDS $H --only=gqueendeadly --boss=gqueen;;
      wolf) # (on his lake, where alone he is met)
      for c in $CLS; do $H --only=wolfseen --what=numbers --cls=$c --hands=mid --n=1; done;;
      moth) $H --only=mothanew --what=hard --cls=$C --fights=1 $([ "$HANDS" = middling ] && echo --hand=middling);;
      *) WS_PROFILE_CLS="$CLS" WS_RK_FIGHTS=${FIGHTS:-1} $H --only=ratkingdeadly --boss=$K --hands=${HANDS// /,};; esac;;
    sides) case $k in wordsmith|unfinished) return;; pair) $H --only=leftright --kinds=scraper,quill;; *) $H --only=leftright --kinds=$K;; esac;;
  esac > "$L" 2>&1
  echo "$k: exit $?, script errors $(grep -c 'SCRIPT ERROR' "$L"), shaders' $(grep -c 'SHADER ERROR' "$L"), pictures missing $(grep -c 'Resource file not found' "$L"), other errors $(grep -c '^ERROR' "$L") | $(grep -E '^(HFIGHT|UFIGHT|FLESHFIGHT|CRF|DEADLY|WS[A-Z]*|CHAINEDFIGHT DONE|CRIER[A-Z]* |PHDEADLY|BOSSINTRO: |ARRIVALS?.*checks|RKDEADLY \{|AMDEADLY \{|MOTHHARD|STOKERFIGHT|TKHANDS|PFFIGHT|PFDEADLY|PRINCE|LEFTRIGHT DONE|WARDENFIGHT|WOLFNUM|WF)' "$L" | tail -4 | cut -c1-300)"
}
export -f one
printf '%s\n' $N | xargs -P "${JOBS:-4}" -I{} bash -c 'one {}' | tee "$OUT/$PH.txt"
