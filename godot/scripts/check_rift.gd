## THE RIFT'S LOOK (`--only=rift --shots=<ABS dir> [--floor=floor8] [--at=x,y] [--part=find]`,
## WS_LAYING=floor8v3 for the laying `at` was picked on): rift.gd laid in the game, at the phone's
## size and camera, and pictured: 1_shimmer, 2_open, 3_shut, 4_guardian .png. What comes out is the game's own (floor 9's wolves and
## deer, floor 1's skeletons, the brute; the Troll Chieftain for its guardian), made pale. `--part=find`: a small picture of each of
## the floor's rooms (rooms/<n>.png), to choose where.
extends RefCounted

const Rift := preload("res://scripts/rift.gd")
const Iso := preload("res://scripts/iso.gd")

var M
var h
var dir := ""
var recs := {}


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	if "rooms/" in name:
		img.resize(img.get_width() / 3, img.get_height() / 3, Image.INTERPOLATE_BILINEAR)
	img.save_png(dir + "/" + name + ".png")


func _quiet() -> void:
	M.loot.offer = ""
	if M._hud != null:
		M._hud.card = {}
		M._hud.floor_card = {}
	if M.guide != null:
		M.guide._speak = {}


func _clear() -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			m.visible = false
			m.queue_free()
			M._monsters.list.erase(m)


func _put(at: Vector2, face: Vector2) -> void:
	h.world = at
	h.home = at
	h.face = face.normalized()
	h.position = Iso.to_screen(at.x, at.y)


## The kinds of the cold, as other floors lay them.
func _borrow() -> void:
	for f in ["floor1v4", "floor9"]:
		var D: Dictionary = JSON.parse_string(preload("res://scripts/packed.gd").text("res://assets/%s/monsters.json" % f))
		for k in D["defs"]:
			if not M._monsters._defs.has(k):
				M._monsters._defs[k] = D["defs"][k]
		for m in D["monsters"]:
			var kind := str(m["kind"])
			if recs.has(kind):
				continue
			var q: Dictionary = m.duplicate(true)
			for w in ["words", "half", "carries"]:
				q[w] = []
			q["elite"] = false
			q["champion"] = false
			q["rarity"] = null
			q["a1"] = null
			recs[kind] = q


## The Chieftain as the game draws him now (monsters.gd load_floor does the same; call_up_as does not know his redrawn figure).
func _chief() -> void:
	var MM = M._monsters
	var drawn: String = preload("res://scripts/act1/warchief.gd").figure_of("warchief")
	if not MM._info.has(drawn):
		MM._info[drawn] = MM._info["warchief"]
	if not MM._figures.has("warchief"):
		MM._figures["warchief"] = preload("res://scripts/baked_figure.gd").new(MM._figures_dir, drawn, MM._info)


func _call(kind: String, at: Vector2, to: Vector2):
	if not M.map.walkable(floori(at.x), floori(at.y)):
		return null
	var m = M._monsters.call_up_as(recs[kind], at, 9000, to - at)
	if m != null:
		Rift.pale(m)
	return m


## `n` of the horde on their feet in the circle, coming at him.
func _horde(c: Vector2, n: int, near: float, far: float, him: Vector2, rng: RandomNumberGenerator, big := true) -> Array:
	var out: Array = []
	var stood: Array = []
	for i in n * 30:
		if out.size() >= n:
			break
		var a := rng.randf() * TAU
		var at := c + Vector2.from_angle(a) * lerpf(near, far, sqrt(rng.randf()))
		if at.distance_to(him) < 1.5 or stood.any(func(p): return p.distance_to(at) < 0.72):
			continue
		var k := out.size()
		var m = _call("brute" if big and k % 15 == 7 else ("deer" if big and k % 5 == 2 else ("skeleton" if k % 5 == 4 else "wolf")), at, him)
		if m != null:
			out.append(m)
			stood.append(at)
	return out


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	DirAccess.make_dir_recursive_absolute(dir + "/rooms")
	h.unhurt = true
	h.walked = 9999.0
	M.loot.taught = true
	M.loot.ring_lit = true
	M.visit_roll = false
	var where: String = M._arg("floor") if M._arg("floor") != "" else "floor8"
	M.go_to(where, "start")
	await M._wait(3.0)
	M.loot.taught = true
	_quiet()
	_clear()
	if M._arg("part") == "find":
		var i := 0
		for r in M.map.rooms:
			var c := Vector2(int(r["x"]) + int(r["w"]) / 2.0, int(r["y"]) + int(r["h"]) / 2.0)
			_put(c, Vector2(1, 1))
			await M._wait(0.8)
			_quiet()
			await _snap("rooms/%02d_%d_%d" % [i, int(c.x), int(c.y)])
			i += 1
		print("RIFT FIND DONE %d" % i)
		return
	_borrow()
	var q: PackedStringArray = (M._arg("at") if M._arg("at") != "" else "192.5,181.5").split(",")
	var c := Vector2(float(q[0]), float(q[1]))
	var rng := RandomNumberGenerator.new()
	rng.seed = 12
	# 1: the shimmer, he a few steps off it
	_put(c + Vector2(2.2, 1.2), Vector2(-1, -1))
	var rip := Rift.Rip.new()
	rip.position = Iso.to_screen(c.x - 0.6, c.y - 1.4)
	M._monsters.stands.add_child(rip)
	await M._wait(1.6)
	_quiet()
	await _snap("1_shimmer")
	rip.queue_free()
	# 2: torn open round him, the horde at him
	_put(c + Vector2(0.5, 0.5), Vector2(-1, -1))
	await M._wait(0.8)
	var R := Rift.new()
	R.tear(M, c, 6.2)
	_horde(c, 36, 1.6, 6.4, h.world, rng)
	await M._wait(0.4)
	_quiet()
	await _snap("2_open")
	# 3: nearly shut
	_clear()
	R.R = 2.2
	_put(c, Vector2(-1, 0.2))
	await M._wait(0.8)
	_horde(c, 5, 1.7, 2.3, h.world, rng, false)
	await M._wait(0.4)
	_quiet()
	await _snap("3_shut")
	# 4: the guardian
	_clear()
	R.R = 6.2
	_put(c + Vector2(2.7, 0.6), Vector2(-1, 0.3))
	await M._wait(0.8)
	var g := Rift.Rip.new()
	g.tall = 226.0
	g.wide = 200.0
	g.off = 0.0
	g.curl = 44.0
	g.glow = 0.5
	var gp := c + Vector2(-1.9, 1.4)
	g.position = Iso.to_screen(gp.x, gp.y)
	M._monsters.stands.add_child(g)
	_horde(c, 11, 3.0, 5.2, h.world, rng, false)
	_chief()
	var boss = _call("warchief", gp + Vector2(0.4, 0.4), h.world)
	# (his step through the tear, held for the picture: off the floor's list, so that nothing turns him; his own walk's frame)
	if boss != null:
		M._monsters.list.erase(boss)
		boss.face = Vector2(1.0, 0.1).normalized()
		boss._list = "walk"
		boss._anim_t = 3.0 / 12.0
	await M._wait(0.25)
	if boss != null:
		boss._show()
	_quiet()
	await _snap("4_guardian")
	print("RIFT DONE: %d monsters on their feet, %d frames a second here" % [M._monsters.list.size(), Engine.get_frames_per_second()])
