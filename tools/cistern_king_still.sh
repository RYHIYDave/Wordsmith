#!/bin/bash
# THE RAT KING AT REST, CUT OUT, at the game's own size:  bash tools/cistern_king_still.sh <out.png>
# He is some fifty single rats (godot/scripts/act2/ratking_heap.gd) and has no picture of his own. His heap is made here by that very script, in a small project by itself, so that the whole game need not be read in.
# The picture is 500 x 400, his middle on the floor at 250, 260.
set -e
OUT=$(realpath -m "$1"); G="$(cd "$(dirname "$0")/../godot" && pwd)"; M=$(mktemp -d); mkdir -p "$M/scripts/act2" "$M/assets/ratking_pile"
cp "$G"/assets/ratking_pile/pile.{png,json} "$M/assets/ratking_pile/"; cp "$G"/scripts/{iso,ink,boss_signs}.gd "$M/scripts/"; cp "$G/scripts/act2/ratking_dusk.gd" "$M/scripts/act2/"
sed 's/^\t_camera(dt)$/\tpass/' "$G/scripts/act2/ratking_heap.gd" > "$M/scripts/act2/ratking_heap.gd"
printf 'extends RefCounted\nconst RING := [Color.WHITE, Color.WHITE, Color.WHITE, Color.WHITE]\n' > "$M/scripts/touch.gd"
printf 'extends Node2D\nvar world := Vector2(900, 900)\nvar _cam = null\nfunc kick(_x) -> void: pass\n' > "$M/hero.gd"
cat > "$M/main.gd" <<'GD'
extends Node2D
const Heap := preload("res://scripts/act2/ratking_heap.gd")
func _ready() -> void:
	get_viewport().transparent_bg = true
	RenderingServer.set_default_clear_color(Color(0, 0, 0, 0))
	var at := Vector2(20, 20)
	var root := Node2D.new()
	root.position = Vector2(250, 260) - preload("res://scripts/iso.gd").to_screen(at.x, at.y)
	add_child(root)
	var low := Node2D.new()
	root.add_child(low)
	var stands := Node2D.new()
	stands.y_sort_enabled = true
	root.add_child(stands)
	var hero = load("res://hero.gd").new()
	root.add_child(hero)
	hero.position = Vector2(-90000, 90000)
	var h = Heap.new()
	h.hero = hero
	Heap.load_all()
	low.add_child(h)
	h.make(stands, h, at, PI / 4.0)
	h.settle()
	for r in h.rats:
		r.pos = h._to_world(h.seat(r.slot, h.rats.size())["p"])
	h.king.pos = h.knot_seat() + Vector3(0, 0, 0.8)
	for i in 60:
		await get_tree().process_frame
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("res://king.png")
	get_tree().quit()
GD
printf '[gd_scene load_steps=2 format=3]\n[ext_resource type="Script" path="res://main.gd" id="1"]\n[node name="Main" type="Node2D"]\nscript = ExtResource("1")\n' > "$M/main.tscn"
printf 'config_version=5\n[application]\nconfig/name="still"\nrun/main_scene="res://main.tscn"\n[display]\nwindow/size/viewport_width=500\nwindow/size/viewport_height=400\nwindow/per_pixel_transparency/allowed=true\n[rendering]\nrenderer/rendering_method="gl_compatibility"\ntextures/canvas_textures/default_texture_filter=0\n' > "$M/project.godot"
cd "$M"; timeout 50 godot --headless --path . --import > import.log 2>&1; timeout 60 xvfb-run -a godot --path . --rendering-driver opengl3 --fixed-fps 30 > run.log 2>&1
cp king.png "$OUT"; rm -rf "$M"
