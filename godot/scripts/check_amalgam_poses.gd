## THE OSSUARY AMALGAMATION'S ENTRANCE, STILLS (a tool: nothing of the game loads it). `--only=amalgamposes --shots=<ABS dir>
## --phone=1266x585 --touch=1`, WS_LAYING=<floor4v4...> for a laying, WS_AMALGAM_STILLS=<dir> the pictures painted by
## tools/amalgam_entrance_stills.ts (not baked into the game). It lays the scene's pictures in its hall as the scene would have them,
## at the scene's own camera and between its bars, and takes: where (its place today, from the gate), empty, pour, crown, down.
## It prints where it lies and what stands between its place and the eye.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const BARS := 0.09
## (where the hero stands as the gate falls, tiles in from its line; where it stands up from there: how far, and how many degrees to the side)
const HERO_IN := 2.4
const FAR := 6.2
## (the first of these with open floor about it and the near walls, those the eye sees over, no nearer than CLEAR)
## (no more than 22: past that its fight shows it from its side, its maw turned from the eye)
const OFFS := [22.0, 14.0, 6.0, 0.0]
const CLEAR := 3.9

var M
var h
var look
var pics := {}
var at := {}
var made: Array = []
var lit: Array = []
var pools: Array = []
var pool: Node2D
## (the scene's pictures again over the place's dark, so strong: its own light on its bones, no pixel of them changed)
var over: Node2D
var own_light := 0.0
var glows: Node2D
var bars: CanvasLayer
var aim := Vector2.ZERO
var zoom := 1.0
var holes: Array = []


func _tex(n: String) -> Texture2D:
	if not pics.has(n):
		pics[n] = ImageTexture.create_from_image(Image.load_from_file(OS.get_environment("WS_AMALGAM_STILLS").path_join(n + ".png")))
	return pics[n]


func _scr(p: Vector2) -> Vector2:
	return Iso.to_screen(p.x, p.y)


## A picture of the scene's at a point of the floor, `up` world units over it.
func _put(n: String, p: Vector2, up := 0.0, a := 1.0, flat := false) -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	s.texture = _tex(n)
	s.offset = -Vector2(at[n][0], at[n][1]) + Vector2(0, -up)
	s.position = _scr(p)
	s.modulate.a = a
	(look.flat_layer if flat else look.stands).add_child(s)
	made.append(s)
	_own_light(s)
	return s


func _own_light(s: Sprite2D) -> void:
	if own_light > 0.0:
		var o := s.duplicate()
		o.modulate.a = s.modulate.a * own_light
		over.add_child(o)
		made.append(o)


func _clear() -> void:
	for s in made:
		if is_instance_valid(s):
			s.queue_free()
	made = []
	lit = []
	pools = []
	holes = []


func _frame() -> void:
	var V: Vector2 = M.get_viewport().get_visible_rect().size
	h.held = 1.0
	h._cam.zoom = Vector2(zoom, zoom)
	h.lean = aim - h.position - Vector2(0, -24)
	for o in holes:
		look.spot(o[0] / 2.0, o[1], o[2])
	if M._hud != null:
		M._hud.card_only = true
		M._hud.card = {}
		M._hud.queue_redraw()
	if M._mini != null:
		M._mini.visible = false
	glows.queue_redraw()
	pool.queue_redraw()
	await M.get_tree().process_frame


func _shot(name: String, dir: String, secs := 0.7) -> void:
	var t := 0.0
	while t < secs:
		await _frame()
		t += M.get_process_delta_time()
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(dir.path_join(name + ".png"))


func _shade(p: Vector2, r: float) -> void:
	var n := Polygon2D.new()
	var pts := PackedVector2Array()
	for i in 14:
		pts.append(Vector2(cos(TAU * i / 14.0) * r, sin(TAU * i / 14.0) * r * 0.5))
	n.polygon = pts
	n.color = Color(0.02, 0.01, 0.05, 0.45)
	n.position = _scr(p)
	look.flat_layer.add_child(n)
	made.append(n)


## Where drifts lie along the walls the eye sees the faces of (the far ones), near the hero, `n` at the most, well apart.
func _along_walls(from: Vector2, n: int, room: Dictionary) -> Array:
	var map = M._doors.map
	var all: Array = []
	for x in range(floori(from.x) - 12, floori(from.x) + 5):
		for y in range(floori(from.y) - 12, floori(from.y) + 5):
			if map.walkable(x, y) and x >= int(room["x"]) and x < int(room["x"]) + int(room["w"]) and y >= int(room["y"]) and y < int(room["y"]) + int(room["h"]) and (not map.walkable(x, y - 1) or not map.walkable(x - 1, y)):
				var p := Vector2(x + 0.5, y + 0.5) + (Vector2(0, 0.35) if not map.walkable(x, y - 1) else Vector2(0.35, 0))
				# (not under the near walls, which are drawn over what lies at their foot)
				if p.distance_to(from) > 3.4 and map.walkable(x + 3, y) and map.walkable(x, y + 3):
					all.append(p)
	all.sort_custom(func(a: Vector2, b: Vector2) -> bool: return a.distance_to(from) < b.distance_to(from))
	var out: Array = []
	for p in all:
		if out.size() < n and out.all(func(q: Vector2) -> bool: return q.distance_to(p) > 2.3):
			out.append(p)
	return out


func _glow(of: Callable) -> Node2D:
	var n := Node2D.new()
	n.material = Glow.added()
	n.draw.connect(func() -> void:
		for l in of.call():
			var r: float = l[1]
			var c := Color(str(l[2]))
			c.a = l[3]
			var k: float = l[4] if (l as Array).size() > 4 else 1.0
			n.draw_texture_rect(Glow.tex(), Rect2(l[0].x - r, l[0].y - r * k, r * 2.0, r * 2.0 * k), false, c))
	return n


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	var Save = load("res://scripts/save.gd")
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", 4))
	M.loot.derive()
	M.hero_mode = "normal"
	M.in_endless = false
	await M.go_to("floor4", "down")
	await M._wait(1.0)
	h.life = h.max_life
	var boss = null
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o.boss and str(o.kind) == "amalgam":
			boss = o
		elif is_instance_valid(o) and not o.boss:
			M._monsters.take_off(o)
	look = M.look
	at = JSON.parse_string(FileAccess.get_file_as_string(OS.get_environment("WS_AMALGAM_STILLS").path_join("stills.json")))
	var map = M._doors.map
	var g := {}
	for d in map.doors:
		if d["kind"] == "bossgate" and map.in_room(map.room(int(d["room"])), boss.world):
			g = d
	var inn := -float(g["out"])
	var mid := float(g["a"]) + (g["tiles"] as Array).size() / 2.0
	var gate := Vector2(mid, float(g["plane"])) if g["alongX"] else Vector2(float(g["plane"]), mid)
	var hero_at := gate + (Vector2(0, inn) if g["alongX"] else Vector2(inn, 0)) * HERO_IN
	var view := "frontL" if g["alongX"] else "front"
	# (it stands up away from the eye's side of the gate, so that the hero is beside it on the screen, a little nearer the eye)
	var here := hero_at
	var off := 0.0
	for o in OFFS:
		off = o
		var a := deg_to_rad(o)
		here = hero_at - (Vector2(cos(a), -sin(a)) if view == "front" else Vector2(-sin(a), cos(a))) * FAR
		if [Vector2(CLEAR, 0), Vector2(0, CLEAR), Vector2(-2, 0), Vector2(0, -2)].all(func(v: Vector2) -> bool: return map.walkable(floori(here.x + v.x), floori(here.y + v.y))):
			break
	var lay: String = str(load("res://scripts/new_floor.gd").pick.values())
	print("AMALGAM %s: it lies at %s, %.1f tiles from the hero at the gate %s; gate alongX %s; the scene's place %s (%.0f degrees to the side), clear %s" % [lay, boss.world, boss.world.distance_to(hero_at), hero_at, g["alongX"], here, off, M._monsters.clear(here.x, here.y, 0.42)])
	# --- what stands between a place and the eye: everything among the figures drawn after it that covers its picture ---
	for w in [["its place today", boss.world], ["the scene's place", here]]:
		var c0 := _scr(w[1])
		var box := Rect2(c0 + Vector2(-200, -330), Vector2(400, 360))
		var n := 0
		var said := {}
		for s in look.stands.get_children():
			if s is Sprite2D and s.visible and s.position.y > c0.y and s.texture != null:
				var sz: Vector2 = (s.region_rect.size if s.region_enabled else s.texture.get_size()) * s.scale
				var r := Rect2(s.position + (s.offset - (sz / s.scale / 2.0 if s.centered else Vector2.ZERO)) * s.scale, sz)
				if r.intersects(box):
					n += 1
					said[str(sz)] = [r.position - c0, r.end - c0]
		print("AMALGAM   %s: %d pictures nearer the eye over its box %s" % [w[0], n, str(said).left(500)])
	over = Node2D.new()
	over.z_index = 51
	over.y_sort_enabled = true
	look.stands.get_parent().add_child(over)
	glows = _glow(func() -> Array: return lit)
	glows.z_index = 51
	look.stands.get_parent().add_child(glows)
	# (the pools on the floor: under every figure, so that no light lies over its bones)
	pool = _glow(func() -> Array: return pools)
	look.flat_layer.add_child(pool)
	h.world = hero_at
	h.face = (here - hero_at).normalized()
	h.unhurt = true
	await M._wait(0.2)
	aim = _scr(boss.world) + Vector2(0, -60)
	await _shot("where", dir, 0.6)
	# (its fight's own picture, before it is taken off the floor: just come down, the slam's frame)
	var face: Vector2 = (hero_at - here).normalized()
	var fr: Dictionary = boss.art.frame(face.x, face.y, "rain", 45, false)
	print("AMALGAM   its fight's picture: scale %s look %s size %s" % [fr["scale"], boss.look, (fr["tex"] as Texture2D).get_size()])
	var k: float = float(fr["scale"]) * float(boss.look)
	M._monsters.take_off(boss)
	var V: Vector2 = M.get_viewport().get_visible_rect().size
	bars = CanvasLayer.new()
	bars.layer = 20
	M.add_child(bars)
	for i in 2:
		var b := ColorRect.new()
		b.color = Color.BLACK
		b.size = Vector2(V.x, roundf(V.y * BARS))
		b.position = Vector2(0, 0 if i == 0 else V.y - b.size.y)
		bars.add_child(b)
	var C := _scr(here)
	var H := _scr(hero_at)
	var side := signf(H.x - C.x)
	await _scenes(dir, here, hero_at, C, H, side, view, fr, k, face)
	print("AMALGAMPOSES: done")


func _scenes(dir: String, here: Vector2, hero_at: Vector2, C: Vector2, H: Vector2, side: float, view: String, fr: Dictionary, k: float, face: Vector2) -> void:
	var map = M._doors.map
	# --- EMPTY: the hall, the drifts of bones along its walls and out where it goes dark, the skull at the hero's feet, its eyes lit ---
	var along := Vector2(0, 1) if view == "front" else Vector2(1, 0)
	var room: Dictionary = {}
	for r in map.rooms:
		if hero_at.x >= r["x"] and hero_at.x < r["x"] + r["w"] and hero_at.y >= r["y"] and hero_at.y < r["y"] + r["h"]:
			room = r
	var L := _along_walls(hero_at, 4, room).filter(func(p: Vector2) -> bool: return p.distance_to(hero_at) < 11.0)
	var out := Vector2(1, 0) if view == "front" else Vector2(0, 1)
	# (and up the hall from the gate, clear of its own wall: not where it will stand, that floor is bare)
	for q in [hero_at - out * 3.2 - along * 4.6, hero_at - out * 7.4 - along * 4.4]:
		if map.walkable(floori(q.x), floori(q.y)) and L.all(func(p: Vector2) -> bool: return p.distance_to(q) > 2.4):
			L.append(q)
	print("AMALGAM   drifts at %s" % [L])
	own_light = 0.0
	for i in L.size():
		_put("%s_%s" % ["drift" if i % 2 == 0 else "drift2", view], L[i])
		holes.append([_scr(L[i]) + Vector2(0, -10), 74.0, 1.0])
	own_light = 0.8
	var sk: Vector2 = hero_at + (here - hero_at).normalized() * 1.25
	_shade(sk, 11.0)
	_put("skull_lit", sk, 6.0)
	var S := _scr(sk) + Vector2(0, -6)
	lit = [[S + Vector2(-2.5, -0.5), 6.0, "#ff4f8a", 1.0], [S + Vector2(4.0, -0.5), 6.0, "#ff4f8a", 1.0], [S, 24.0, "#ff3a78", 0.25]]
	pools = [[S + Vector2(0, 8), 80.0, "#ff3a78", 0.7, 0.5]]
	holes.append([S, 44.0, 1.0])
	zoom = 2.0
	aim = (S + H) / 2.0 + Vector2(-side * 50.0, -44)
	await _shot("empty", dir)
	_clear()
	# --- THE POUR: in rivers over the floor, from every side, to one spot ---
	zoom = 1.5
	own_light = 0.6
	aim = Vector2(C.x * 0.62 + H.x * 0.38, C.y - 62.0)
	_put("pour_" + view, here)
	pools = [[C, 260.0, "#ff3a78", 0.7, 0.5]]
	lit = [[C + Vector2(0, -60), 90.0, "#ff3a78", 0.16]]
	holes = [[C + Vector2(0, -60), 150.0, 1.0], [C + Vector2(0, -130), 110.0, 1.0], [C + Vector2(-150, 0), 110.0, 0.9], [C + Vector2(150, 0), 110.0, 0.9], [C + Vector2(0, 40), 120.0, 0.9]]
	var rng := RandomNumberGenerator.new()
	rng.seed = 5
	var n := 0
	for i in 90:
		var u := (float(i / 6) + rng.randf()) / 15.0
		var d := 1.7 + 5.0 * u
		var a := TAU * (float(i % 6) + 0.35) / 6.0 + (0.5 * u) + rng.randf_range(-0.14, 0.14)
		var o := Vector2(cos(a), sin(a))
		var p := here + o * d
		if not map.walkable(floori(p.x), floori(p.y)) or p.distance_to(hero_at) < 1.5:
			continue
		n += 1
		var kind: String = ["long", "long", "skull", "ribs", "long", "pelvis", "skull", "hand"][(i * 5) % 8]
		var hi := 4.0 + absf(sin(u * 17.0 + i)) * (26.0 - 14.0 * u) + maxf(0.0, 0.3 - u) * 70.0
		_shade(p, 7.0)
		for g in [3, 2, 1]:
			_put("%s_%d" % [kind, (i * 3 + 8 - g) % 8], p + o * 0.17 * g, hi + 1.0 * g, 0.36 / g)
		_put("%s_%d" % [kind, (i * 3) % 8], p, hi)
		if i % 5 == 0 and M._monsters.fx != null:
			M._monsters.fx.smoke(p.x, p.y, 0.4, 2)
	print("AMALGAM   the pour: %d loose bones" % n)
	await _shot("pour", dir, 0.25)
	_clear()
	own_light = 0.8
	# --- THE CROWN: as close as holds the whole of it and the hero under it ---
	var V: Vector2 = M.get_viewport().get_visible_rect().size
	var top := C.y - 312.0
	var foot := maxf(H.y + 12.0, C.y + 50.0)
	zoom = floorf((V.y * (1.0 - 2.0 * BARS) - 12.0) / (foot - top) * 20.0) / 20.0
	aim = Vector2(C.x * 0.66 + H.x * 0.34, (top + foot) / 2.0)
	print("AMALGAM   the crown at zoom %.2f" % zoom)
	_put("crown_" + view, here)
	var maw := C + Vector2(side * 8.0, -118)
	pools = [[C + Vector2(0, 14), 330.0, "#ff3a78", 0.9, 0.5]]
	lit = [[maw, 100.0, "#ff3a78", 0.24], [maw, 34.0, "#ffb070", 0.22]]
	holes = [[C, 180.0, 1.0], [H + Vector2(0, -30), 60.0, 0.6]]
	for q in [Vector2(0, -110), Vector2(-130, -140), Vector2(130, -140), Vector2(-60, -230), Vector2(70, -240), Vector2(-150, -190), Vector2(160, -200)]:
		holes.append([C + q, 120.0, 1.0])
	await _shot("crown", dir)
	_clear()
	# --- DOWN: its fight's own picture ---
	zoom = 1.8
	var s := Sprite2D.new()
	s.centered = false
	s.texture = fr["tex"]
	s.offset = fr["offset"]
	s.scale = Vector2.ONE * k
	s.position = C
	look.stands.add_child(s)
	made.append(s)
	own_light = 0.9
	_own_light(s)
	aim = Vector2(C.x * 0.55 + H.x * 0.45, (C.y + H.y) / 2.0 - 44.0)
	pools = [[C, 220.0, "#ff3a78", 0.8, 0.5]]
	lit = [[C + Vector2(side * 30.0, -14), 60.0, "#ff3a78", 0.2]]
	holes = [[C + Vector2(0, -30), 150.0, 1.0], [C + Vector2(side * 60.0, 0), 110.0, 0.9], [H, 70.0, 0.6]]
	var A = load("res://scripts/amalgam.gd")
	var mid: Vector2 = here + face * float(A.SLAM_RING["ahead"])
	M._monsters.perils.am_ring(mid.x, mid.y, float(A.SLAM_RING["rain"]), A.SLAM_RING)
	var FL = load("res://scripts/fx_looks.gd")
	M._monsters.fx.spray(mid.x, mid.y, 40, PackedColorArray([FL.P["st6"], FL.P["st5"], FL.P["st4"]]), 3.2, 90.0, 2.0)
	M._monsters.fx.smoke(mid.x, mid.y, 1.6, 12)
	await _shot("down", dir, 0.13)
	_clear()
