#!/bin/bash
# THE BORROWED SOUNDS OF THE FLESHMANCER'S NEW FIGHT, made duller and lower once and for all (docs/audit/2026-12-24/sounds/flesh/HOW.md, its table):
# each of the game's own takes at his pitch, under a low-pass, at its level -> godot/assets/sound/flesh3_<name>_<take>.mp3, played at 0 dB
# (the last nine: the game's own sounds while he fights, played as loud as they are asked for, less the table's: flesh_fight_rules.gd STEAD).
cd "$(dirname "$0")/../godot/assets/sound" || exit 1
one() { # <name> <the game's own> <pitch> <low-pass> <dB>
  local n=1; while [ -f "$2_$n.mp3" ]; do ffmpeg -loglevel error -y -i "$2_$n.mp3" -af "aresample=48000,asetrate=48000*$3,aresample=48000,lowpass=f=$4,volume=$5dB" -ac 1 -b:a 128k "flesh3_$1_$n.mp3" < /dev/null; n=$((n + 1)); done
}
one arm_up step_carpet 0.7 1500 -6; one swell reap_rise 0.8 1800 -11; one rib_off break_bone 0.8 2600 -7; one rib_throw haymaker 0.7 2600 -8; one rib_lands atkSpear 0.7 2600 -9
one body break_bone 1.0 2600 -10; one shakes flesh_tear 0.8 2600 -10; one crush explode 0.5 2600 -4; one ribs ledge_crumble 0.6 2600 -6; one fire fire 0.8 3000 -8
one dead_blow punchWhoosh 0.7 3000 -12; one hurt flesh_hurt 0.72 2600 -5; one dies flesh_death 0.7 2600 -3
one x_crit crit 1 5000 0; one x_bones_hurt bones_hurt 1 3000 0; one x_bones_death bones_death 1 3000 0; one x_die monster_die 1 3000 0
one x_rare rare 1 3500 0; one x_gate gate_rise 1 3500 0; one x_thunder thunder 1 3500 0
