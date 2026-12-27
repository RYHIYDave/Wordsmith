#!/bin/bash
# A hero drawn new, moving and striking, seen within half a minute, without the game and without its import (stage/stage.gd). Not the game: for looking while one draws.
#   tools/first/stage.sh <hero> <out dir> [--plan=stand:1.5,run:2.2,chain:3.6:0,stand:1.6] [--floor=dark|pale|red|none] [--zoom=1] [--size=640x360] [--foes=0]
#   `--floor=none`: he alone, cut out, the rest of each picture clear
#   leaves <out dir>/f0000.png ... (thirty a second), stage.mp4 (three times as large) and marks.json (which picture of the film is which of a blow)
HERO=$1; OUT=$(realpath -m "$2"); shift 2; ROOT=$(realpath "$(dirname "$0")/../.."); RUN=$(mktemp -d); SIZE=640x360
for a in "$@"; do case $a in --size=*) SIZE=${a#--size=};; esac; done
trap 'rm -rf "$RUN"' EXIT
mkdir -p "$OUT" "$RUN/scripts" "$RUN/assets"; rm -f "$OUT"/f[0-9]*.png
cp "$ROOT/tools/first/stage/stage.gd" "$RUN/stage.gd"
cp -r "$ROOT/godot/scripts/first" "$RUN/scripts/first"
for f in iso ink fx_looks fx_m52kit; do cp "$ROOT/godot/scripts/$f.gd" "$RUN/scripts/"; done
for d in first dead fx; do ln -s "$ROOT/godot/assets/$d" "$RUN/assets/$d"; done
printf 'config_version=5\n[application]\nconfig/name="stage"\nrun/main_scene="res://stage.tscn"\n[display]\nwindow/size/viewport_width=%s\nwindow/size/viewport_height=%s\n[rendering]\nrenderer/rendering_method="gl_compatibility"\ntextures/canvas_textures/default_texture_filter=0\n2d/snap/snap_2d_transforms_to_pixel=true\n[importer_defaults]\n' "${SIZE%x*}" "${SIZE#*x}" > "$RUN/project.godot"
printf '[gd_scene load_steps=2 format=3]\n[ext_resource type="Script" path="res://stage.gd" id="1"]\n[node name="Stage" type="Node2D"]\nscript = ExtResource("1")\n' > "$RUN/stage.tscn"
timeout 170 xvfb-run -a godot --path "$RUN" --rendering-driver opengl3 --resolution "$SIZE" --fixed-fps 30 -- --hero="$HERO" --out="$OUT" "$@" > "$OUT/log.txt" 2>&1
grep -E "SCRIPT ERROR|Parse Error|ANSWERS|^ERROR" -A2 "$OUT/log.txt" | head -20
ffmpeg -v error -y -framerate 30 -i "$OUT/f%04d.png" -vf scale=iw*3:ih*3:flags=neighbor -c:v libx264 -crf 20 -pix_fmt yuv420p "$OUT/stage.mp4" && echo "$(ls "$OUT"/f[0-9]*.png | wc -l) pictures in $OUT"
