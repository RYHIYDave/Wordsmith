## THE PRINCESS'S ENTRANCE (floor 16), for boss_cine.gd: THE SHIRT (its art: src/art/princess_scene.ts, princess_swans.ts, baked by
## tools/bake_princess_entrance.ts). Behind PRINCESS_INTRO, off: `--princessintro=1`. She never makes a sound: no line, no voice.
##   SHE SITS AND KNITS, her back half to us, eleven white heaps lying round her in the grass (`wait`).
##   THE HERO COMES IN between them (`meet`, `walk`): the needles stop; the heaps put up their necks, the nearest first, and look at him.
##   SHE TURNS and holds up what is on her needles to him by its shoulders, a shirt of nettles: it is just his size. One finger on her lips.
##   SHE BITES THE THREAD: the eleven go up all at once; as they clear she hangs in the air, the thread in her hand.
## IT TOUCHES NOBODY. NOW ONLY ITS POSES ARE HERE, each held in turn (STILL): the scene in motion is not made yet.
extends RefCounted

static var PRINCESS_INTRO := false

const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const DIR := "res://assets/monsters"
const NAME := "princess_entrance"

## (when each pose is up, seconds: knitting; the necks up; the shirt held up; the finger on her lips; the storm)
const STILL := [0.0, 2.6, 4.0, 5.4, 6.8]
const OVER := 8.2

const ENTRANCE := {
	"switch": "PRINCESS_INTRO",
	"wait": {"at": "seat", "clip": "idle"},
	"meet": 8.0,
	"walk": {"to": "mark", "until": 1.9},
	"cam": "cam",
	"long": OVER,
	"breath": 1.4,
	"no_ring": true,
	"zoom": 1.0, "ease": 7.0,
	## (the moon on her; no pool of the enemy's fire)
	"light": {"r": 230.0, "a": 1.0, "up": 20.0, "pool": "#8a96d8", "pool_a": 0.0, "pool_r": 60.0},
	"beats": [
		{"t": STILL[2], "do": "clip", "clip": "fit"},
		{"t": STILL[3], "do": "clip", "clip": "hush"},
		{"t": STILL[4], "do": "clip", "clip": "risen"},
		{"t": STILL[4], "do": "name", "secs": 2.4, "at": 0.84},
	],
}


static func scene_of(m):
	return m.get_meta("princess_scene") if m.has_meta("princess_scene") and is_instance_valid(m.get_meta("princess_scene")) else null


## Where the hero stands for it.
static func mark(c) -> Vector2:
	var sc = scene_of(c.m)
	return c.hero.world if sc == null else sc.world + sc.mark


## HER SEAT: where she waits as her fight has her, the middle of her lawn; her swans lying round her.
static func seat(m) -> Dictionary:
	if not PRINCESS_INTRO or m.mgr == null or m.mgr.main == null or m.mgr.main.look == null or scene_of(m) != null:
		return {}
	if not FileAccess.file_exists("%s/%s.json" % [DIR, NAME]):
		return {}
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("%s/%s.json" % [DIR, NAME]))
	var sc := Scene.new()
	sc.m = m
	sc.look = m.mgr.main.look
	sc.world = m.world
	sc.at = Iso.to_screen(m.world.x, m.world.y)
	sc.own_art = m.art
	sc.art = BakedFigure.new(DIR, NAME, data["info"])
	sc.data = data
	sc.mark = Vector2(data["mark"][0], data["mark"][1])
	m.art = sc.art
	m.set_meta("princess_scene", sc)
	m.mgr.add_child(sc)
	return {"at": sc.world, "face": sc.mark.normalized()}


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## THE CAMERA: the lawn, the white heaps all round; close on her and the shirt; back for the storm. Whole-number zooms where it holds.
static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	var t: float = c.t
	if sc == null:
		return {"at": c.hero.position + Vector2(0, -24), "zoom": 1.0}
	var k := minf(V.x / 1266.0, V.y / 585.0)
	var at: Vector2 = sc.at + Vector2(-6, -22)
	var z := 2.0
	var b := _e(STILL[2] - 0.3, STILL[2] + 0.1, t)
	at = at.lerp(sc.at + Vector2(-46, -36), b)
	z = lerpf(z, 5.0, b)
	b = _e(STILL[4] - 0.3, STILL[4] + 0.1, t)
	at = at.lerp(sc.at + Vector2(0, -56), b)
	z = lerpf(z, 2.0, b)
	return {"at": at, "zoom": z * k}


class Scene extends Node:
	## (how high she hangs in the air in the storm, the screen's dots at zoom 1)
	const HANG := 42.0
	const NIGHT := Color(0.40, 0.42, 0.66)
	var m
	var look
	var world: Vector2
	var mark: Vector2
	var at: Vector2
	var art
	var own_art
	var data: Dictionary
	var done := false
	var _swans: Array = []
	var _up: Array = []
	var _near: Array = []
	var _layer: CanvasLayer
	var _night: Sprite2D
	var _shade: Array = []

	func _ready() -> void:
		process_priority = 50
		_night_down()
		var lie: Array = data["lie"]
		for i in lie.size():
			var p := at + Vector2(lie[i][0], lie[i][1])
			_shadow(p, 1.0)
			_swans.append(put(look.stands, "swan%d" % i, 0, p))
		_shadow(at, 0.8)

	## (a thing's soft shadow on the grass)
	func _shadow(p: Vector2, big: float) -> void:
		var g := GradientTexture2D.new()
		g.fill = GradientTexture2D.FILL_RADIAL
		g.fill_from = Vector2(0.5, 0.5)
		g.fill_to = Vector2(1.0, 0.5)
		g.width = 48
		g.height = 24
		g.gradient = Gradient.new()
		g.gradient.colors = PackedColorArray([Color(0.02, 0.02, 0.08, 0.75), Color(0.02, 0.02, 0.08, 0.6), Color(0.02, 0.02, 0.08, 0.0)])
		g.gradient.offsets = PackedFloat32Array([0.0, 0.6, 1.0])
		var s := Sprite2D.new()
		s.texture = g
		s.scale = Vector2(2.1, 2.0) * big
		s.position = p + Vector2(0, -2)
		look.flat_layer.add_child(s)
		_shade.append(s)

	## THE NIGHT: the ground dimmed to the moon's blue, lighter round her; what stands on it, and they, as they are.
	func _night_down() -> void:
		var g := GradientTexture2D.new()
		g.fill = GradientTexture2D.FILL_RADIAL
		g.fill_from = Vector2(0.5, 0.5)
		g.fill_to = Vector2(1.0, 0.5)
		g.width = 256
		g.height = 128
		g.gradient = Gradient.new()
		g.gradient.colors = PackedColorArray([Color(0.80, 0.84, 1.0), Color(0.62, 0.66, 0.9), NIGHT, NIGHT])
		g.gradient.offsets = PackedFloat32Array([0.0, 0.16, 0.42, 1.0])
		_night = Sprite2D.new()
		_night.texture = g
		_night.scale = Vector2(8, 8)
		_night.position = at
		var mat := CanvasItemMaterial.new()
		mat.blend_mode = CanvasItemMaterial.BLEND_MODE_MUL
		_night.material = mat
		look.flat_layer.add_child(_night)

	func pic(key: String, i: int) -> Dictionary:
		var f: Array = art._frames[int(data["pics"][key][i])]
		var p: Dictionary = art._parts[int(f[5])]
		var d := float(p.get("density", 1))
		var tex := AtlasTexture.new()
		tex.atlas = art.sheets[int(f[0])]
		tex.region = Rect2(f[1], f[2], f[3], f[4])
		return {"tex": tex, "offset": -Vector2(p["ax"], p["ay"]) * d, "scale": 2.0 / d}

	func put(layer: Node, key: String, i: int, where: Vector2, lift := 0.0) -> Sprite2D:
		var s := Sprite2D.new()
		s.centered = false
		s.set_meta("key", key)
		s.set_meta("lift", lift)
		s.position = where
		show_pic(s, i)
		layer.add_child(s)
		return s

	func show_pic(s: Sprite2D, i: int) -> void:
		var f := pic(s.get_meta("key"), i)
		s.texture = f["tex"]
		s.scale = Vector2.ONE * float(f["scale"])
		s.offset = f["offset"] - Vector2(0, float(s.get_meta("lift")) / float(f["scale"]))

	func _process(_dt: float) -> void:
		if not is_instance_valid(m) or m.dead:
			_clear()
			return
		var c = m.cine
		if c == null or c.t >= OVER - 0.001:
			_give_back()
			_clear()
			return
		# (her fight's own small swans, circling her always: not in the picture while these are)
		for p in m.mgr.perils.list:
			if str(p.get("a1", "")) == "princess:swans" and p.get("src") == m:
				for i in 5:
					var s = p.get("fx_swan%d" % i)
					if s != null and is_instance_valid(s):
						s.visible = false
		if c.waiting:
			return
		var t: float = c.t
		if t >= STILL[1] and t < STILL[4]:
			for s in _swans:
				show_pic(s, 2)
		if t >= STILL[4]:
			if _up.is_empty():
				_storm()
			m._sprite.position.y -= HANG

	func _storm() -> void:
		for s in _swans:
			s.visible = false
		var st: Array = data["storm"]
		for i in st.size():
			_up.append(put(look.stands, "up%d" % i, 0, at + Vector2(st[i][0], st[i][1]), float(st[i][2])))
		_layer = CanvasLayer.new()
		_layer.layer = 1
		add_child(_layer)
		var V: Vector2 = get_viewport().get_visible_rect().size
		_feathers(V)
		var nr: Array = data["near"]
		for i in nr.size():
			var s := put(_layer, "near%d" % i, 0, V * 0.5 * (Vector2.ONE + Vector2(nr[i][0], nr[i][1])))
			s.scale = Vector2.ONE * (V.y / 585.0)
			_near.append(s)

	## (feathers shaken out of them: which, where in the picture from its middle, its half-width and half-height 1)
	const FEATHERS := [[0, -0.62, -0.25], [1, 0.36, -0.42], [2, -0.3, -0.52], [0, 0.55, 0.12], [1, -0.42, 0.2], [2, 0.22, 0.46], [0, 0.12, -0.6], [2, -0.72, -0.62], [1, 0.78, -0.12],
		[3, -0.2, -0.24], [4, 0.44, 0.3], [3, 0.3, -0.1], [4, -0.5, -0.4], [5, 0.62, -0.62], [6, -0.12, 0.56]]
	func _feathers(V: Vector2) -> void:
		for f in FEATHERS:
			_near.append(put(_layer, "feather%d" % int(f[0]), 0, V * 0.5 * (Vector2.ONE + Vector2(f[1], f[2]))))
			_near.back().scale = Vector2.ONE * (V.y / 585.0)

	func _give_back() -> void:
		if done:
			return
		done = true
		if not is_instance_valid(m):
			return
		m.art = own_art
		m._sprite.visible = true
		m._list = ""
		m._set_list("idle", true)
		m._show()

	func _clear() -> void:
		for s in _swans + _up + _shade + [_night]:
			if s != null and is_instance_valid(s):
				s.queue_free()
		_swans = []
		_up = []
		_shade = []
		if is_instance_valid(m) and m.has_meta("princess_scene"):
			m.remove_meta("princess_scene")
		queue_free()
