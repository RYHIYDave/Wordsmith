## THE WARDEN PAINTED ANEW, HIS STILLS IN THE RUNNING GAME (src/art/warden_anew.ts). `--only=wardenanew --shots=<dir> --phone=1266x585 --touch=1`,
## his hall with `--prisonanew=1` where that is. `WS_WA_POSES`: the folder of his pictures (tools/warden_anew_look.ts), `WS_WA_LIST`: which of them,
## one picture of the game each; `WS_WA_AT`: where he stands in his hall, tiles from its top corner; the hero `WS_WA_FAR` tiles before him.
## `WS_WA_PROPS`: a file, by a picture's name what stands round him in it: [picture, tiles x, tiles y, 1 if along the floor's own ways, else ahead of
## him and to his left], or ["@skeleton:rise:<n>", ...]: that figure's own picture, the n-th of that list.
## He is the living boss held still, his picture laid on him: the place throws his shadow and its light on him as it does in the fight.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
## (which way he looks on the floor, by the name of his side)
const LOOKS := {"front": Vector2(1, 0), "toward": Vector2(1, 1), "frontL": Vector2(0, 1), "sideL": Vector2(-1, 1), "backL": Vector2(-1, 0), "away": Vector2(-1, -1), "back": Vector2(0, -1), "side": Vector2(1, -1)}


func run(M, h, dir: String) -> void:
	h.unhurt = true
	h.walked = 1e6
	M.loot.taught = true
	M.loot.ring_lit = true
	preload("res://scripts/boss_cine.gd").BOSS_INTROS = false
	M.way_depth = 1
	await M.go_to("floor1", "down")
	while M._going:
		await M.get_tree().process_frame
	await _wait(M, h, 0.8)
	if M.sight != null:
		M.sight.see_all()
	var him = null
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o.kind == "warden":
			him = o
		elif is_instance_valid(o):
			M._monsters.list.erase(o)
			o.queue_free()
	var room: Dictionary = {}
	for r in M.map.rooms:
		if r.get("kind", "") == "boss":
			room = r
	var c := Vector2(room["x"], room["y"])
	var a := OS.get_environment("WS_WA_AT").split(",")
	var at := c + (Vector2(float(a[0]), float(a[1])) if a.size() == 2 else Vector2(room["w"], room["h"]) / 2.0)
	var far := float(OS.get_environment("WS_WA_FAR")) if OS.get_environment("WS_WA_FAR") != "" else 3.2
	print("WARDENANEW his hall ", room, "; he stands at ", at)
	him.set_process(false)
	him.set_physics_process(false)
	him.state = "sleep"
	# (from here nobody draws him or thinks for him but this: his keeper would lay the game's own picture back)
	M._monsters.set_process(false)
	M._monsters.set_physics_process(false)
	var props: Dictionary = {}
	if OS.get_environment("WS_WA_PROPS") != "":
		props = JSON.parse_string(FileAccess.get_file_as_string(OS.get_environment("WS_WA_PROPS")))
	var stood: Array = []
	for n in OS.get_environment("WS_WA_LIST").split(",", false):
		var look: Vector2 = LOOKS[n.get_slice("_", 2)].normalized()
		him.world = at
		him.face = look
		him._place()
		h.world = at + look * far
		h.face = -look
		h._turn(h.face)
		h._place()
		await _wait(M, h, 0.5)
		if M._hud != null:
			M._hud.card = {}
			M._hud.floor_card = {}
		him._said_t = 0.0
		him.queue_redraw()
		var spr: Sprite2D = him._sprite
		spr.texture = ImageTexture.create_from_image(Image.load_from_file(OS.get_environment("WS_WA_POSES") + "/%s.png" % n))
		spr.region_enabled = false
		spr.centered = false
		spr.scale = Vector2.ONE
		spr.flip_h = false
		spr.position = Vector2.ZERO
		spr.offset = -Vector2(280, 330)
		for q in props.get(n, []):
			var w: Vector2 = at + (Vector2(q[1], q[2]) if int(q[3]) == 1 else look * float(q[1]) + Vector2(look.y, -look.x) * float(q[2]))
			var s := Sprite2D.new()
			s.centered = false
			s.position = Iso.to_screen(w.x, w.y)
			if str(q[0]).begins_with("@"):
				var a3: PackedStringArray = str(q[0]).substr(1).split(":")
				var to: Vector2 = (h.world - w).normalized()
				var f: Dictionary = _figure(M, a3[0]).frame(to.x, to.y, a3[1], int(a3[2]))
				s.texture = f["tex"]
				s.offset = f["offset"]
				s.flip_h = bool(f.get("flip", false))
				s.scale = Vector2.ONE * float(f.get("scale", 1.0))
			else:
				s.texture = ImageTexture.create_from_image(Image.load_from_file(OS.get_environment("WS_WA_POSES") + "/%s.png" % q[0]))
				s.offset = -Vector2(280, 330)
			M._monsters.stands.add_child(s)
			stood.append(s)
		await _wait(M, h, 0.25)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, n])
		for s in stood:
			s.queue_free()
		stood.clear()
	print("WARDENANEW DONE")


func _figure(M, name: String):
	for m in M._monsters.list:
		if is_instance_valid(m) and m.art != null and m.art.name.begins_with(name):
			return m.art
	return load("res://scripts/baked_figure.gd").new(M._monsters._figures_dir, name, M._monsters._info)


func _wait(M, h, secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
