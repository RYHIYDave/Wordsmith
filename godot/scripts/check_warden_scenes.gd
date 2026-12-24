## THE WARDEN'S FIGHT, DRAWN (src/art/warden_prison.ts): pictures of moments nothing plays yet, laid out in his own hall in the running game.
## `--only=wardenscenes --prisonanew=1 --shots=<dir> --phone=1266x585 --touch=1`; `WS_WA_POSES`: the folder of the pictures (tools/warden_prison_look.ts);
## `WS_WA_SCENES`: a file, a list of scenes: {"name", "him": [picture, x, y], "hero": [x, y, face x, face y, list, n], "props": [[picture, x, y, z]],
## "red": [x0, y0, x1, y1, points' size], "warm": [[x, y, reach, strength]], "cam": [x, y, zoom, up], "dark": 0..1, "cells": 0..1}; places in tiles from
## the hall's top corner. "@skeleton:<list>:<n>:<face x>:<face y>": that figure's own picture.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Hall := preload("res://scripts/act1/warden2_hall.gd")

var M
var o := Vector2.ZERO
var dir := ""
var bones: Material


func _wait(h, secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life


## The hero's half gone red: the joints between its stones burn, and over it lie the shadows of the points that will come down.
class Red extends Node2D:
	var r := []
	var c := Vector2.ZERO
	var k := 1.0

	func _j(a: Vector2, b: Vector2, seed: float) -> void:
		var p := Iso.to_screen(c.x + a.x, c.y + a.y)
		var q := Iso.to_screen(c.x + b.x, c.y + b.y)
		var h := fposmod(sin(seed * 12.9898) * 43758.5453, 1.0)
		if h < 0.1:
			return
		draw_line(p, q, Color("#8c0f3c"), 6.0)
		draw_line(p, q, Color("#ff3f6a") if h < 0.6 else Color("#e02050"), 3.0)
		if h > 0.45:
			draw_line(p.lerp(q, 0.2), p.lerp(q, 0.7), Color("#ffb0b8"), 1.5)

	func _q(a: Vector2, b: Vector2, col: Color) -> void:
		var pts := PackedVector2Array()
		for q in [a, Vector2(b.x, a.y), b, Vector2(a.x, b.y)]:
			pts.append(Iso.to_screen(c.x + q.x, c.y + q.y))
		draw_colored_polygon(pts, col)

	func _draw() -> void:
		var v := float(r[4])
		_q(Vector2(r[0], r[1]), Vector2(r[2], r[3]), Color(0.7, 0.04, 0.16, 0.34))
		# (the frame's own shadow, and in each of its corners a point's, square as the iron is)
		if v > 0.0:
			var dark := Color(0.04, 0.02, 0.12, 0.35 + 0.35 * v)
			for y in range(int(r[1]), int(r[3])):
				_q(Vector2(r[0], y + 0.5 - 0.07), Vector2(r[2], y + 0.5 + 0.07), Color(dark, 0.3))
				for x in range(int(r[0]), int(r[2])):
					var w := 0.36 * v
					_q(Vector2(x + 0.5 - w, y + 0.5 - w), Vector2(x + 0.5 + w, y + 0.5 + w), dark)
		# (the paving's own rows, a stone a tile, every other row half a stone on)
		for y in range(int(r[1]), int(r[3]) + 1):
			for x in range(int(r[0]), int(r[2])):
				_j(Vector2(x, y), Vector2(x + 1, y), x * 7.1 + y * 3.3)
				if y < int(r[3]):
					var s := 0.5 if y % 2 else 0.0
					_j(Vector2(x + s, y), Vector2(x + s, y + 1), x * 2.7 + y * 9.1 + 0.5)


## The hall's floor sunk into the dark (his lantern and the torches have it then); or a shadow lying across it.
class Veil extends Node2D:
	var pts := PackedVector2Array()
	var col := Color(0.05, 0.05, 0.24, 0.5)

	func _draw() -> void:
		draw_colored_polygon(pts, col)


## Warm light on the floor, in steps, brightest under the lantern.
class Warm extends Node2D:
	var reach := 100.0
	var strong := 0.5
	var col := Color(0.95, 0.5, 0.16)

	func _init() -> void:
		var m := CanvasItemMaterial.new()
		m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
		material = m

	func _draw() -> void:
		for i in 6:
			var w := reach * (1.0 - i * 0.155)
			var P := PackedVector2Array()
			for j in 40:
				var a := j * TAU / 40.0
				var n := 1.0 + 0.04 * sin(j * 2.3 + i)
				P.append((Vector2(cos(a) * w * n, sin(a) * w * 0.5 * n) / 2.0).floor() * 2.0)
			draw_colored_polygon(P, Color(col, strong * 0.17))


func run(main, h, to: String) -> void:
	M = main
	dir = to
	h.unhurt = true
	h.walked = 1e6
	M.loot.taught = true
	M.loot.ring_lit = true
	preload("res://scripts/boss_cine.gd").BOSS_INTROS = false
	M.way_depth = 1
	await M.go_to("floor1", "down")
	while M._going:
		await M.get_tree().process_frame
	await _wait(h, 0.8)
	if M.sight != null:
		M.sight.see_all()
	var fig = null
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and fig == null and m.art != null and m.art.name.begins_with("skeleton"):
			fig = m.art
			bones = m._sprite.material
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	if fig == null:
		fig = load("res://scripts/baked_figure.gd").new(M._monsters._figures_dir, "skeleton", M._monsters._info)
	var room: Array = Hall.plan()["room"]
	o = Vector2(room[0], room[1])
	print("WARDENSCENES his hall ", room)
	var laid: Dictionary = Hall.lay(M._monsters)
	if laid.has("doors"):
		for d in laid["doors"]:
			var w := Iso.to_world(d.position) - o
			print("WARDENSCENES cell at ", w, " way ", d.way)
	var cam := Camera2D.new()
	M.look.add_child(cam)
	cam.make_current()
	M._hud.visible = false
	if M._mini != null:
		M._mini.visible = false
	for q in JSON.parse_string(FileAccess.get_file_as_string(OS.get_environment("WS_WA_SCENES"))):
		var made: Array = []
		var hq: Array = q["hero"]
		h.visible = hq.size() > 0
		if hq.size() > 0:
			h.world = o + Vector2(hq[0], hq[1])
			h.face = Vector2(hq[2], hq[3]).normalized()
			h._turn(h.face)
			h._place()
		await _wait(h, 0.35)
		h.set_process(false)
		h.set_physics_process(false)
		if hq.size() > 4:
			h._list = int(hq[4])
			h._t = float(hq[5]) / h.RUN_FPS
			h._show()
		for v in [[0.0, 0.0, float(room[2]), float(room[3]), float(q.get("dark", 0.0))]] + q.get("shades", []):
			var veil := Veil.new()
			for c in [Vector2(v[0], v[1]), Vector2(v[2], v[1]), Vector2(v[2], v[3]), Vector2(v[0], v[3])]:
				veil.pts.append(Iso.to_screen(o.x + c.x, o.y + c.y))
			veil.col.a = float(v[4])
			M.look.flat_layer.add_child(veil)
			made.append(veil)
		if q.has("red"):
			var red := Red.new()
			red.r = q["red"]
			red.c = o
			M.look.flat_layer.add_child(red)
			made.append(red)
		for w in q.get("warm", []):
			var l := Warm.new()
			l.position = Iso.to_screen(o.x + w[0], o.y + w[1])
			l.reach = w[2]
			l.strong = w[3]
			if w.size() > 4:
				l.col = Color(str(w[4]))
			M.look.flat_layer.add_child(l)
			made.append(l)
		if q.has("him"):
			made.append(_put(fig, [q["him"][0], q["him"][1], q["him"][2], 0, 280, 330]))
		for p in q.get("props", []):
			made.append(_put(fig, p))
		for d in laid.get("doors", []):
			d.open = float(q.get("cells", 0.0))
			if q.has("cell") and (Iso.to_world(d.position) - o).distance_to(Vector2(q["cell"][0], q["cell"][1])) < 0.6:
				d.open = float(q["cell"][2])
			d.queue_redraw()
			if d.has_method("again"):
				d.again()
		cam.zoom = Vector2.ONE * float(q["cam"][2])
		cam.position = Iso.to_screen(o.x + q["cam"][0], o.y + q["cam"][1]) + Vector2(0, -float(q["cam"][3]))
		cam.reset_smoothing()
		for i in 4:
			await M.get_tree().process_frame
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, q["name"]])
		h.set_process(true)
		h.set_physics_process(true)
		for n in made:
			n.queue_free()
	print("WARDENSCENES DONE")


func _put(fig, p: Array) -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	s.position = Iso.to_screen(o.x + p[1], o.y + p[2])
	if str(p[0]).begins_with("@"):
		var a: PackedStringArray = str(p[0]).substr(1).split(":")
		var f: Dictionary = fig.frame(float(a[3]), float(a[4]), a[1], int(a[2]))
		s.texture = f["tex"]
		s.material = bones
		s.offset = f["offset"]
		s.flip_h = bool(f.get("flip", false))
		s.scale = Vector2.ONE * float(f.get("scale", 1.0))
	else:
		s.texture = ImageTexture.create_from_image(Image.load_from_file(OS.get_environment("WS_WA_POSES") + "/%s.png" % p[0]))
		s.offset = -Vector2(p[4] if p.size() > 4 else 210, p[5] if p.size() > 5 else 340)
	s.offset.y -= float(p[3]) / s.scale.y
	M._monsters.stands.add_child(s)
	return s
