## FLOOR 2'S WALL CLIMBER, ITS FILMS FOR HIS YES (the Art lane, card draw-a-wall-climbing-cultist-for-floor-2): the climber's
## pictures (assets/monsters/climber8.*, art/wall_cultist.ts, baked by tools/godot_bake_wall_cultist.ts) shown on floor 2 itself, on
## one of its courtyards' walls, as Art means it to be played: nothing of it is in the game yet (Build puts it there, at his yes).
##   xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=climber --shots=<dir> --phone=1266x585 --touch=1
##   (`--part=` drop,drop_third,turning,clips,clips_third: only those)
## The films, each a folder of pictures, 30 a second (made into films by ffmpeg after):
##   climber_drop        the whole of it at the game's speed: up the wall's face hand over hand, over onto its top, turning round,
##                       perched looking down, skittering along the top, the pink mark where it will land as it coils, the leap,
##                       the fall, the hard landing and its dust, the run at the hero, the hook lunge, struck, its death
##   climber_drop_third  the leap to the landing, and the lunge, at a third of the game's speed
##   climber_turning     beside the hero, for its size: standing, then running on the spot, facing each of the eight ways in turn
##   climber_clips       every one of its moves in turn, seen from the front and from the side at once, at the game's speed;
##   climber_clips_third the same at a third of it
## A line a step; its last line begins CLIMBER: and says how many were as they should be.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const R2 := 0.7071067811865476
const WAYS := [Vector2(1, 0), Vector2(R2, R2), Vector2(0, 1), Vector2(-R2, R2), Vector2(-1, 0), Vector2(-R2, -R2), Vector2(0, -1), Vector2(R2, -R2)]
## (the eight ways as they look on the screen, round from facing you)
const ROUND := [1, 2, 3, 4, 5, 6, 7, 0]
const WAY_SAY := ["toward you, to the right", "toward you", "toward you, to the left", "to the left", "away, to the left", "away from you", "away, to the right", "to the right"]
const SCREEN := Vector2(1266, 585)
## (how high floor 2's walls stand, picture pixels: their tops are drawn 148 over their tiles, assets/looks/floor2_tops.json)
const TOP := 148.0
## (the colours of the enemy's warning: pink burning to gold)
const PINK := Color("#ff4f8a")
const GOLD := Color("#ffb070")

var M
var h
var dir := ""
var n := 0
var bad: Array = []
var art
var T := {}
var cam: Camera2D
var layer: CanvasLayer
var title: Label
var sub: Label
var tags: Array = []
var hidden: Array = []
var dust_tex: Texture2D
var dust := {}
var wall := Vector2i(-1, -1)


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("CLIMBER %02d %s: %s" % [n, "ok" if ok else "WRONG", what])


# -------------------------------------------------------------------------------------------------
# THE FIGURE AS A PUPPET: played by the film, not the game's rules

class Puppet extends Node2D:
	const Iso := preload("res://scripts/iso.gd")
	var art
	var world := Vector2.ZERO
	var face := Vector2(1, 0)
	## (how far above the floor it is, picture pixels: a wall's face, its top, in the air; and where its shadow lies)
	var lift := 0.0
	var ground := 0.0
	## (coming up the far side of a wall: what of it is below the wall's top edge hidden, this far down from its node)
	var cut := INF
	var list := "idle"
	var at := 0.0
	var once := false
	var spr := Sprite2D.new()
	var shadow := 9.0
	## (what its picture gives off over the place's dark, its eyes and its rune, as a monster's: monster.gd _draw_lights)
	var glows := Node2D.new()
	var _ls: Array = []
	const Glow := preload("res://scripts/figure_glow.gd")

	func _init(a, w: Vector2, f: Vector2) -> void:
		art = a
		world = w
		face = f
		spr.centered = false
		add_child(spr)
		glows.z_index = 51
		glows.material = Glow.added()
		glows.draw.connect(_draw_glows)
		add_child(glows)

	func _draw_glows() -> void:
		for l in _ls:
			var r: float = float(l["r"]) * 2.0
			var c: Vector2 = spr.position + Vector2(float(l["dx"]), float(l["dy"])) * 2.0
			glows.draw_texture_rect(Glow.tex(), Rect2(c.x - r, c.y - r, r * 2.0, r * 2.0), false, Glow.tint(l))

	func play(l: String, keep := false) -> void:
		if list == l and keep:
			return
		list = l
		at = 0.0
		once = not (l in ["idle", "walk", "climb", "perch", "skitter", "fall"])

	func _process(dt: float) -> void:
		at += dt
		show_now()

	func show_now() -> void:
		position = Iso.to_screen(world.x, world.y)
		spr.position = Vector2(0, -lift)
		var nn: int = art.count(0, list)
		if nn == 0:
			return
		var i := int(at * art.fps(list))
		i = i % nn if not once else mini(i, nn - 1)
		var f: Dictionary = art.frame(face.x, face.y, list, i, true)
		spr.texture = f["tex"]
		spr.offset = f["offset"]
		spr.flip_h = f["flip"]
		spr.scale = Vector2.ONE * float(f["scale"])
		_ls = f.get("lights", [])
		spr.visible = true
		if cut < INF:
			var tex0: AtlasTexture = f["tex"]
			var top_local: float = spr.position.y + spr.offset.y * spr.scale.y
			var reg: Rect2 = tex0.region
			var hgt: float = clampf((cut - top_local) / spr.scale.y, 0.0, reg.size.y)
			if hgt < 1.0:
				spr.visible = false
				_ls = []
			elif hgt < reg.size.y:
				var t2 := AtlasTexture.new()
				t2.atlas = tex0.atlas
				t2.region = Rect2(reg.position, Vector2(reg.size.x, floorf(hgt)))
				spr.texture = t2
				var keep: Array = []
				for l in _ls:
					if spr.position.y + float(l["dy"]) * 2.0 < cut:
						keep.append(l)
				_ls = keep
		glows.queue_redraw()
		queue_redraw()

	func _draw() -> void:
		if shadow <= 0.0:
			return
		# (its shadow where it stands, or on the ground under it as it falls, smaller the higher it is)
		var up: float = maxf(0.0, lift - ground)
		var k: float = clampf(1.0 - up / 90.0, 0.35, 1.0)
		var pts := PackedVector2Array()
		for j in 20:
			var a := TAU * j / 20.0
			pts.append(Vector2(0, -ground) + Vector2(cos(a) * shadow * 2.0 * k, sin(a) * shadow * k))
		draw_colored_polygon(pts, Color(0.02, 0.01, 0.04, 0.45 * k))


## THE WARNING: the pink mark on the floor where it will land, closing in as it coils, pink burning to gold.
class Mark extends Node2D:
	const Iso := preload("res://scripts/iso.gd")
	var world := Vector2.ZERO
	var k := 0.0
	var t := 0.0

	func _process(dt: float) -> void:
		t += dt
		position = Iso.to_screen(world.x, world.y)
		queue_redraw()

	func _draw() -> void:
		var c: Color = Color("#ff4f8a").lerp(Color("#ffb070"), k)
		var r: float = lerpf(1.25, 0.7, k) * 32.0
		var pts := PackedVector2Array()
		for j in 33:
			var a := TAU * j / 32.0
			pts.append(Vector2(cos(a) * r, sin(a) * r * 0.5))
		var fill := pts.duplicate()
		fill.remove_at(32)
		draw_colored_polygon(fill, Color(c, 0.14 + 0.1 * k))
		var pulse: float = 0.75 + 0.25 * sin(t * 18.0)
		draw_polyline(pts, Color(c, pulse), 2.0)
		# (its middle: where it comes down)
		draw_line(Vector2(-6, 0), Vector2(6, 0), Color(c, pulse), 2.0)
		draw_line(Vector2(0, -3), Vector2(0, 3), Color(c, pulse), 2.0)


## THE DUST OF ITS LANDING: Art's film of its own (assets/climber/dust.*), played from the moment it strikes the ground.
class Dust extends Sprite2D:
	const Iso := preload("res://scripts/iso.gd")
	var world := Vector2.ZERO
	var meta := {}
	var t := 0.0
	var sheet: Texture2D

	func _process(dt: float) -> void:
		t += dt
		var i := int(t * float(meta["fps"]))
		if i >= int(meta["frames"]):
			visible = false
			return
		var at := AtlasTexture.new()
		at.atlas = sheet
		at.region = Rect2(i * float(meta["w"]), 0, float(meta["w"]), float(meta["h"]))
		texture = at
		centered = false
		offset = -Vector2(float(meta["ax"]), float(meta["ay"]))
		scale = Vector2.ONE * float(meta["scale"])
		position = Iso.to_screen(world.x, world.y)


# -------------------------------------------------------------------------------------------------

func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	print("FLOOR 2'S WALL CLIMBER (art/wall_cultist.ts, assets/monsters/climber8.*)")
	var lists = JSON.parse_string(FileAccess.get_file_as_string("res://assets/climber/lists.json"))
	art = BakedFigure.new("res://assets/monsters", "climber8", lists)
	var data = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/monsters/climber8.json"))
	T = data["climber"]
	dust = JSON.parse_string(FileAccess.get_file_as_string("res://assets/climber/dust.json"))
	dust_tex = load("res://assets/climber/dust.png")
	var names := ["idle", "walk", "attack", "die", "reel", "climb", "perch", "skitter", "leap", "fall", "land"]
	var all := true
	for l in names:
		for side in 8:
			if art.count(side, l) == 0:
				all = false
	_line(art.sides == 8 and all, "its pictures: %d sides, every one of its %d moves from each" % [art.sides, names.size()])
	await M.go_to("floor2", "start")
	await M._wait(5.0)
	# (the floor's own monsters out of the way: the films are the climber's)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			m.visible = false
			m.queue_free()
	M._monsters.list.clear()
	wall = _find_wall()
	_line(wall.x >= 0, "a courtyard's wall on floor 2 to climb: at %s" % [wall])
	if wall.x < 0:
		print("CLIMBER: %d of %d as they should be; not: %s" % [n - bad.size(), n, str(bad)])
		return
	_setup()
	var parts: String = M._arg("part")
	var want := func(p: String) -> bool: return parts == "" or p in parts.split(",")
	if want.call("drop"):
		await _drop(1.0, "climber_drop", 0.0, 99.0)
	if want.call("drop_third"):
		await _drop(1.0 / 3.0, "climber_drop_third", 5.9, 8.1)
		await _drop(1.0 / 3.0, "climber_lunge_third", 8.85, 10.6)
	if want.call("turning"):
		await _turning()
	if want.call("clips"):
		await _clips(1.0, "climber_clips", "at the game's speed")
	if want.call("clips_third"):
		await _clips(1.0 / 3.0, "climber_clips_third", "at a third of the game's speed")
	_teardown()
	print("CLIMBER: %d of %d as they should be%s" % [n - bad.size(), n, "" if bad.is_empty() else "; not: " + str(bad)])


## A wall of a courtyard near where he comes in, whose top is a wall-walk (its top painted: assets/looks/floor2_tops.json): a straight
## run of it, open courtyard before it. `wall` its front tile; OUT the way into the courtyard, ALONG the way along it, DEEP how many
## tiles thick it is, TOP_AT how high its top is drawn.
var OUT := Vector2(1, 0)
var ALONG := Vector2(0, 1)
var DEEP := 1
var TOP_AT := TOP


func _find_wall() -> Vector2i:
	var map = M.map
	var s0: Vector2 = Vector2(map.start)
	var tops := {}
	var td = JSON.parse_string(FileAccess.get_file_as_string("res://assets/looks/floor2_tops.json"))
	for k in td["pics"].keys():
		var bits: PackedStringArray = str(k).split(" ")
		tops[Vector2i(int(bits[1]), int(bits[2]))] = float(td["pics"][k][5])
	var best := Vector2i(-1, -1)
	var bd := INF
	for ty in range(2, map.h - 8):
		for tx in range(2, map.w - 8):
			var t := Vector2i(tx, ty)
			if map.tile(tx, ty) != FloorMap.WALL:
				continue
			for o in [Vector2i(1, 0), Vector2i(0, 1)]:
				var al := Vector2i(o.y, o.x)
				# (its top a wall-walk: painted here, or on the tile behind)
				var hh := TOP
				for q in [t, t - o]:
					if tops.has(q):
						hh = float(tops[q])
						break
				var ok := true
				for j in range(0, 3):
					var q2: Vector2i = t + al * j
					if map.tile(q2.x, q2.y) != FloorMap.WALL:
						ok = false
				for k in range(1, 8):
					for j in range(-1, 4):
						var q: Vector2i = t + o * k + al * j
						if not map.walkable(q.x, q.y):
							ok = false
				if not ok:
					continue
				var deep := 1
				while deep < 4 and map.tile(t.x - o.x * deep, t.y - o.y * deep) == FloorMap.WALL:
					deep += 1
				# (the castle's outer wall: nothing behind it but the night)
				var bk: Vector2i = t - o * deep
				if map.tile(bk.x, bk.y) != FloorMap.VOID:
					continue
				var dd: float = Vector2(t).distance_to(s0)
				if dd < bd:
					bd = dd
					best = t
					OUT = Vector2(o)
					ALONG = Vector2(al)
					DEEP = deep
					TOP_AT = hh
	return best


# -------------------------------------------------------------------------------------------------
# THE CAMERA AND THE CAPTIONS (the check's own; the game's camera is the hero's and is left as it is)

func _setup() -> void:
	cam = Camera2D.new()
	M._place.add_child(cam)
	for c in M.get_children():
		if c is CanvasLayer and c.visible:
			c.visible = false
			hidden.append(c)
	layer = CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	var back := ColorRect.new()
	back.color = Color(0.02, 0.02, 0.05, 0.72)
	back.size = Vector2(SCREEN.x, 74)
	layer.add_child(back)
	title = Label.new()
	title.position = Vector2(22, 6)
	title.add_theme_font_size_override("font_size", 28)
	title.add_theme_color_override("font_color", Color(1, 1, 1))
	layer.add_child(title)
	sub = Label.new()
	sub.position = Vector2(22, 42)
	sub.add_theme_font_size_override("font_size", 19)
	sub.add_theme_color_override("font_color", Color(0.75, 0.95, 1.0))
	layer.add_child(sub)


func _teardown() -> void:
	_tags([])
	layer.queue_free()
	for c in hidden:
		if is_instance_valid(c):
			c.visible = true
	hidden = []
	h._cam.make_current()
	cam.queue_free()


func _look(w: Vector2, up: float, zoom: float) -> void:
	cam.position = Iso.to_screen(w.x, w.y) - Vector2(0, up)
	cam.zoom = Vector2(zoom, zoom)
	cam.make_current()


func _on_screen(w: Vector2) -> Vector2:
	return (Iso.to_screen(w.x, w.y) - cam.position) * cam.zoom.x + SCREEN / 2.0


func _tags(list: Array) -> void:
	for t in tags:
		t.queue_free()
	tags = []
	for q in list:
		var l := Label.new()
		l.text = q[1]
		l.add_theme_font_size_override("font_size", 19)
		l.add_theme_color_override("font_color", Color(1.0, 0.92, 0.7))
		l.add_theme_color_override("font_outline_color", Color(0, 0, 0))
		l.add_theme_constant_override("outline_size", 6)
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		l.size = Vector2(360, 30)
		l.position = _on_screen(q[0]) + Vector2(-180, 44)
		layer.add_child(l)
		tags.append(l)


func _rec(name: String, frames: int, each := Callable()) -> void:
	DirAccess.make_dir_recursive_absolute("%s/%s" % [dir, name])
	for k in 2:
		await RenderingServer.frame_post_draw
	for i in frames:
		if each.is_valid():
			each.call(i)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/%s/%04d.jpg" % [dir, name, i], 0.92)
	print("  film %s: %d frames" % [name, frames])


func _puppet(at: Vector2, face: Vector2) -> Puppet:
	var p := Puppet.new(art, at, face.normalized())
	M.look.stands.add_child(p)
	p.show_now()
	return p


# -------------------------------------------------------------------------------------------------
# THE DROP: up the wall, along its top, the leap, the landing, the fight; `k` the game's speed, `from`..`to` the stretch of it filmed

func _drop(k: float, name: String, from: float, to: float) -> void:
	var top_h: float = TOP_AT
	var base := Vector2(wall) + Vector2(0.5, 0.5) + ALONG * 0.1
	# (its far edge, where it comes up over it from outside; the courtyard's edge, where it perches)
	var back: Vector2 = base - OUT * (float(DEEP) - 1.0) - OUT * 0.5
	var foot: Vector2 = back - OUT * 0.22
	var top_in: Vector2 = back + OUT * 0.35
	var edge: Vector2 = base + OUT * 0.36
	var edge1: Vector2 = edge + ALONG * 2.6
	var land: Vector2 = base + OUT * 3.1 + ALONG * 2.6
	var hero_at: Vector2 = land + OUT * 3.0 + ALONG * 0.4
	var y0 := 0.0
	var y1 := 2.6
	h.world = hero_at
	h.face = Vector2(-1, 0)
	h.visible = true
	var rise: float = float(T["rise"])
	var t_climb: float = 46.0 / rise
	var t_over: float = t_climb + 0.56
	var t_turn: float = t_over + 0.5
	var t_skit0: float = t_turn + 1.6
	var t_skit1: float = t_skit0 + 2.6 / float(T["skitter"])
	var t_turn2: float = t_skit1 + 0.4
	var t_leap: float = t_turn2
	var t_leave: float = t_leap + float(T["leave"])
	var FALL := 0.68
	var t_land: float = t_leave + FALL
	var t_up: float = t_land + float(T["land_long"])
	var run_to: Vector2 = hero_at - OUT * 0.95 + ALONG * 0.95
	var t_run: float = t_up + run_to.distance_to(land) / float(T["pace"])
	var t_lunge: float = t_run
	var t_after: float = t_lunge + 1.2 + 0.35
	var t_reel: float = t_after
	var t_die: float = t_reel + 0.4
	var t_end: float = t_die + float(T["die"]) + 1.2
	from = minf(from, t_end)
	to = minf(to, t_end)
	var p := _puppet(foot, OUT)
	p.play("climb")
	var state := [""]
	var mark := Mark.new()
	mark.world = land
	mark.visible = false
	M.look.stands.add_child(mark)
	mark.z_index = 0
	var dn := Dust.new()
	dn.meta = dust
	dn.sheet = dust_tex
	dn.world = land
	dn.visible = false
	M.look.stands.add_child(dn)
	dn.z_index = 2
	# (the camera the film's own: close on the climber, following it, easing; the hero coming into it as it runs at him)
	var eye := [Iso.to_screen(foot.x, foot.y) - Vector2(0, 30)]
	var zoom := [3.0]
	var follow := func(k2: float) -> void:
		var want_at: Vector2 = p.position + Vector2(0, -p.lift * 0.75 - 26.0)
		if state[0] in ["turn2", "leap", "fall"]:
			want_at = (p.position + Vector2(0, -p.lift - 30.0) + Iso.to_screen(land.x, land.y)) / 2.0 + Vector2(0, -20.0)
		if state[0] in ["run", "lunge", "reel", "die"]:
			want_at = (p.position + Iso.to_screen(h.world.x, h.world.y)) / 2.0 + Vector2(0, -28.0)
		eye[0] = eye[0].lerp(want_at, k2)
		cam.position = eye[0]
		var zw: float = 2.3 if state[0] in ["turn2", "leap", "fall"] else 3.0
		zoom[0] = lerpf(zoom[0], zw, k2)
		cam.zoom = Vector2(zoom[0], zoom[0])
		cam.make_current()
	var frames := int(ceil((to - from) * 30.0 / k))
	var said := {"over": false, "leave": false, "land": false, "lunge": false, "die": false}
	var phase := func(t: float) -> String:
		if t < t_climb: return "climb"
		if t < t_over: return "over"
		if t < t_turn: return "turn"
		if t < t_skit0: return "perch"
		if t < t_skit1: return "skitter"
		if t < t_turn2: return "turn2"
		if t < t_leave: return "leap"
		if t < t_land: return "fall"
		if t < t_up: return "land"
		if t < t_run: return "run"
		if t < t_after: return "lunge"
		if t < t_die: return "reel"
		return "die"
	# (from where the film begins: the scene as it is then)
	Engine.time_scale = k
	await _rec(name, frames, func(i):
		var t: float = from + float(i) / 30.0 * k
		var ph: String = phase.call(t)
		var fresh: bool = ph != state[0]
		state[0] = ph
		match ph:
			"climb":
				if fresh:
					p.play("climb")
					p.at = t
				p.world = foot
				p.face = OUT
				p.lift = top_h - 48.0 + rise * t
				p.ground = top_h
				p.shadow = 0.0
				p.z_index = 1
				p.cut = (Iso.to_screen(back.x, back.y).y - Iso.to_screen(foot.x, foot.y).y) - top_h
				title.text = "1. IT COMES UP OVER THE WALL"
				sub.text = "climbing the outside, hand over hand: its hooks, then its eyes, over the top"
			"over":
				if fresh:
					p.play("skitter")
				var u: float = (t - t_climb) / (t_over - t_climb)
				p.world = foot.lerp(top_in, u)
				p.face = OUT
				p.cut = INF
				p.shadow = 9.0
				p.lift = top_h
				p.ground = top_h
				title.text = "1. IT COMES UP OVER THE WALL"
				sub.text = "over onto the top"
			"turn":
				if fresh:
					p.play("perch")
				var u: float = (t - t_over) / (t_turn - t_over)
				p.world = top_in.lerp(edge, u)
				p.face = OUT
				p.lift = top_h
				p.ground = top_h
				title.text = "2. PERCHED ON THE TOP"
				sub.text = "to the edge"
			"perch":
				if fresh:
					p.play("perch")
				p.lift = top_h
				p.ground = top_h
				p.z_index = 1
				p.world = edge
				p.face = OUT
				title.text = "2. PERCHED ON THE TOP"
				sub.text = "on all fours at the edge, looking down into the courtyard for you"
			"skitter":
				if fresh:
					p.play("skitter")
				p.lift = top_h
				p.ground = top_h
				p.z_index = 1
				var u: float = (t - t_skit0) / (t_skit1 - t_skit0)
				p.world = edge.lerp(edge1, u)
				p.face = ALONG
				title.text = "3. IT SKITTERS ALONG THE TOP"
				sub.text = "quick and low, on all fours"
			"turn2":
				if fresh:
					p.play("perch")
				p.lift = top_h
				p.ground = top_h
				p.z_index = 1
				var u: float = (t - t_skit1) / (t_turn2 - t_skit1)
				p.world = edge1
				p.face = ALONG.lerp(OUT, u).normalized()
				title.text = "4. THE PINK MARK: WHERE IT WILL LAND"
				sub.text = "it turns to the drop"
				mark.visible = true
				mark.k = 0.0
			"leap":
				if fresh:
					p.play("leap")
					p.at = t - t_leap
				p.lift = top_h
				p.ground = top_h
				p.z_index = 1
				p.world = edge1
				p.face = OUT
				mark.visible = true
				mark.k = clampf((t - t_turn2 + 0.4) / (t_land - t_turn2 + 0.4), 0.0, 1.0)
				title.text = "4. THE PINK MARK: WHERE IT WILL LAND"
				sub.text = "it coils on the edge (the warning), and leaps"
			"fall":
				var u: float = (t - t_leave) / FALL
				if p.list == "leap" and p.at >= float(T["leap"]):
					p.play("fall")
				p.world = edge1.lerp(land, u)
				p.lift = top_h * (1.0 - u * u) + 14.0 * sin(PI * u) * (1.0 - u)
				p.ground = 0.0
				p.z_index = 2
				mark.visible = true
				mark.k = clampf((t - t_turn2 + 0.4) / (t_land - t_turn2 + 0.4), 0.0, 1.0)
				title.text = "5. THE DROP"
				sub.text = "down into the courtyard, its robe and tails streaming up"
			"land":
				if fresh:
					p.play("land")
					p.at = t - t_land
					mark.visible = false
					dn.visible = true
					dn.t = maxf(0.0, t - t_land - float(T["land"]))
				p.world = land
				p.lift = 0.0
				p.ground = 0.0
				p.z_index = 0
				title.text = "5. THE HARD LANDING"
				sub.text = "onto its feet and one fist, the dust bursting out"
			"run":
				if fresh:
					p.play("walk")
				var u: float = (t - t_up) / (t_run - t_up)
				p.world = land.lerp(run_to, u)
				p.face = (run_to - land).normalized()
				title.text = "6. IT COMES FOR YOU"
				sub.text = "quick and low, hunched over its hooks"
			"lunge":
				if fresh:
					p.play("attack")
					p.at = t - t_lunge
				p.world = run_to
				p.face = (hero_at - run_to).normalized()
				h.face = (run_to - hero_at).normalized()
				var a: float = t - t_lunge
				title.text = "7. THE HOOK LUNGE"
				sub.text = "hooks up behind its head, glinting: the warning" if a < float(T["hit"]) - 0.08 else ("raked down through you" if a < float(T["hit"]) + 0.3 else "back into its crouch")
			"reel":
				if fresh:
					p.play("reel")
				title.text = "8. STRUCK"
				sub.text = "jolted back"
			"die":
				if fresh:
					p.play("die")
					p.at = t - t_die
				title.text = "9. ITS DEATH"
				sub.text = "the robe crumples empty, the cowl last"
		if k < 1.0:
			sub.text += "   ·   at a third of the game's speed"
		p.show_now()
		follow.call(1.0 if i == 0 else 0.12 * k + 0.04))
	Engine.time_scale = 1.0
	_line(true, "%s: %d frames, %.1f s of the game" % [name, frames, to - from])
	p.queue_free()
	mark.queue_free()
	dn.queue_free()


# -------------------------------------------------------------------------------------------------
# TURNING ALL EIGHT WAYS, BESIDE THE HERO FOR ITS SIZE

func _turning() -> void:
	var c: Vector2 = Vector2(wall) + Vector2(0.5, 0.5) + OUT * 4.5 + ALONG * 1.2
	h.world = c + Vector2(1.1, -1.1)
	h.face = Vector2(R2, R2)
	h.visible = true
	var p := _puppet(c, WAYS[1])
	p.play("idle")
	_look(c + Vector2(0.55, -0.55), 26.0, 3.6)
	_tags([[c, "the climber"], [h.world, "the hero, for its size"]])
	var each := 30
	var plan: Array = []
	for l in ["idle", "walk"]:
		for j in 8:
			plan.append([l, ROUND[j], j])
	await _rec("climber_turning", plan.size() * each, func(i):
		var q: Array = plan[i / each]
		if i % each == 0:
			p.face = WAYS[q[1]]
			p.play(q[0], true)
		title.text = "THE WALL CLIMBER  ·  %s, facing each way in turn" % ["standing" if q[0] == "idle" else "running on the spot"]
		sub.text = "%d of 8:  facing %s" % [int(q[2]) + 1, WAY_SAY[q[1]]])
	_tags([])
	p.queue_free()
	_line(true, "climber_turning: 16 s, every way standing and running")


# -------------------------------------------------------------------------------------------------
# EVERY MOVE, FROM THE FRONT AND FROM THE SIDE

func _clips(k: float, name: String, say: String) -> void:
	var c: Vector2 = Vector2(wall) + Vector2(0.5, 0.5) + OUT * 4.5 + ALONG * 1.2
	h.visible = false
	h.world = c + Vector2(3.0, 3.0)
	var s := 1.0
	var at_l: Vector2 = c + Vector2(-s, s)
	var at_r: Vector2 = c + Vector2(s, -s)
	var pl := _puppet(at_l, WAYS[1])
	var pr := _puppet(at_r, WAYS[3])
	_look(c, 30.0, 3.2)
	var clips := [["idle", "standing: crouched, its head twitching"], ["walk", "its run (on the spot)"], ["attack", "the hook lunge"],
		["reel", "struck"], ["die", "its death: the robe crumples empty"], ["climb", "climbing a wall's face (on the spot: the game slides it up)"],
		["perch", "perched on a wall's top"], ["skitter", "skittering along a wall's top (on the spot)"], ["leap", "the leap off a wall's top"],
		["fall", "falling (the game brings it down)"], ["land", "the hard landing"]]
	if k < 1.0:
		clips = [["attack", "the hook lunge"], ["reel", "struck"], ["die", "its death: the robe crumples empty"], ["leap", "the leap off a wall's top"],
			["fall", "falling (the game brings it down)"], ["land", "the hard landing"]]
	var frames := 0
	var cut: Array = []
	for q in clips:
		var l: String = q[0]
		var secs: float = art.length(l)
		if l in ["idle", "perch"]:
			secs *= 1.0
		elif l in ["walk", "climb", "skitter", "fall"]:
			secs = ceilf(1.6 / secs) * secs
		else:
			secs += 0.6 if l != "die" else 1.2
		cut.append([frames, q])
		frames += int(ceil(secs * 30.0 / k))
	_tags([[at_l, "seen from the front"], [at_r, "seen from the side"]])
	Engine.time_scale = k
	var now := [0]
	await _rec(name, frames, func(i):
		for j in cut.size():
			if cut[j][0] == i:
				now[0] = j
				for pp in [pl, pr]:
					pp.play(cut[j][1][0])
		var q: Array = cut[now[0]][1]
		var nn: int = art.count(0, q[0])
		var f := int(pl.at * art.fps(q[0]))
		f = f % nn if not pl.once else mini(f, nn - 1)
		title.text = "THE WALL CLIMBER  ·  %s" % q[1]
		sub.text = "%d of %d  ·  %s  ·  picture %d of %d (%d a second)" % [now[0] + 1, cut.size(), say, f + 1, nn, int(art.fps(q[0]))])
	Engine.time_scale = 1.0
	_tags([])
	pl.queue_free()
	pr.queue_free()
	h.visible = true
	_line(true, "%s: %d frames" % [name, frames])
