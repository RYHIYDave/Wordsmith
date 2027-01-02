## THE KING OF THE HIGH CITY'S ENTRANCE (floor 19), for boss_cine.gd: SOMETHING SITS ON HIS CHEST (its art: src/art/king_entrance.ts and
## king_scene.ts, baked by tools/bake_king_entrance.ts; its clock: king_entrance_times.gd). Behind GKING_INTRO, off: `--gkingintro=1`.
## Out of the tale he is built on: Death sits on the sick emperor's breast in his crown, and the clockwork bird is run down.
## HIS BED STANDS WHERE HIS THRONE DOES (`wait`), on the throne's own dais, from the moment the floor is laid; the throne is behind it all the
## while, not moved. Its curtains are closed; he is not to be seen; his clockwork bird is on a little table by it, not yet broken on the floor.
## No gate: it begins as the hero comes within `meet` tiles of the foot of his steps, and he walks to his mark (`walk`).
##   THE CURTAINS are dragged back by no hands, faces in the folds. HE LIES GASPING, and on his breast squats a little dark thing with his crown
##   on, his sword held upright before it; it turns its eyes to the hero, and goes on sitting. "Music! Music!" The bird: its key turns, tk, tk;
##   its spring jumps out. The thing looks back at the hero. HE HEAVES HIMSELF UP, his fist round its neck, tears the crown off it, crushes it to
##   fog, and stands on his steps, crown on and sword up, a king for one breath. Two thin hands come over his shoulder; then a face beside
##   his crown: the Hush on his back, as his fight has it. He comes down; as his foot takes the floor the bed sinks behind him into the
##   thing's grey dust, its posts last, and there is the throne; the bird lies broken where it always has.
## IT TOUCHES NOBODY, and his ground is the same ground as before. HIS OWN PICTURES ARE NOT TOUCHED: he is not seen till the last of this
## scene's pictures of him, which is his fight's own first one.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")

static var GKING_INTRO: bool = preload("res://scripts/late_flags.gd").of("boss_cines/gking", "GKING_INTRO", false)

const Iso := preload("res://scripts/iso.gd")
const T := preload("res://scripts/king_entrance_times.gd")
const LINE := "Music! Music!"
const FILE := "res://assets/monsters/king_entrance.json"
## (with HIM PAINTED ANEW, off: the same scene, his new figure in it: gking_anew.gd)
const FILE_ANEW := "res://assets/monsters/king_entrance_anew.json"
## (in his hall by the sea, off, keep_anew.gd: the same scene, its bed, its curtains and the bird painted anew: tools/keep_bed.ts)
const FILE_HALL := "res://assets/monsters/king_entrance_hall.json"
const Anew := preload("res://scripts/gking_anew.gd")
const DIR := "res://assets/monsters"
## (keep.ts: the throne's place from his own, where he waits today, straight down the hall from it; the foot of its steps, where this leaves
## him; the songbird's broken body and the little table, from the throne)
const FOOT := Vector2(0.0, 2.2)
const TABLE := Vector2(2.7, 2.9)
## (well to the side: whoever the hero is, out of the picture whole while it is close on the bed)
const MARK := Vector2(-2.4, 6.9)

const ENTRANCE := {
	"switch": "GKING_INTRO",
	"wait": {"at": "abed", "clip": "idle", "out": 0.1},
	"meet": 10.0,
	"walk": {"to": "mark", "until": 1.6},
	"cam": "cam",
	"long": T.LONG,
	"breath": 1.4,
	"no_ring": true,
	"zoom": 1.0, "ease": 7.0, "line_beside": 14.0,
	"light": {"r": 112.0, "a": 1.0, "up": 62.0, "pool": "#b8b0c8", "pool_a": 0.0, "pool_r": 40.0},
	## (the hero in the picture, out of it from the bed's close to his coming down, in again)
	"flips": 2,
	"beats": [
		{"t": T.CURTAINS, "do": "own", "fn": "low", "name": "f3_chains", "db": -9.0, "pitch": 1.5},
		{"t": T.CURTAINS, "do": "own", "fn": "low", "name": "gust", "db": -7.0, "pitch": 0.7},
		{"t": T.CURTAINS + 0.45, "do": "own", "fn": "low", "name": "step_carpet", "db": 0.0, "pitch": 0.5},
		{"t": T.CURTAINS + 0.9, "do": "own", "fn": "low", "name": "step_carpet", "db": 1.0, "pitch": 0.45},
		{"t": T.LOOK + 0.1, "do": "own", "fn": "low", "name": "hushed_aggro", "db": -8.0, "pitch": 0.75},
		{"t": T.BEG, "do": "own", "fn": "beg", "secs": T.BIRD - T.BEG - 0.3, "says": true},
		{"t": T.TK1, "do": "own", "fn": "low", "name": "ward_tick", "db": 6.0, "pitch": 1.0},
		{"t": T.TK2, "do": "own", "fn": "low", "name": "ward_tick", "db": 6.0, "pitch": 0.94},
		{"t": T.SPRING, "do": "own", "fn": "low", "name": "chain_snap", "db": 1.0, "pitch": 1.7},
		{"t": T.GRIP - 0.02, "do": "own", "fn": "low", "name": "hook", "db": -3.0, "pitch": 0.7},
		{"t": T.HEAVE, "do": "own", "fn": "heave", "name": "boss_roar", "db": 2.0},
		{"t": T.HEAVE + 0.05, "do": "own", "fn": "low", "name": "gust", "db": 1.0, "pitch": 0.8},
		{"t": T.HIGH - 0.02, "do": "sound", "name": "slam", "db": 2.0},
		{"t": T.HIGH, "do": "sound", "name": "break_wood", "db": -1.0},
		{"t": T.HIGH, "do": "kick", "n": 8.0},
		{"t": T.HIGH + 0.03, "do": "hold", "secs": 0.07},
		{"t": T.TEAR - 0.02, "do": "own", "fn": "low", "name": "atkSteel", "db": -6.0, "pitch": 1.3},
		{"t": T.CRUSH, "do": "own", "fn": "low", "name": "smoke_puff", "db": 3.0, "pitch": 0.7},
		{"t": T.CATCH, "do": "own", "fn": "low", "name": "atkSteel", "db": 0.0, "pitch": 0.75},
		{"t": T.HANDS + 0.1, "do": "own", "fn": "low", "name": "hushed_aggro", "db": -5.0, "pitch": 0.6},
		{"t": T.STEP - 0.65, "do": "name", "secs": 2.6, "at": 0.8},
		{"t": T.FLOOR, "do": "own", "fn": "low", "name": "step_stone", "db": 7.0, "pitch": 0.55},
		{"t": T.FLOOR, "do": "kick", "n": 2.5},
		{"t": T.SINK, "do": "own", "fn": "low", "name": "smoke_cloud", "db": -4.0, "pitch": 0.55},
		{"t": T.FLOOR + 0.58, "do": "own", "fn": "low", "name": "step_stone", "db": 5.0, "pitch": 0.6},
	],
}


static func file() -> String:
	if Anew.GKING_ANEW and load("res://scripts/keep_anew.gd").by_the_sea():
		return FILE_HALL
	return FILE_ANEW if Anew.GKING_ANEW else FILE


## (in his new fight his own voice)
static func heave(c, b: Dictionary) -> void:
	var V := preload("res://scripts/boss_voices.gd")
	if V.on(c.m):
		V.say(c.m.mgr.sfx, "gking_roar_1")
	else:
		c.m.mgr.sfx.play(str(b["name"]), float(b["db"]))


static func low(c, b: Dictionary) -> void:
	var sfx = c.m.mgr.sfx
	sfx.play(str(b["name"]), float(b["db"]))
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = float(b["pitch"])


## His line, in the dark floor at the bed's side: never over him or what sits on him (monster.gd _say_place keeps it where it is put).
static func beg(c, b: Dictionary) -> void:
	c.m.call_line(LINE, float(b["secs"]))
	# (its words down before the cut to the bird; his voice runs out over it)
	c.m._said_secs = float(b["secs"])
	c.m._said_t = float(b["secs"])
	var sc = scene_of(c.m)
	if sc != null:
		var at: Vector2 = (sc.at + Vector2(-126, -98) - c.m.position) / 2.0
		c.m._say_kept = {"frame": c.m._said_frame, "at": {"x": roundf(at.x), "y": roundf(at.y), "tail": false}}


static func scene_of(m):
	return m.get_meta("gking_scene") if m.has_meta("gking_scene") and is_instance_valid(m.get_meta("gking_scene")) else null


## His throne's place on this floor: its own piece's anchor in the hall's far wall, from where the songbird lies (keep.ts lays it two tiles to
## one side and 2.1 before it); nothing (his opening as today) where the floor is not laid so.
static func throne_of(m) -> Vector2:
	var land = m.mgr.map.land
	if land == null or land.get("keep") == null or land["keep"].get("bird") == null:
		return Vector2.INF
	var y := float(land["keep"]["bird"]["y"]) - 2.1
	for d in [0.0, -1.0]:
		var at := Vector2(m.world.x, y + d)
		if not m.mgr.main.look.stands_at(Iso.to_screen(at.x, at.y) / 2.0, 1.5).is_empty():
			return at
	return Vector2.INF


## (boss_cine.gd `wait`) His bed set on the throne's dais, and he at the foot of its steps, not to be seen.
static func abed(m) -> Dictionary:
	if not GKING_INTRO or m.mgr == null or m.mgr.map == null or m.mgr.main == null or m.mgr.main.look == null or scene_of(m) != null or not preload("res://scripts/ink.gd").words_here(file()):
		return {}
	var at := throne_of(m)
	if at == Vector2.INF:
		return {}
	var sc := Scene.new()
	sc.m = m
	sc.look = m.mgr.main.look
	sc.world = at
	sc.at = Iso.to_screen(at.x, at.y)
	sc.lay()
	m.set_meta("gking_scene", sc)
	m.mgr.add_child(sc)
	return {"at": at + FOOT, "face": Vector2(0, 1)}


static func mark(c) -> Vector2:
	var sc = scene_of(c.m)
	return sc.world + MARK if sc != null else c.hero.world


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## THE CAMERA (boss_cine.gd `cam`): the hall and the bed; in on the bed as its curtains go; close on him and the thing; cut to the bird, cut
## back; out with him as he heaves, and held on him; back, the hero in it again, as the bed goes down behind him.
static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	var t: float = c.t
	if sc == null:
		return {"at": c.hero.position + Vector2(0, -24), "zoom": 1.0}
	var O: Vector2 = sc.at
	var k := minf(V.x / 1266.0, V.y / 585.0)
	if t >= T.BIRD and t < T.BACK:
		# (a slow push; back a hair as the spring goes)
		var zb := lerpf(5.4, 5.8, _e(T.BIRD, T.SPRING, t))
		return {"at": Iso.to_screen(sc.world.x + TABLE.x, sc.world.y + TABLE.y) + Vector2(-38, -44), "zoom": zb * k}
	var at: Vector2 = (O + c.hero.position) / 2.0 + Vector2(0, -50)
	var z := 1.1
	var b := _e(0.35, T.LOOK - 0.1, t)
	at = at.lerp(O + Vector2(-4, -98), b)
	z = lerpf(z, 2.3, b)
	b = _e(T.LOOK - 0.35, T.LOOK + 0.24, t)
	at = at.lerp(O + Vector2(-42, -99), b)
	z = lerpf(z, 3.9, b)
	z += 0.1 * _e(T.LOOK, T.HAND, t)
	# (cut back from the bird: on the two of them alone)
	if t >= T.BACK:
		at = O + Vector2(-10, -99)
		z = 4.2
	b = _e(T.GRIP - 0.05, T.HIGH - 0.04, t)
	at = at.lerp(O + Vector2(-14, -80), b)
	z = lerpf(z, 2.92, b)
	z += 0.1 * _e(T.HIGH, T.CRUSH, t)
	b = _e(T.CRUSH, T.STAND + 0.1, t)
	at = at.lerp(O + Vector2(-16, -76), b)
	# (in on his head and his shoulders: what comes over them)
	b = _e(T.HANDS - 0.25, T.FACE + 0.1, t)
	at = at.lerp(O + Vector2(-18, -106), b)
	z = lerpf(z, 3.9, b)
	b = _e(T.STEP + 0.05, T.SINK + 0.35, t)
	at = at.lerp(O + Vector2(-92, -46), b)
	z = lerpf(z, 1.5, b)
	return {"at": at, "zoom": z * k}


## THE SCENE'S OWN PICTURES, by its clock, and everything put back at its end or cut short.
class Scene extends Node:
	## (the bed going down through the platform it stands on: what is under its foot's line, from its near corners, not drawn)
	const SINK := """shader_type canvas_item;
uniform float down = 0.0;
uniform vec2 foot;
varying vec2 w;
void vertex() { VERTEX.y += down; w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 p = w - foot;
	float line = p.x < 32.7 ? mix(-37.0, 13.5, (p.x + 67.0) / 99.7) : mix(13.5, -16.0, (p.x - 32.7) / 58.0);
	if (down > 0.0 && p.y > line) discard;
}"""
	var m
	var look
	var world: Vector2
	var at: Vector2
	var J: Dictionary
	var tex: Array = []
	var done := false
	var S := {}
	var _hid: Array = []
	var _puffs: Array = []
	var _dusted := false
	var _knocked := false
	var _veiled := false

	func _ready() -> void:
		# (after he has set his own picture for the frame)
		process_priority = 50

	func lay() -> void:
		J = JSON.parse_string(preload("res://scripts/ink.gd").words(load("res://scripts/boss_cines/gking.gd").file()))
		for n in J["sheets"]:
			tex.append(load(Ink.path(DIR + "/" + str(n))))
		var sh := Shader.new()
		sh.code = SINK
		for row in [["bed", 12.0], ["posts", 13.0], ["body", 14.0], ["curtains", 15.0], ["heap", 16.0]]:
			var s := _put(at, float(row[1]))
			if str(row[0]) in ["bed", "posts", "curtains"]:
				var q := ShaderMaterial.new()
				q.shader = sh
				q.set_shader_parameter("foot", at)
				s.material = q
			S[row[0]] = s
		S["bird"] = _put(Iso.to_screen(world.x + TABLE.x, world.y + TABLE.y), 0.0)
		_show("bed", int(J["pics"]["bed"][0]))
		_show("curtains", _pic("curtains", 0.0))
		_show("bird", _pic("bird", 0.0))
		# (the bird that lies broken on his floor: not yet)
		var bird: Dictionary = m.mgr.map.land["keep"]["bird"]
		_hid = look.stands_at(Iso.to_screen(float(bird["x"]), float(bird["y"])) / 2.0, 1.5)
		for n in _hid:
			n.visible = false

	func _put(where: Vector2, sort: float) -> Sprite2D:
		var s := Sprite2D.new()
		s.centered = false
		s.region_enabled = true
		s.position = where + Vector2(0, sort)
		s.set_meta("sort", sort)
		s.visible = false
		look.stands.add_child(s)
		return s

	func _show(key: String, i: int) -> void:
		var s: Sprite2D = S[key]
		_dress(s, i)
		s.visible = true

	func _dress(s: Sprite2D, i: int) -> void:
		var f: Array = J["frames"][i]
		var p: Dictionary = J["parts"][int(f[5])]
		Ink.wear(s, tex[int(f[0])])
		s.region_rect = Rect2(f[1], f[2], f[3], f[4])
		s.offset = -Vector2(p["ax"], p["ay"]) * float(p.get("density", 1)) - Vector2(0, float(s.get_meta("sort")))

	## The picture of a track at `t`: the last that has come.
	func _pic(track: String, t: float) -> int:
		var L: Array = J["tracks"][track]
		var lo := 0
		var hi := L.size() - 1
		while lo < hi:
			var mid := (lo + hi + 1) / 2
			if float(L[mid][0]) <= t + 0.0005:
				lo = mid
			else:
				hi = mid - 1
		return int(L[lo][1])

	func _process(dt: float) -> void:
		if not is_instance_valid(m) or m.dead:
			_clear()
			return
		var c = m.cine
		if c == null:
			# (played to its end: the last of the dust blows away over his fight's beginning; cut short, all of it is gone at once)
			if done and not _puffs.is_empty() and look != null:
				_drop_all_but_dust()
				_blow(dt)
				return
			_clear()
			return
		if c.waiting:
			m._sprite.visible = false
			# (at its first picture, so that the scene begins the moment the hero is there: boss_cine.gd begin)
			m._anim_t = 0.0
			return
		var t: float = c.t
		if t >= T.FIGHT:
			if not done:
				done = true
				S["body"].visible = false
				m._anim_t = 0.0
			m._sprite.visible = true
		else:
			m._sprite.visible = false
			if t >= T.CURTAINS:
				_show("body", _pic("body", t))
			if t < T.HEAVE:
				_show("curtains", _pic("curtains", t))
			else:
				# (out of the bed, he is before all of it)
				_ahead("body", 30.0 + 40.0 * smoothstep(T.STEP, T.FLOOR, t))
		_show("bird", _pic("bird", t)) if not _knocked else null
		if t >= T.BIRD and t < T.BACK:
			var q: Vector2 = Iso.to_screen(world.x + TABLE.x, world.y + TABLE.y)
			look.spot(q / 2.0 - Vector2(4, 20), 46.0, 1.0)
		if t >= T.HEAVE and not _knocked:
			_knock()
		if t >= T.CRUSH + 0.1 and t < T.SINK + 0.6:
			_show("heap", int(J["pics"]["heap"][0]))
		if t >= T.SINK:
			_sink(t)
		if t >= T.FIGHT - 0.2 and not _veiled:
			_veil()
		_blow(dt)

	func _ahead(key: String, sort: float) -> void:
		var s: Sprite2D = S[key]
		var was := float(s.get_meta("sort"))
		s.set_meta("sort", sort)
		s.position.y += sort - was
		s.offset.y -= sort - was

	## The table goes over as he heaves, out of the picture's edge: the bird lies where it always lies.
	func _knock() -> void:
		_knocked = true
		S["bird"].visible = false
		_show("bed", int(J["pics"]["bed"][1]))
		for n in _hid:
			if is_instance_valid(n):
				n.visible = true
		_hid = []

	## The bed down into the grey dust; its posts last.
	func _sink(t: float) -> void:
		if not _dusted:
			_dusted = true
			_show("posts", int(J["pics"]["posts"][0]))
			for i in 34:
				var u := float(i % 17) / 16.0
				var edge := Vector2(lerpf(-67.0, 32.7, u * 1.6), lerpf(-37.0, 13.5, u * 1.6)) if u < 0.625 else Vector2(lerpf(32.7, 90.0, (u - 0.625) / 0.375), lerpf(13.5, -16.0, (u - 0.625) / 0.375))
				var s := _put(at + edge, 20.0 + 3.0 * (i % 5))
				s.scale = Vector2.ONE * (1.0 if i < 17 else 1.0)
				_puffs.append({"s": s, "k": i % 3, "t": -0.022 * (i % 17) - (0.0 if i < 17 else 0.36), "long": 0.95 + 0.07 * (i % 4), "v": Vector2((u - 0.45) * 46.0, -13.0 - 9.0 * (i % 4))})
		var a := clampf((t - T.SINK) / 0.62, 0.0, 1.0)
		var b := clampf((t - T.SINK - 0.3) / 0.6, 0.0, 1.0)
		for key in ["bed", "curtains"]:
			S[key].material.set_shader_parameter("down", 215.0 * a * a)
			S[key].visible = a < 1.0
		S["posts"].material.set_shader_parameter("down", 215.0 * b * b)
		S["posts"].visible = b < 1.0
		S["heap"].modulate.a = 1.0 - smoothstep(0.25, 0.55, t - T.SINK)

	## The bed's dust rolling on over his head and his shoulders: under it this scene's last picture of him gives way to his fight's own first
	## (the same pose, but his face and the Hush's a little further round in the one than in the other).
	func _veil() -> void:
		_veiled = true
		var head: Vector2 = m.position + Vector2(-4, -100 if Anew.GKING_ANEW else -84)
		for q in [[Vector2(26, -20), 0, 0.0], [Vector2(12, 6), 1, -0.03], [Vector2(38, 8), 2, 0.02], [Vector2(20, -6), 1, 0.0]]:
			var s := _put(head + q[0], 190.0)
			_puffs.append({"s": s, "k": q[1], "t": q[2], "long": 0.78, "v": Vector2(-100.0, -5.0)})

	func _drop_all_but_dust() -> void:
		for s in S.values():
			if is_instance_valid(s):
				s.queue_free()
		S = {}
		if m.has_meta("gking_scene"):
			m.remove_meta("gking_scene")

	func _blow(dt: float) -> void:
		_puffs = _puffs.filter(func(p): return is_instance_valid(p["s"]) and float(p["t"]) < float(p["long"]) + 0.05)
		for p in _puffs:
			var s: Sprite2D = p["s"]
			p["t"] = float(p["t"]) + dt
			var k := float(p["t"]) / float(p["long"])
			s.visible = k >= 0.0 and k < 1.0
			if s.visible:
				s.position += (p["v"] as Vector2) * dt
				_dress(s, int(J["pics"]["puff%d" % int(p["k"])][clampi(int(k * 8.0), 0, 7)]))

	func _clear() -> void:
		for n in _hid:
			if is_instance_valid(n):
				n.visible = true
		_hid = []
		for s in S.values() + _puffs.map(func(p): return p["s"]):
			if is_instance_valid(s):
				s.queue_free()
		S = {}
		_puffs = []
		tex = []
		if is_instance_valid(m):
			m._sprite.visible = true
			if m.has_meta("gking_scene"):
				m.remove_meta("gking_scene")
		set_process(false)
		queue_free()
