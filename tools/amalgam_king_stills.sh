#!/bin/bash
# Pictures of the giant Amalgamation's film: tools/amalgam_king_stills.sh <dir> <every nth frame> [seconds it may take]      (WS_AM_ENTRANCE=1: its entrance alone)
ROOT=$(cd "$(dirname "$0")/.." && pwd); D=$(realpath -m "$1"); mkdir -p "$D"; export WS_AM_STILLS=$2 WS_AM_WORD=${WS_AM_WORD:-fire} WS_LAYING=${WS_LAYING:-floor4v4} WS_AM_SEED=${WS_AM_SEED:-5}
timeout ${3:-110} xvfb-run -a godot --path "$ROOT/godot" --rendering-driver opengl3 --fixed-fps 30 -- --only=amalgamking --bosskind=amalgam --bossintros=1 --amalgamintro=1 --amalgamgiant=1 --prisonanew=${WS_ANEW:-1} --shots="$D" --phone=1266x585 --touch=1 2>&1 | grep "AMKING\|AMALGAM\|SCRIPT ERR\|ERROR" | sort | uniq -c | sort -rn | head -30
ls "$D" | wc -l
