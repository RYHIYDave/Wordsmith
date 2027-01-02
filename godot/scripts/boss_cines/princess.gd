## THE PRINCESS'S ENTRANCE (floor 16), for boss_cine.gd: THE SHIRT (its art: src/art/princess_scene.ts, princess_swans.ts, baked by
## tools/bake_princess_entrance.ts). PRINCESS_INTRO, off: held back, to be made anew; her pictures are not in the game. She never makes a sound: no line, no voice.
##   SHE SITS AND KNITS on a drum of marble grown round with nettles, in the moon's one pool of light, her back half to us, eleven white heaps
##   lying round her (`wait`): tick, tick. Now and then one of them settles its wings.
##   THE HERO COMES IN between them (`meet`, `walk`). THE NEEDLES STOP, and in the same breath eleven necks go up, all on him; each wears a rag
##   of a shirt. She bites the thread through, gets up and turns, shakes out what she has made, and holds it up against him: the twelfth. It
##   fits: she nods. ONE FINGER ON HER LIPS; the swans hiss, low, all together, and it swells.
##   SHE LETS IT FALL, AND THEY GO UP: wings the whole picture. As they are past she stands in her fight's place, her fight's three swans
##   round her, the others gone up into the dark, feathers coming down; the nettles and her seat gone under the wings.
## IT TOUCHES NOBODY, and leaves nothing: her ground is the same ground as before.
## HER PICTURES HERE ARE FIGURES OF THEIR OWN (princess_entrance_far, _near, _swans, _by), asked for as the hero comes near and let go of as
## the fight begins; her fight's files not touched.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")

static var PRINCESS_INTRO: bool = preload("res://scripts/late_flags.gd").of("boss_cines/princess", "PRINCESS_INTRO", false)

const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const T := preload("res://scripts/princess_entrance_times.gd")
const DIR := "res://assets/monsters"
## (SHE PAINTED ANEW, off: the same scene with the new figure in it: princess_anew.gd)
const PrincessAnew := preload("res://scripts/princess_anew.gd")
const OVER := T.LONG

const ENTRANCE := {
	"switch": "PRINCESS_INTRO",
	"no_line": true,
	"wait": {"at": "seat", "clip": "idle"},
	"meet": 8.0,
	"walk": {"to": "mark", "until": 1.95},
	"cam": "cam",
	"long": OVER,
	"breath": 1.4,
	"no_ring": true,
	"zoom": 1.0, "ease": 7.0,
	## (the moon on her; no pool of the enemy's fire)
	"light": {"r": 210.0, "a": 1.0, "up": 20.0, "pool": "#8a96d8", "pool_a": 0.0, "pool_r": 60.0},
	"beats": [
		{"t": T.STOP, "do": "own", "fn": "show", "clip": "heard"},
		{"t": T.STOP + 0.08, "do": "own", "fn": "low", "name": "nettle", "db": -13.0, "pitch": 0.8},
		{"t": T.NEAR_FROM, "do": "own", "fn": "show", "clip": "rise"},
		{"t": T.BITE, "do": "own", "fn": "low", "name": "chain_snap", "db": -13.0, "pitch": 2.1},
		{"t": T.RISE + 0.1, "do": "own", "fn": "low", "name": "nettle", "db": -7.0, "pitch": 1.0},
		{"t": T.SHAKE, "do": "own", "fn": "show", "clip": "shake"},
		{"t": T.SHAKE + 0.18, "do": "own", "fn": "low", "name": "swing", "db": 2.0, "pitch": 0.62},
		{"t": T.SHAKE + 0.28, "do": "own", "fn": "low", "name": "nettle", "db": 6.0, "pitch": 0.75},
		{"t": T.SHAKE + 0.3, "do": "kick", "n": 1.6},
		{"t": T.HOLD, "do": "own", "fn": "show", "clip": "fit"},
		{"t": T.LOWER, "do": "own", "fn": "show", "clip": "lower"},
		{"t": T.LOWER, "do": "own", "fn": "low", "name": "nettle", "db": -9.0, "pitch": 0.55},
		{"t": T.NOD + 0.1, "do": "own", "fn": "low", "name": "nettle", "db": -8.0, "pitch": 0.7},
		{"t": T.HUSH, "do": "own", "fn": "show", "clip": "hush"},
		## (the hiss, all of them, low, swelling)
		{"t": T.HUSH + 0.05, "do": "own", "fn": "low", "name": "atkSwan", "db": -13.0, "pitch": 0.62},
		{"t": T.HUSH + 0.28, "do": "own", "fn": "low", "name": "swan_hurt", "db": -10.0, "pitch": 0.5},
		{"t": T.HUSH + 0.48, "do": "own", "fn": "low", "name": "atkSwan", "db": -7.0, "pitch": 0.55},
		{"t": T.HUSH + 0.58, "do": "own", "fn": "low", "name": "swan_aggro", "db": -6.0, "pitch": 0.5},
		{"t": T.HUSH + 0.68, "do": "own", "fn": "low", "name": "atkSwan", "db": -3.0, "pitch": 0.6},
		{"t": T.FALL, "do": "own", "fn": "show", "clip": "fall"},
		{"t": T.FALL + 0.04, "do": "own", "fn": "low", "name": "swan_aggro", "db": 0.0, "pitch": 0.85},
		{"t": T.FALL + 0.08, "do": "own", "fn": "low", "name": "gust", "db": 1.0, "pitch": 0.9},
		{"t": T.FALL + 0.1, "do": "own", "fn": "low", "name": "nettle", "db": 1.0, "pitch": 0.6},
		{"t": T.FALL + 0.16, "do": "kick", "n": 5.0},
		{"t": T.FALL + 0.24, "do": "own", "fn": "low", "name": "atkSwan", "db": -1.0, "pitch": 0.8},
		{"t": T.FALL + 0.3, "do": "own", "fn": "low", "name": "gust", "db": 3.0, "pitch": 0.72},
		{"t": T.COVER, "do": "kick", "n": 6.0},
		{"t": T.COVER - 0.25, "do": "name", "secs": 2.4, "at": 0.84},
		{"t": T.FAR_FROM, "do": "own", "fn": "show", "clip": "wings"},
		{"t": T.FALL + 0.72, "do": "own", "fn": "low", "name": "gust", "db": -2.0, "pitch": 1.0},
		## (the vine come into her hand: the sound her fight opens with, kept for here: _still_now)
		{"t": T.COVER + 0.6, "do": "own", "fn": "low", "name": "princess_roar", "db": -5.0, "pitch": 1.0},
		{"t": T.COVER + 1.2, "do": "own", "fn": "low", "name": "swan_aggro", "db": -12.0, "pitch": 0.7},
	],
}


## (HER FIGHT ANEW on: another entrance altogether, princess_swan_cine.gd: boss_cine.gd file_of)
static func instead() -> String:
	return "res://scripts/princess_swan_cine.gd" if PRINCESS_INTRO and PrincessAnew.PRINCESS_ANEW and PrincessAnew.PRINCESS_FIGHT else ""


static func scene_of(m):
	return m.get_meta("princess_scene") if m.has_meta("princess_scene") and is_instance_valid(m.get_meta("princess_scene")) else null


## Where the hero stands for it.
static func mark(c) -> Vector2:
	var sc = scene_of(c.m)
	return c.hero.world if sc == null else sc.world + sc.mark


## One of her lists here, out of whichever of her two figures has it.
static func show(c, b) -> void:
	var sc = scene_of(c.m)
	if sc == null:
		return
	var key := "far" if sc.figs["far"].has(str(b["clip"])) else "near"
	c.m.art = sc.fig(key)
	c.m.loop_list = ""
	c.m._set_list(str(b["clip"]), true)


static func low(c, b) -> void:
	var sfx = c.m.mgr.sfx
	sfx.play(str(b["name"]), float(b["db"]))
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = float(b["pitch"])


## HER SEAT: where her fight has her wait, the middle of her lawn; all else laid round it.
static func seat(m) -> Dictionary:
	if not PRINCESS_INTRO or m.mgr == null or m.mgr.main == null or m.mgr.main.look == null or scene_of(m) != null:
		return {}
	for k in ["far", "near", "swans", "by"]:
		if not preload("res://scripts/ink.gd").words_here(Scene.file(k)):
			return {}
	var sc := Scene.new()
	sc.m = m
	sc.look = m.mgr.main.look
	sc.world = m.world
	sc.at = Iso.to_screen(m.world.x, m.world.y) - Vector2(0, float(m.mgr.map.lift_at(m.world.x, m.world.y)))
	sc.own_art = m.art
	m.art = sc.fig("far")
	sc.mark = Vector2(sc.data["far"]["mark"][0], sc.data["far"]["mark"][1])
	m.set_meta("princess_scene", sc)
	m.mgr.add_child(sc)
	return {"at": sc.world, "face": sc.mark.normalized()}


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## THE CAMERA: the lawn, the white heaps all round; in on her as she bites the thread, as near as holds her whole and him whole; back for the wings.
static func cam(c, V: Vector2) -> Dictionary:
	var out := _cam(c, V)
	# (SHE PAINTED ANEW is a quarter taller, and hangs higher in the air: the eye a little higher and further off)
	if PrincessAnew.PRINCESS_ANEW and scene_of(c.m) != null:
		var up := _e(T.RISE, T.SHAKE + 0.1, c.t)
		out["at"] = Vector2(out["at"]) + Vector2(0, lerpf(-4.0, -12.0, up))
		out["zoom"] = float(out["zoom"]) * lerpf(1.0, 0.77, up * (1.0 - _e(T.FALL, T.COVER, c.t)) + 0.35 * _e(T.FALL, T.COVER, c.t))
	return out


static func _cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	var t: float = c.t
	if sc == null:
		return {"at": c.hero.position + Vector2(0, -24), "zoom": 1.0}
	var k := minf(V.x / 1266.0, V.y / 585.0)
	var at: Vector2 = sc.at + Vector2(-14, -31)
	var z := 2.0
	var b := _e(T.NEAR_FROM - 0.3, T.NEAR_FROM + 0.3, t)
	# (and on in, slowly, all the while she has the shirt in her hands: as near as holds her crown and the ground under his boots)
	var c1 := clampf((t - T.NEAR_FROM) / (T.HUSH - T.NEAR_FROM), 0.0, 1.0)
	at = at.lerp(sc.at + Vector2(-52, -20).lerp(Vector2(-50, -19.5), c1), b)
	z = lerpf(z, lerpf(3.5, 4.0, c1 * (2.0 - c1)), b)
	b = _e(T.FALL + 0.02, T.COVER, t)
	at = at.lerp(sc.at + Vector2(-34, -38), b)
	z = lerpf(z, 2.0, b)
	b = _e(T.COVER + 0.7, OVER, t)
	z = lerpf(z, 1.6, b)
	return {"at": at, "zoom": z * k}


class Scene extends Node:
	const NIGHT := Color(0.30, 0.33, 0.52)
	const DIM := Color(0.60, 0.66, 0.84)
	## (those that go by us: which, when from her letting go, how long, from where to where in the picture from its middle (its half-width
	## and half-height 1), how big, turned the other way)
	const BY := [[0, 0.06, 0.95, -1.35, 1.9, 1.0, -1.7, 1.0, false], [1, 0.12, 0.95, 1.4, 1.9, -0.75, -1.7, 1.0, false], [2, 0.18, 0.8, 0.15, 2.1, -0.05, -1.9, 1.1, false],
		[1, 0.22, 0.85, -1.7, 1.2, 0.5, -1.9, 1.05, true], [0, 0.26, 0.85, 1.75, 1.1, -0.4, -1.9, 0.95, true], [2, 0.3, 0.8, 0.85, 2.0, 0.7, -1.9, 1.0, false], [2, 0.32, 0.8, -0.85, 2.0, -0.75, -1.9, 1.0, true]]
	## (THE LAST, so near that nothing else is seen: a wing across the whole picture and another over it: which, when from COVER, from where to
	## where, how big, turned the other way)
	const SHUT := [[2, -0.17, 0.42, -0.35, 1.5, -0.2, -1.7, 3.3, false], [2, -0.13, 0.42, 0.55, 1.7, 0.5, -1.6, 3.1, true], [0, -0.11, 0.4, -0.9, 1.3, 0.3, -1.9, 2.6, false]]
	const WHITE := Color(0.80, 0.78, 0.84)
	## (those that come leaning in from the sides while she holds it up: which, when, from where to where, from her on the screen)
	const LEANS := [[5, T.SHAKE + 0.1, Vector2(150, -22), Vector2(104, -20)], [0, T.HOLD + 0.1, Vector2(-262, 44), Vector2(-200, 36)], [7, T.HOLD + 0.55, Vector2(190, 12), Vector2(128, 16)], [6, T.LOWER + 0.1, Vector2(-268, -40), Vector2(-198, -38)],
		[1, T.NEAR_FROM + 0.1, Vector2(66, 85), Vector2(70, 112)]]
	const FEATHERS := 46
	var m
	var look
	var world: Vector2
	var mark: Vector2
	var at: Vector2
	var own_art
	## (her fight's own pictures, held from the scene's beginning: monsters.gd lets go of what it sees nobody wearing)
	var _own_held: Array = []
	var figs := {}
	var data := {}
	var done := false
	var _asked := {}
	var _swans: Array = []
	var _heads: Array = []
	var _late: Array = []
	var _shade: Array = []
	var _bed: Array = []
	var _seat: Sprite2D
	var _by: Array = []
	var _shut: Array = []
	var _white: ColorRect
	var _halo: Sprite2D
	var _from: Array = []
	var _down: Array = []
	var _layer: CanvasLayer
	var _night: Sprite2D
	var _pool: Sprite2D
	var _clock := 0.0
	var _phase := 0.0
	var _near := false

	static func file(key: String) -> String:
		return "%s/%s.json" % [DIR, fig_name(key)]

	## (she herself, what she sits on and the nettles are the new figure's own; the swans, the wings and the feathers the scene's)
	static func fig_name(key: String) -> String:
		return ("princess_anew_entrance_" if PrincessAnew.PRINCESS_ANEW and (key == "far" or key == "near") else "princess_entrance_") + key

	## One of the four figures, read when first wanted (its sheets asked for ahead: _ask).
	func fig(key: String):
		if not figs.has(key):
			data[key] = JSON.parse_string(preload("res://scripts/ink.gd").words(file(key)))
			figs[key] = BakedFigure.new(DIR, fig_name(key), data[key]["info"])
		return figs[key]

	## Its sheets read off the game's thread; true once they are in hand.
	func _ask(key: String) -> bool:
		if figs.has(key):
			return true
		if not _asked.has(key):
			_asked[key] = []
			for f in JSON.parse_string(preload("res://scripts/ink.gd").words(file(key)))["sheets"]:
				_asked[key].append(Ink.path("%s/%s" % [DIR, f]))
				ResourceLoader.load_threaded_request(_asked[key].back())
		for p in _asked[key]:
			if ResourceLoader.load_threaded_get_status(p) == ResourceLoader.THREAD_LOAD_IN_PROGRESS:
				return false
		var held: Array = _asked[key].map(func(p): return ResourceLoader.load_threaded_get(p))
		fig(key)
		held.clear()
		return true

	func _ready() -> void:
		# (after she has set her own picture for the frame)
		process_priority = 50
		_light_down()
		var far: Dictionary = data["far"]
		var st := at + Vector2(far["seat"][0], far["seat"][1])
		_shadow(st, 0.9)
		_seat = put(look.stands, "far", "seat", 0, st)
		_seat.modulate = Color(0.86, 0.9, 1.0)
		for e in far["nettles"]:
			var p := at + Vector2(e["x"], e["y"])
			var s := put(look.stands, "far", "nettle", int(e["n"]), p)
			var near := clampf(1.0 - (Vector2(float(e["x"]) - far["seat"][0], (float(e["y"]) - far["seat"][1]) * 1.8)).length() / 120.0, 0.0, 1.0)
			s.modulate = Color(0.26, 0.31, 0.42) if bool(e["front"]) else DIM.lerp(Color(1.12, 1.16, 1.2), near)
			_bed.append([s, float(e["s"]), p.x, int(e["n"])])

	## THE MOON: the lawn put out to a deep blue, and one pale pool of its light with her in the middle.
	func _light_down() -> void:
		_night = _round([Color(1.0, 1.0, 1.0), Color(0.82, 0.86, 1.0), NIGHT, NIGHT], [0.0, 0.1, 0.3, 1.0], Vector2(9, 9), CanvasItemMaterial.BLEND_MODE_MUL)
		_pool = _round([Color(0.40, 0.46, 0.60), Color(0.32, 0.38, 0.52), Color(0.10, 0.13, 0.2), Color(0, 0, 0)], [0.0, 0.5, 0.78, 1.0], Vector2(1.55, 1.55), CanvasItemMaterial.BLEND_MODE_ADD)
		_pool.position += Vector2(-10, 2)
		# (the moon behind her as she holds it up: soft, silver, on the air at her back)
		_halo = _round([Color(0.52, 0.55, 0.6), Color(0.3, 0.33, 0.4), Color(0.08, 0.09, 0.13), Color(0, 0, 0)], [0.0, 0.3, 0.7, 1.0], Vector2(0.92, 1.7), CanvasItemMaterial.BLEND_MODE_ADD)
		_halo.reparent(look.stands)
		_halo.position = at + Vector2(-4, -1)
		_halo.offset = Vector2(0, -26)
		_halo.modulate = Color(0, 0, 0)

	func _round(cols: Array, offs: Array, big: Vector2, mode: int) -> Sprite2D:
		var g := GradientTexture2D.new()
		g.fill = GradientTexture2D.FILL_RADIAL
		g.fill_from = Vector2(0.5, 0.5)
		g.fill_to = Vector2(1.0, 0.5)
		g.width = 192
		g.height = 96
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

	## (a thing's soft shadow on the grass)
	func _shadow(p: Vector2, big: float) -> Sprite2D:
		var s := _round([Color(0.02, 0.02, 0.08, 0.7), Color(0.02, 0.02, 0.08, 0.55), Color(0.02, 0.02, 0.08, 0.0)], [0.0, 0.55, 1.0], Vector2(0.5, 0.5) * big, CanvasItemMaterial.BLEND_MODE_MIX)
		s.position = p + Vector2(0, -2)
		_shade.append(s)
		return s

	func pic(key: String, name: String, i: int) -> Dictionary:
		var art = fig(key)
		var f: Array = art._frames[int(data[key]["pics"][name][i])]
		var p: Dictionary = art._parts[int(f[5])]
		var d := float(p.get("density", 1))
		var tex := AtlasTexture.new()
		tex.atlas = art.sheets[int(f[0])]
		tex.region = Rect2(f[1], f[2], f[3], f[4])
		return {"tex": tex, "offset": -Vector2(p["ax"], p["ay"]) * d, "scale": 2.0 / d}

	func put(layer: Node, key: String, name: String, i: int, where: Vector2) -> Sprite2D:
		var s := Sprite2D.new()
		s.centered = false
		s.position = where
		show_pic(s, key, name, i)
		layer.add_child(s)
		return s

	func show_pic(s: Sprite2D, key: String, name: String, i: int, lift := 0.0) -> void:
		var tag := "%s/%s/%d" % [key, name, i]
		if s.get_meta("tag", "") != tag:
			var f := pic(key, name, i)
			s.set_meta("tag", tag)
			if PrincessAnew.PRINCESS_ANEW and (key == "far" or key == "near"):
				s.material = ink_of(key)
			s.set_meta("base", f["offset"])
			s.set_meta("size", f["scale"])
			Ink.wear(s, f["tex"])
			s.scale = Vector2.ONE * float(f["scale"])
		s.offset = Vector2(s.get_meta("base")) - Vector2(0, lift / float(s.get_meta("size")))

	var _inks := {}

	## (the new figure's pictures are places in a list of colours: one look-up for all that is still)
	func ink_of(key: String) -> ShaderMaterial:
		if not _inks.has(key):
			_inks[key] = PrincessAnew.ink(fig_name(key))
		return _inks[key]

	func _e(a: float, b: float, t: float) -> float:
		var v := clampf((t - a) / (b - a), 0.0, 1.0)
		return v * v * (3.0 - 2.0 * v)

	func _process(dt: float) -> void:
		if not is_instance_valid(m) or m.dead:
			_clear()
			return
		var c = m.cine
		if c == null or c.t >= OVER - 0.001:
			_give_back()
			_clear()
			return
		_clock += dt
		var t: float = -1.0 if c.waiting else c.t
		# (all of it asked for as he comes near, and in hand before he is there)
		var far_off: float = 0.0 if m.mgr.hero == null else m.world.distance_to(m.mgr.hero.world)
		if _swans.is_empty() and (far_off < 40.0 or not c.waiting) and (_ask("swans") or not c.waiting):
			_lay_swans()
		if far_off < 26.0 or not c.waiting:
			_ask("near")
			_ask("by")
		if not c.waiting and own_art.near and _own_held.is_empty():
			own_art.fetch()
			if own_art.whole():
				_own_held = own_art.sheets.duplicate()
		if not c.waiting and t < 0.4:
			_still_now()
		_her_own(t)
		_ticks(t, far_off)
		# (the new figure is painted for this light already)
		m._sprite.self_modulate = Color(0.94, 0.96, 1.04).lerp(Color.WHITE, _e(T.COVER, OVER, t)) if PrincessAnew.PRINCESS_ANEW else Color(1.3, 1.3, 1.34) if t < T.NEAR_FROM else Color(1.14, 1.12, 1.14).lerp(Color.WHITE, _e(T.COVER, OVER, t))
		var moon := _e(T.SHAKE + 0.3, T.HOLD, t) * (1.0 - 0.5 * _e(T.LOWER, T.LOWER + 0.3, t)) * (1.0 - _e(T.HUSH, T.HUSH + 0.5, t))
		_halo.modulate = Color(moon, moon, moon)
		_swans_step(t)
		_bed_step(t)
		if t >= T.FALL:
			_storm(t)

	## (her vines' great rustle, which her fight opens with as the hero comes into her ground (monsters.gd): not now, for only her needles are heard)
	func _still_now() -> void:
		for p in m.mgr.sfx._voices:
			if p.playing and p.stream != null and str(p.stream.resource_path).contains("princess_roar"):
				p.stop()

	## (her fight's own small swans, circling her always: not to be seen while these are)
	func _her_own(t: float) -> void:
		if t > T.COVER + 0.2:
			return
		for p in m.mgr.perils.list:
			if str(p.get("a1", "")) == "princess:swans" and p.get("src") == m:
				for i in 5:
					var s = p.get("fx_swan%d" % i)
					if s != null and is_instance_valid(s):
						s.visible = false

	## HER NEEDLES: one tick a stitch, as her hands have it.
	func _ticks(t: float, far_off: float) -> void:
		if str(m._list) != "idle" or t >= T.STOP - 0.05:
			return
		var ph := fposmod(float(m._anim_t), T.STITCH)
		if ph < _phase:
			var sfx = m.mgr.sfx
			var v: float = sfx.by_nearness(far_off, 8.0, 17.0)
			if v > 0.02:
				sfx.play("click", -5.0 + linear_to_db(v))
				if sfx.last_player != null:
					sfx.last_player.pitch_scale = 1.55 + 0.12 * float(int(_clock / T.STITCH) % 2)
		_phase = ph

	# --- the eleven ---

	func _lay_swans() -> void:
		fig("swans")
		var lie: Array = data["far"]["lie"]
		var him := Vector2((mark.x - mark.y) * 32.0, (mark.x + mark.y) * 16.0)
		for i in lie.size():
			var p := Vector2(lie[i][0], lie[i][1])
			_shadow(at + p, 1.05)
			var s := put(look.stands, "swans", "sleep%d" % i, 0, at + p)
			s.set_meta("shade", _shade.back())
			_swans.append(s)
			var d := deg_to_rad(-float(data["far"]["up"][i]))
			_from.append(p)
			_heads.append(Vector2((cos(d) - sin(d)) * 32.0, (cos(d) + sin(d)) * 16.0))
			# (the nearest to him a breath before the furthest)
			_late.append(clampf((p - him).length() / 340.0, 0.0, 1.0) * 0.22)

	func _swans_step(t: float) -> void:
		if not _swans.is_empty() and t > T.NEAR_FROM + 0.35:
			for e in LEANS:
				var k := _e(float(e[1]), float(e[1]) + 0.75, t)
				_from[int(e[0])] = (e[2] as Vector2).lerp(e[3], k) + Vector2(0, -1.5 * absf(sin(k * 9.0)) * (1.0 - k))
				(_swans[int(e[0])].get_meta("shade") as Sprite2D).position = at + Vector2(_from[int(e[0])]) + Vector2(0, -2)
		for i in _swans.size():
			var s: Sprite2D = _swans[i]
			var late: float = _late[i]
			var lit := 0.0
			if t < T.FALL:
				s.position = at + Vector2(_from[i])
			if t < T.STOP + 0.04 + late:
				# (asleep, breathing; one, then another, lifts its wings and settles them again)
				var br := 1 + int(roundf(sin(_clock * 1.5 + i * 1.9)))
				var st := fposmod(_clock + (3.1 if i == 5 else 0.0), 6.2)
				if (i == 2 or i == 5) and st < 0.72 and t < T.STOP - 0.4:
					show_pic(s, "swans", "stir%d" % i, int(st / 0.12))
				else:
					show_pic(s, "swans", "sleep%d" % i, br)
			elif t < _leaning(i) and t < T.HUSH + 0.1 + late:
				var k := (t - T.STOP - 0.04 - late) / 0.62
				lit = clampf(k, 0.0, 1.0)
				# (up, and then never quite still)
				var n := 6 if sin(_clock * 1.7 + i * 2.3) > -0.55 else 5
				show_pic(s, "swans", "neck%d" % i, mini(int((1.0 - pow(1.0 - lit, 2.0)) * 7.0), 6) if k < 1.0 else n)
			elif t < T.FALL + late * 0.5:
				lit = 1.0
				var h := (t - minf(_leaning(i), T.HUSH + 0.1 + late)) / 0.6
				show_pic(s, "swans", "hiss%d" % i, clampi(int(h * 3.0) - (1 if h > 1.0 and sin(_clock * 21.0 + i * 2.0) > 0.3 else 0), 0, 2))
			else:
				lit = 1.0
				_goes(s, i, t - T.FALL - late * 0.5)
			s.modulate = DIM.lerp(Color(0.95, 0.97, 1.0), lit) if s.visible and t < T.FALL else s.modulate

	## (from when its neck is out to him)
	func _leaning(i: int) -> float:
		for e in LEANS:
			if int(e[0]) == i:
				return float(e[1]) + 0.35
		return INF

	## One of them going up: its wings thrown open, off along its way, and up into the dark.
	func _goes(s: Sprite2D, i: int, u: float) -> void:
		var has_fly: bool = data["swans"]["pics"].has("fly%d" % i)
		var run := maxf(0.0, u - 0.1)
		var on := 1.1 * run + 4.2 * run * run
		var up := 40.0 * run + 150.0 * run * run
		var p := at + Vector2(_from[i]) + Vector2(_heads[i]) * on
		s.position = p
		if u < 0.24:
			show_pic(s, "swans", "open%d" % i, clampi(int(u / 0.08), 0, 2), up)
		elif has_fly:
			show_pic(s, "swans", "fly%d" % i, int((u - 0.24) / 0.075 + 1.0) % 6, up)
		else:
			# (the three nearest us: they are the ones that go by us)
			s.visible = u < 0.3
		s.modulate = Color(1, 1, 1, 1.0 - _e(1.25, 1.75, u)).lerp(Color(0.5, 0.55, 0.75, 1.0 - _e(1.25, 1.75, u)), _e(0.5, 1.5, u))
		var sh: Sprite2D = s.get_meta("shade")
		sh.position = p
		sh.modulate.a = 1.0 - _e(0.1, 0.9, u)

	# --- her seat, the nettles ---

	func _bed_step(t: float) -> void:
		var near := t >= T.NEAR_FROM and t < T.FAR_FROM
		if near != _near:
			_near = near
			show_pic(_seat, "near" if near else "far", "seat", 0)
			for e in _bed:
				show_pic(e[0], "near" if near else "far", "nettle", int(e[3]))
		# (the wind of their wings: laid flat, out from under them; and gone when nothing can be seen but wings)
		var w := _e(T.FALL + 0.05, T.FALL + 0.3, t)
		var fade := 0.0 if t >= T.COVER else 1.0
		for e in _bed:
			var s: Sprite2D = e[0]
			var side := signf(float(e[2]) - at.x + 1.0)
			s.skew = 0.05 * sin(_clock * 1.25 + float(e[2]) * 0.05) + side * w * (1.05 + 0.14 * sin(_clock * 34.0 + float(e[2])))
			s.scale = Vector2.ONE * float(s.get_meta("size")) * float(e[1]) * Vector2(1.0, 1.0 - 0.35 * w)
			s.self_modulate.a = fade
		_seat.self_modulate.a = fade
		_night.modulate = Color.WHITE
		if t > T.COVER:
			# (the lawn's own light again, little by little)
			var b := _e(T.COVER - 0.02, T.COVER + 0.06, t) * 0.8 + 0.2 * _e(T.COVER + 0.2, OVER - 0.05, t)
			var g: Gradient = (_night.texture as GradientTexture2D).gradient
			g.colors = PackedColorArray([Color.WHITE, Color(0.82, 0.86, 1.0).lerp(Color.WHITE, b), NIGHT.lerp(Color.WHITE, b), NIGHT.lerp(Color.WHITE, b)])
			_pool.modulate = Color(1.0 - b, 1.0 - b, 1.0 - b)

	# --- the storm ---

	func _storm(t: float) -> void:
		var V: Vector2 = get_viewport().get_visible_rect().size
		var k := V.y / 585.0
		if _layer == null:
			_layer = CanvasLayer.new()
			_layer.layer = 1
			add_child(_layer)
			fig("by")
			var rng := RandomNumberGenerator.new()
			rng.seed = 11
			for i in FEATHERS:
				var s := put(_layer, "by", "feather%d" % (5 if i % 15 == 0 else 3 + i % 2 if i % 4 == 0 else i % 3), 0, Vector2.ZERO)
				_down.append([s, rng.randf_range(0.1, 1.1), rng.randf_range(-1.05, 1.05), rng.randf_range(-1.15, 0.5), rng.randf_range(0.16, 0.34), rng.randf() * TAU, rng.randf_range(1.4, 2.6)])
			for e in BY:
				var s := put(_layer, "by", "by%d" % int(e[0]), 0, Vector2.ZERO)
				s.visible = false
				_by.append(s)
			_white = ColorRect.new()
			_white.color = WHITE
			_white.set_anchors_preset(Control.PRESET_FULL_RECT)
			_white.mouse_filter = Control.MOUSE_FILTER_IGNORE
			_layer.add_child(_white)
			for e in SHUT:
				_shut.append(put(_layer, "by", "by%d" % int(e[0]), 0, Vector2.ZERO))
		var u := t - T.FALL
		for i in BY.size():
			var e: Array = BY[i]
			var s: Sprite2D = _by[i]
			var q: float = (u - float(e[1])) / float(e[2])
			s.visible = q > 0.0 and q < 1.0
			if not s.visible:
				continue
			show_pic(s, "by", "by%d" % int(e[0]), int((u - float(e[1])) / 0.085 + i) % 6)
			var v := 0.75 * q + 0.25 * q * q
			s.position = V * 0.5 * (Vector2.ONE + Vector2(lerpf(e[3], e[5], v), lerpf(e[4], e[6], v)))
			# (turned the other way by its own node, so that its place in the picture is its own too)
			s.scale = Vector2(-1.0 if bool(e[8]) else 1.0, 1.0) * float(e[7]) * k
		# (THE WHOLE PICTURE WINGS: three frames, white on white, and out of it the place of her fight)
		_white.color.a = clampf((t - T.COVER + 0.07) / 0.05, 0.0, 1.0) * (1.0 - clampf((t - T.COVER - 0.06) / 0.1, 0.0, 1.0))
		_white.visible = _white.color.a > 0.0
		for i in SHUT.size():
			var e: Array = SHUT[i]
			var s: Sprite2D = _shut[i]
			var q: float = (t - T.COVER - float(e[1])) / float(e[2])
			s.visible = q > 0.0 and q < 1.0
			if s.visible:
				show_pic(s, "by", "by%d" % int(e[0]), (4 + int(q * 3.0) + i) % 6)
				s.position = V * 0.5 * (Vector2.ONE + Vector2(lerpf(e[3], e[5], q), lerpf(e[4], e[6], q)))
				s.scale = Vector2(-1.0 if bool(e[8]) else 1.0, 1.0) * float(e[7]) * k
		for f in _down:
			var s: Sprite2D = f[0]
			var q: float = u - float(f[1])
			s.visible = q > 0.0
			var sw := sin(q * float(f[6]) + float(f[5]))
			# (blown about at first, then only falling, from side to side)
			var x: float = float(f[2]) + 0.07 * sw + 0.25 * exp(-q * 3.0) * cos(float(f[5]))
			var y: float = float(f[3]) + float(f[4]) * q - 0.5 * exp(-q * 3.0)
			s.position = V * 0.5 * (Vector2.ONE + Vector2(x, y))
			s.rotation = 0.6 * cos(q * float(f[6]) + float(f[5])) + float(f[5]) * 0.2
			s.scale = Vector2.ONE * k
			s.modulate = Color(0.9, 0.92, 1.0, 1.0 - _e(OVER - 0.55, OVER - 0.03, t))

	# --- her fight's own again ---

	func _give_back() -> void:
		if done:
			return
		done = true
		if not is_instance_valid(m):
			return
		if not _own_held.is_empty():
			for i in _own_held.size():
				if own_art.sheets[i] == null:
					own_art.sheets[i] = _own_held[i]
			own_art.fetched = true
		m.art = own_art
		m._sprite.visible = true
		m._sprite.self_modulate = Color.WHITE
		m._list = ""
		m._set_list("idle", true)
		m._show()

	func _clear() -> void:
		for s in _swans + _shade + _bed.map(func(e): return e[0]) + [_seat, _night, _pool, _halo]:
			if s != null and is_instance_valid(s):
				s.queue_free()
		_swans = []
		_shade = []
		_bed = []
		if is_instance_valid(m) and m.has_meta("princess_scene"):
			m.remove_meta("princess_scene")
		queue_free()
