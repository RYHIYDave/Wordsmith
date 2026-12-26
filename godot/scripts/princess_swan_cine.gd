## THE PRINCESS'S ENTRANCE ANEW (floor 16), for boss_cine.gd: THE LARGEST HEAP. Behind PRINCESS_INTRO (off: `--princessintro=1`), in the shirt scene's place where her fight
## anew is on (boss_cines/princess.gd `instead`). Without a word; the eleven's one hiss is the only great sound.
##   ELEVEN WHITE HEAPS ASLEEP on the moonlit lawn, a far larger one in the middle: a swan, but too big. The hero walks in between them (`meet`, `walk`).
##   ONE NECK GOES UP, then another, all on him. The largest does not stir. THEN IT OPENS, wing upon wing, and she stands up out of it, A FINGER ON HER LIPS.
##   They hiss, all together. AND UP THEY GO, wings the whole picture; behind them the heap is gone, and her ring closes round her.
## The eleven are her fight's own birds (act3/pswan.gd "bed"), so nothing is changed for something else as the fight begins. The heap, she in it and the great wings near the eye:
## princess_heap (art/princess_heap.ts; tools/princess_fight_bake.ts scene), let go of with the scene.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")
const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const PrincessAnew := preload("res://scripts/princess_anew.gd")
const DIR := "res://assets/monsters"
const FIG := "princess_heap"
## (seconds from the hero's coming)
const WAKE := 2.1
const OPEN := 4.25
const STAND := 4.75
const LIPS := 5.95
const HISS := 6.0
const UP := 7.05
const COVER := 7.62
const RING := 7.75
const LONG := 9.4
## (where the hero stops, tiles from the middle; where the eleven lie, picture pixels from it, and the way each lies, degrees on the floor)
const MARK := Vector2(3.15, 0.0)
const LIE := [[-150, -57, 0], [-54, -84, 95], [74, -80, 140], [170, -48, 200], [-201, 5, -40], [204, -2, 60], [-146, 63, 110], [-58, 90, 10], [30, 100, 230], [212, 48, 150], [-244, -40, 45]]

const ENTRANCE := {
	"at_once": true, "no_line": true, "no_roar": true, "no_ring": true, "no_shadow": true,
	"wait": {"at": "seat", "clip": "idle"},
	"meet": 8.5,
	"walk": {"to": "mark", "until": 2.5},
	"cam": "cam",
	"long": LONG,
	"breath": 1.2,
	"zoom": 1.0, "ease": 7.0,
	"light": {"r": 230.0, "a": 1.0, "up": 20.0, "pool": "#8a96d8", "pool_a": 0.0, "pool_r": 60.0},
	"beats": [
		{"t": WAKE, "do": "own", "fn": "cry", "name": "pswan_neck"},
		{"t": OPEN, "do": "own", "fn": "cry", "name": "pswan_open"},
		{"t": UP - 1.1, "do": "own", "fn": "cry", "name": "pswan_all"},
		{"t": UP, "do": "own", "fn": "cry", "name": "pswan_allup"},
		{"t": UP + 0.12, "do": "kick", "n": 3.0},
		{"t": COVER, "do": "kick", "n": 5.0},
		{"t": COVER + 0.15, "do": "name", "secs": 2.0, "at": 0.84},
	],
}


static func scene_of(m):
	return m.h2.scene if m != null and m.h2 != null and m.h2.get("scene") != null and is_instance_valid(m.h2.scene) else null


static func mark(c) -> Vector2:
	return c.m.world + MARK


static func cry(c, b) -> void:
	c.m.h2.cry(c.m, str(b["name"]))


static func seat(m) -> Dictionary:
	if m.mgr == null or m.mgr.main == null or m.mgr.main.look == null or scene_of(m) != null:
		return {}
	var sc := Scene.new()
	sc.m = m
	sc.look = m.mgr.main.look
	# (on her lawn painted anew she lies nearer the water)
	if m.h2.by_day():
		m.world += Vector2(-1.5, -3.0)
		sc.at = Iso.to_screen(m.world.x, m.world.y) - Vector2(0, float(m.mgr.map.lift_at(m.world.x, m.world.y)))
	sc.home = m.world
	sc.at = Iso.to_screen(m.world.x, m.world.y) - Vector2(0, float(m.mgr.map.lift_at(m.world.x, m.world.y)))
	m.h2.scene = sc
	m.mgr.add_child(sc)
	return {"at": m.world, "face": MARK.normalized()}


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## THE CAMERA: all of them and the hero among them; slowly in on the heap as it opens, near as she holds her finger up; back for the wings.
static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	if sc == null:
		return {}
	var t: float = c.t
	var k := minf(V.x / 1266.0, V.y / 585.0)
	var a := _e(OPEN - 0.5, STAND + 0.5, t)
	var b := _e(STAND + 0.3, LIPS + 0.1, t)
	var at: Vector2 = (sc.at + Vector2(6, -6)).lerp(sc.at + Vector2(30, -25), a).lerp(sc.at + Vector2(30, -30), b)
	var z := lerpf(lerpf(2.0, 2.7, a), 3.0, b) + 0.12 * clampf((t - LIPS) / 1.0, 0.0, 1.0)
	var o := _e(UP, COVER, t)
	return {"at": at.lerp(sc.at + Vector2(8, -22), o), "zoom": lerpf(lerpf(z, 2.0, o), 1.6, _e(COVER + 0.6, LONG, t)) * k}


class Scene extends Node:
	const NIGHT := Color(0.34, 0.39, 0.60)
	const DUSK := Color(0.55, 0.54, 0.62)
	const WHITE := Color(0.86, 0.87, 0.94)
	## [picture, when from their going up, how long, from where to where (1: the picture's half width and height), how big from, to]
	const BY := [[0, 0.02, 0.8, -1.6, 0.9, 1.5, -1.1, 0.9, 0.9], [1, 0.08, 0.8, 1.6, 1.0, -1.5, -1.2, 0.95, 0.95], [2, 0.16, 0.7, 1.5, -0.9, -1.4, 0.9, 0.8, 1.1], [0, 0.2, 0.7, -1.6, 0.2, 1.6, -1.4, 0.8, 0.8],
		[1, 0.25, 0.7, 1.7, 0.4, -1.5, -1.3, 0.85, 0.85], [3, 0.26, 0.62, 0.15, -1.5, -0.05, 1.7, 0.8, 1.9], [0, 0.3, 0.66, -1.4, 1.5, 1.4, -0.5, 1.2, 1.2], [1, 0.34, 0.66, 1.4, 1.6, -1.4, -0.4, 1.25, 1.25],
		[3, 0.38, 0.5, -0.5, -1.4, -0.7, 1.8, 1.0, 2.4], [2, 0.4, 0.6, 1.4, -0.2, -1.4, 1.4, 1.2, 1.5]]
	const SHUT := [[0, -0.2, 0.42, -0.9, 1.0, 0.7, -0.5, 2.6], [1, -0.17, 0.42, 0.9, 1.1, -0.7, -0.4, 2.6], [3, -0.12, 0.36, 0.0, -0.8, 0.0, 1.4, 3.0], [2, -0.19, 0.4, 0.9, -0.7, -0.6, 0.6, 2.8], [0, -0.16, 0.4, -0.7, 0.1, 0.8, -1.0, 2.4], [1, -0.14, 0.4, 0.6, 0.9, -0.5, 0.0, 2.8]]
	var m
	var look
	var at: Vector2
	## (where she lies: nothing moves her from it, no bird and no hero who comes near)
	var home: Vector2
	var day := false
	var data := {}
	var _asked := false
	var _pics := {}
	var _night: Sprite2D
	var _pool: Sprite2D
	var _shade: Sprite2D
	var _heap: Array = []
	var _her: Sprite2D
	var _layer: CanvasLayer
	var _by: Array = []
	var _shut: Array = []
	var _white: ColorRect
	var _bedded := false
	var _said := {}
	var t := -1.0

	func _ready() -> void:
		process_priority = 50
		var info: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [DIR, FIG]))
		var lists: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("%s/%s_lists.json" % [DIR, FIG]))[FIG]
		data = info
		for i in range(0, (info["at"] as Array).size(), 4):
			_pics["%s%d" % [lists["lists"][int(info["at"][i + 1])]["name"], int(info["at"][i + 2])] if not str(lists["lists"][int(info["at"][i + 1])]["name"]).begins_with("by") else "%s_%d" % [lists["lists"][int(info["at"][i + 1])]["name"], int(info["at"][i + 2])]] = int(info["at"][i + 3])
		for f in info["sheets"]:
			ResourceLoader.load_threaded_request("%s/%s" % [DIR, f])
		_light_down()

	func _sheet(i: int):
		return ResourceLoader.load_threaded_get("%s/%s" % [DIR, data["sheets"][i]]) if not _held.has(i) else _held[i]

	var _held := {}

	func show_pic(s: Sprite2D, name: String) -> void:
		if s.get_meta("tag", "") == name or not _pics.has(name):
			return
		s.set_meta("tag", name)
		var f: Array = data["frames"][_pics[name]]
		var p: Dictionary = data["parts"][int(f[5])]
		if not _held.has(int(f[0])):
			_held[int(f[0])] = _sheet(int(f[0]))
		var tex := AtlasTexture.new()
		tex.atlas = _held[int(f[0])]
		tex.region = Rect2(f[1], f[2], f[3], f[4])
		s.material = PrincessAnew.ink(FIG)
		Ink.wear(s, tex)
		s.centered = false
		s.offset = -Vector2(p["ax"], p["ay"]) * float(p["density"])
		s.scale = Vector2.ONE * 2.0 / float(p["density"])

	func put(layer: Node, name: String, where: Vector2) -> Sprite2D:
		var s := Sprite2D.new()
		s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		show_pic(s, name)
		s.position = where
		layer.add_child(s)
		return s

	## (`wide`: that many times as far out in as fine a grain; the offsets then count from there)
	func _round(cols: Array, offs: Array, big: Vector2, mode: int, wide := 1) -> Sprite2D:
		var g := GradientTexture2D.new()
		g.fill = GradientTexture2D.FILL_RADIAL
		g.fill_from = Vector2(0.5, 0.5)
		g.fill_to = Vector2(1.0, 0.5)
		g.width = 192 * wide
		g.height = 96 * wide
		g.gradient = Gradient.new()
		g.gradient.colors = PackedColorArray(cols)
		g.gradient.offsets = PackedFloat32Array(offs)
		var s := Sprite2D.new()
		s.texture = g
		s.scale = big
		s.position = at
		var mat := CanvasItemMaterial.new()
		mat.blend_mode = mode as CanvasItemMaterial.BlendMode
		s.material = mat
		look.flat_layer.add_child(s)
		return s

	## THE MOON: the lawn put down to a deep blue, one pale pool of light with all of them in it.
	## (dark as far out as her entrance shows, then soft out to nothing: she waits in it, and a square rim of it was seen from the way)
	func _light_down() -> void:
		# (HER LAWN PAINTED ANEW, floor 16 in places_anew.gd, is in the first gold of the morning: no moon there; the edges a little darker, the middle a breath of gold)
		day = load("res://scripts/places_anew.gd").ON.has(16)
		if day:
			_night = _round([Color.WHITE, Color(0.96, 0.95, 0.94), DUSK, DUSK, Color.WHITE], [0.0, 0.07, 0.20, 0.56, 1.0], Vector2(9, 9), CanvasItemMaterial.BLEND_MODE_MUL, 2)
			_pool = _round([Color(0.12, 0.09, 0.03), Color(0.08, 0.06, 0.02), Color(0.02, 0.015, 0.0), Color(0, 0, 0)], [0.0, 0.4, 0.75, 1.0], Vector2(2.6, 2.6), CanvasItemMaterial.BLEND_MODE_ADD)
			# (the place's own blue, as every shadow on that lawn: a hard edge, thrown a little to the lower left)
			_shade = _round([Color(0.10, 0.14, 0.27, 0.92), Color(0.10, 0.14, 0.27, 0.92), Color(0.10, 0.14, 0.27, 0.0)], [0.0, 0.8, 0.81], Vector2(0.66, 0.6), CanvasItemMaterial.BLEND_MODE_MIX)
			_shade.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			_shade.position = at + Vector2(-18, 9)
			return
		_night = _round([Color.WHITE, Color(0.84, 0.88, 1.0), NIGHT, NIGHT, Color.WHITE], [0.0, 0.06, 0.17, 0.56, 1.0], Vector2(9, 9), CanvasItemMaterial.BLEND_MODE_MUL, 2)
		_pool = _round([Color(0.26, 0.31, 0.42), Color(0.2, 0.25, 0.36), Color(0.07, 0.09, 0.15), Color(0, 0, 0)], [0.0, 0.45, 0.76, 1.0], Vector2(2.5, 2.5), CanvasItemMaterial.BLEND_MODE_ADD)
		_shade = _round([Color(0.02, 0.02, 0.08, 0.7), Color(0.02, 0.02, 0.08, 0.5), Color(0.02, 0.02, 0.08, 0.0)], [0.0, 0.6, 1.0], Vector2(0.78, 0.72), CanvasItemMaterial.BLEND_MODE_MIX)

	func _process(dt: float) -> void:
		if not is_instance_valid(m) or m.dead:
			_clear()
			return
		var c = m.cine
		if c == null or c.t >= LONG - 0.001:
			_clear()
			return
		var B = m.h2
		t = -1.0 if c.waiting else c.t
		if B.a1.is_empty():
			B.spawned(m)
		B.me = m
		if not _bedded and m.is_inside_tree():
			B._call(m)
			if B.flock.size() == B.N:
				_bedded = true
				B._plan("bed")
				for s in B.birds():
					var L: Array = LIE[s.h2.slot]
					# (none in the water, nor on a wall: drawn in till it lies on the grass)
					var off := Iso.to_world(Vector2(L[0], L[1]))
					var k := 1.0
					while k > 0.55 and not m.mgr.map.fits(m.world.x + off.x * k, m.world.y + off.y * k, 0.45):
						k -= 0.05
					s.h2.order("bed", {"at": m.world + off * k, "face": Vector2.from_angle(deg_to_rad(float(L[2])))})
				_heap = [put(look.stands, "heapB0", at + Vector2(0, -0.4)), put(look.stands, "heapF0", at + Vector2(0, 0.4))]
				_her = put(look.stands, "stand0", at)
				_her.visible = false
		if not _bedded:
			return
		if not c.waiting:
			for s in B.birds():
				s.cine = c
		if t >= 0.0 and t < 0.5:
			# (her vines' great rustle, which her fight opens with: not now)
			for p in m.mgr.sfx._voices:
				if p.playing and p.stream != null and str(p.stream.resource_path).contains("princess_roar"):
					p.stop()
		m.world = home
		_birds()
		_open()
		if t >= UP:
			_storm()
		var b := _e(COVER - 0.02, COVER + 0.06, t) * 0.8 + 0.2 * _e(COVER + 0.3, LONG - 0.1, t)
		if b > 0.0:
			var g: Gradient = (_night.texture as GradientTexture2D).gradient
			if day:
				# (softly back to the morning, over the whole of what is left)
				b = _e(COVER - 0.1, LONG - 0.1, t)
				g.colors = PackedColorArray([Color.WHITE, Color(0.96, 0.95, 0.94).lerp(Color.WHITE, b), DUSK.lerp(Color.WHITE, b), DUSK.lerp(Color.WHITE, b), Color.WHITE])
				_pool.modulate = Color(1.0 - b, 1.0 - b, 1.0 - b)
				return
			g.colors = PackedColorArray([Color.WHITE, Color(0.84, 0.88, 1.0).lerp(Color.WHITE, b), NIGHT.lerp(Color.WHITE, b), NIGHT.lerp(Color.WHITE, b), Color.WHITE])
			_pool.modulate = Color(1.0 - b, 1.0 - b, 1.0 - b)

	func once(what: String, when: float) -> bool:
		if t < when or _said.has(what):
			return false
		_said[what] = true
		return true

	func _birds() -> void:
		var B = m.h2
		var him: Vector2 = m.world + MARK
		if once("wake", WAKE):
			# (the one nearest him first, and so round to the furthest, no two at once)
			var l: Array = B.birds()
			l.sort_custom(func(a, b): return a.world.distance_to(him) < b.world.distance_to(him))
			for k in l.size():
				l[k].h2.order("wake", {"at": l[k].world, "face": l[k].face, "late": 0.13 * k + (0.12 if k > 0 else 0.0) + 0.05 * (k % 3), "him": him})
		if once("hiss", HISS):
			for s in B.birds():
				s.h2.order("hissing", {"at": s.world, "him": him})
		if once("up", UP):
			for s in B.birds():
				s.h2.order("off", {"way": (s.world - m.world).normalized(), "wait": 0.04 * (s.h2.slot % 4)})
			B.fx.burst(m.world, 40, 2.4)
		if once("ring", RING):
			for s in B.birds():
				s.h2.order("away")
			B._home()

	## The heap, and she in it.
	func _open() -> void:
		if t < COVER:
			var i := clampi(floori((t - OPEN) * 10.0), 0, 14)
			show_pic(_heap[0], "heapB%d" % i)
			show_pic(_heap[1], "heapF%d" % i)
			_her.visible = t >= STAND
			if _her.visible:
				show_pic(_her, "stand%d" % clampi(floori((t - STAND) * 15.0), 0, 21))
			var o := _e(OPEN, OPEN + 1.4, t)
			_shade.scale = Vector2(0.66, 0.6).lerp(Vector2(1.14, 0.98), _e(OPEN + 0.45, OPEN + 1.5, t)) if day else Vector2(0.78, 0.72).lerp(Vector2(1.35, 1.1), o)
		else:
			for s in _heap + [_her, _shade]:
				s.visible = false
			if once("feathers", COVER):
				m.h2.fx.burst(m.world, 70, 1.6, 3.2)

	## Whether she herself is not yet to be drawn (act3/princess_fight.gd shown).
	func hides() -> bool:
		return t < COVER

	func _storm() -> void:
		var V: Vector2 = get_viewport().get_visible_rect().size
		var k := V.y / 585.0
		if _layer == null:
			_layer = CanvasLayer.new()
			_layer.layer = 1
			add_child(_layer)
			for e in BY:
				_by.append(put(_layer, "by%d_0" % int(e[0]), Vector2.ZERO))
			_white = ColorRect.new()
			_white.color = WHITE
			_white.set_anchors_preset(Control.PRESET_FULL_RECT)
			_white.mouse_filter = Control.MOUSE_FILTER_IGNORE
			_layer.add_child(_white)
			for e in SHUT:
				_shut.append(put(_layer, "by%d_0" % int(e[0]), Vector2.ZERO))
		for i in BY.size():
			_pass(_by[i], BY[i], t - UP, V, k, i)
		for i in SHUT.size():
			_pass(_shut[i], SHUT[i] + [SHUT[i][7]], t - COVER, V, k, i)
		# (a breath in which there is nothing but white feathers)
		_white.color.a = clampf((t - COVER + 0.07) / 0.05, 0.0, 1.0) * (1.0 - clampf((t - COVER - 0.05) / 0.1, 0.0, 1.0))
		_white.visible = _white.color.a > 0.0

	func _pass(s: Sprite2D, e: Array, u: float, V: Vector2, k: float, i: int) -> void:
		var q: float = (u - float(e[1])) / float(e[2])
		s.visible = q > 0.0 and q < 1.0
		if not s.visible:
			return
		show_pic(s, "by%d_%d" % [int(e[0]), (floori((u + 1.0) / 0.075) + i * 2) % 6])
		s.position = V * 0.5 * (Vector2.ONE + Vector2(lerpf(e[3], e[5], q), lerpf(e[4], e[6], q)))
		s.scale = Vector2.ONE * lerpf(e[7], e[8], q * q) * k
		# (climbing: turned the way it goes; the picture is of one that flies level)
		s.rotation = {0: -0.42, 1: 0.42, 2: 0.12, 3: 0.0}[int(e[0])] + 0.05 * sin(q * 5.0 + i * 2.0)

	static func _e(a: float, b: float, v: float) -> float:
		var u := clampf((v - a) / (b - a), 0.0, 1.0)
		return u * u * (3.0 - 2.0 * u)

	func _clear() -> void:
		if is_instance_valid(m) and m.h2 != null and not m.dead:
			var B = m.h2
			B.scene = null
			for s in B.birds():
				s.cine = null
				if s.h2.doing in ["bed", "wake", "hissing"]:
					s.h2.order("ring")
			if B.plan == "bed":
				B._home()
		for s in _heap + [_her, _night, _pool, _shade]:
			if s != null and is_instance_valid(s):
				s.queue_free()
		_heap = []
		queue_free()
