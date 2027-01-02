## THE CRIER'S ENTRANCE (floor 11), for boss_cine.gd: HIS HORN (its art: src/art/crier_scene.ts and crier_square.ts, baked by
## tools/bake_crier_entrance.ts). CRIER_INTRO, on: `--crierintro=0` for a run without.
## HE STANDS FAR OFF IN HIS SQUARE as you come in by the lane (`wait`), the herald's banners and his lanterns out along the house fronts.
## No gate: it begins as the hero comes within `meet` tiles. HE MARCHES OUT, heels ringing; halts, CRACK; looks you down and up; clears his
## throat. He lifts the great trumpet in both hands and BREATHES IN, and in: everything leans to him, the hero dragged a step; at the fullest a
## button goes off his coat, up, down, "tink", and THE BLAST (28 Dec 2026: “So he needs a big horn blast sound”; no sound is taken away for it):
## a storm in a cone out of the brass, down the square and along the house front, each thing torn off as it comes to it and all of it blown
## the one way, the hero pushed back in the midst of it. His line over it, the horn's own word. The last slate drops as its echo goes.
## IT HARMS NOBODY. What the storm took from the fronts stays gone (they are his scene's own things; nothing of them stands on the floor); the
## market stall, blown inside out, is as it was before the fight begins.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")

static var CRIER_INTRO: bool = preload("res://scripts/late_flags.gd").of("boss_cines/crier", "CRIER_INTRO", true)

const Iso := preload("res://scripts/iso.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const T := preload("res://scripts/crier_entrance_times.gd")
## (HE PAINTED ANEW, off: the same scene, his new figure: crier_anew.gd)
const Anew := preload("res://scripts/crier_anew.gd")
const AnewAt := preload("res://scripts/crier_anew_entrance_at.gd")
## (HIS NEW FIGHT, off: its body here too, the great bell on his back, and what the storm tears off by the hand that painted his new square: src/art/crier_fight_scene.ts, crier_torn.ts)
const FightAt := preload("res://scripts/crier_fight_entrance_at.gd")


static func fights() -> bool:
	return Anew.CRIER_ANEW and Anew.fights()

const DIR := "res://assets/monsters"
const LINE := "HROOOOOOOM!"
## (his own lengths to a tile)
const TILE := 39.19
## (the way from the hero to him: src/art/crier_scene.ts SCENE_WAY, turned about)
const WAY := Vector2(0.4695, -0.8829)
## (where the hero stands for it, from the middle of his ground; how far off he halts)
const MARK := Vector2(-9.9, 0.6)
const FAR := 7.0
## (how far the hero is dragged to him, and then pushed away, tiles)
const DRAG := 0.5
const PUSH := 1.5
## (how fast the storm goes down the square, tiles a second; and when it is on the hero)
const FRONT := 11.0
const REACHES := T.SHOUT + 0.3

const ENTRANCE := {
	"switch": "CRIER_INTRO",
	"wait": {"at": "far_off", "clip": "idle", "out": 0.1},
	"meet": 11.9,
	"walk": {"to": "mark", "until": 1.3},
	"cam": "cam",
	"long": T.LONG,
	"breath": 1.4,
	"no_ring": true,
	"zoom": 1.0, "ease": 7.0, "line_beside": 13.0, "line_gap": 75.0, "walks": true,
	"light": {"r": 120.0, "a": 1.0, "up": 34.0, "pool": "#ffb080", "pool_a": 0.2, "pool_r": 66.0, "pool_from": 0.0, "pool_in": 0.3},
	"beats": [
		{"t": 0.0, "do": "clip", "clip": "march"},
		{"t": 0.0, "do": "sound", "name": "breeze", "db": -2.0},
		{"t": 0.25, "do": "sound", "name": "door", "db": -14.0},
		{"t": T.HEELS[0], "do": "own", "fn": "heel"},
		{"t": T.HEELS[1], "do": "own", "fn": "heel"},
		{"t": T.HEELS[2], "do": "own", "fn": "heel"},
		{"t": T.HEELS[3], "do": "own", "fn": "heel"},
		{"t": T.ACT, "do": "clip", "clip": "act"},
		{"t": T.CRACK, "do": "own", "fn": "crack"},
		{"t": T.CRACK, "do": "kick", "n": 2.6},
		{"t": T.COUGH, "do": "own", "fn": "cough"},
		{"t": T.LIPS + 0.03, "do": "own", "fn": "draught", "pitch": 0.72, "db": -4.0},
		{"t": T.LIPS + 0.37, "do": "own", "fn": "draught", "pitch": 0.62, "db": -1.0},
		{"t": T.LIPS + 0.73, "do": "own", "fn": "draught", "pitch": 0.5, "db": 2.0},
		{"t": T.SHOUT - 0.8, "do": "sound", "name": "cf_swell", "db": 0.0},
		{"t": T.SHOUT, "do": "own", "fn": "blast"},
		{"t": T.POP, "do": "sound", "name": "click", "db": 2.0},
		{"t": T.TINK, "do": "sound", "name": "coin", "db": 0.0},
		{"t": T.SHOUT, "do": "kick", "n": 8.0},
		{"t": T.SHOUT + 0.06, "do": "own", "fn": "his_line", "secs": T.SHOUT_END - T.SHOUT + 0.1, "says": true},
		{"t": T.SHOUT + 0.3, "do": "kick", "n": 6.0},
		{"t": T.SHOUT + 0.65, "do": "kick", "n": 5.0},
		{"t": T.SHOUT + 1.0, "do": "kick", "n": 4.0},
		{"t": T.SHOUT + 1.35, "do": "kick", "n": 3.0},
		{"t": T.CLINK, "do": "sound", "name": "break_pottery", "db": -5.0},
		{"t": T.CLINK + 0.03, "do": "sound", "name": "f11_pigeons", "db": -1.0},
		{"t": T.CLINK + 0.12, "do": "sound", "name": "bell_muffled", "db": -6.0},
		{"t": T.CLINK + 0.2, "do": "own", "fn": "hum"},
		{"t": T.CLINK - 0.45, "do": "name", "secs": 3.2, "at": 0.8},
	],
}


static func _at_pitch(c, name: String, db: float, pitch: float) -> void:
	var sfx = c.m.mgr.sfx
	sfx.play(name, db)
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = pitch


static func heel(c, _b) -> void:
	_at_pitch(c, "step_stone", 5.0, 0.8)
	c.hero.kick(0.7)
	# (the great bell on his back knocks once, dull, with each heel)
	if fights():
		_at_pitch(c, "bell_muffled", -13.0, 0.62)


## The great bell, that swung all through the blast, hums itself out.
static func hum(c, _b) -> void:
	if fights():
		_at_pitch(c, "bell_ring", -7.0, 0.34)


static func crack(c, _b) -> void:
	_at_pitch(c, "step_stone", 8.0, 1.25)
	_at_pitch(c, "atkStone", -8.0, 1.5)


static func cough(c, _b) -> void:
	_at_pitch(c, "crier_hurt", -7.0, 0.85)


static func draught(c, b) -> void:
	_at_pitch(c, "gust", float(b["db"]), float(b["pitch"]))


## THE BLAST: the one of his fight (act2/crier_fight.gd), let go as his breath is out; its echo runs on.
static func blast(c, _b) -> void:
	var takes: Array = c.m.mgr.sfx._takes_of("cf_horn")
	if takes.is_empty():
		return
	var p := AudioStreamPlayer.new()
	p.bus = &"Effects"
	p.stream = takes[0]
	c.add_child(p)
	p.finished.connect(p.queue_free)
	p.play()


## His line, the horn's own word, as large as any.
static func his_line(c, b) -> void:
	c.m.say(LINE, float(b["secs"]))


static func scene_of(m):
	return m.get_meta("crier_scene") if m.has_meta("crier_scene") and is_instance_valid(m.get_meta("crier_scene")) else null


static func mark(c) -> Vector2:
	var sc = scene_of(c.m)
	return sc.mark if sc != null else c.hero.world


static func figure(name: String):
	var data: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [DIR, name]))
	return BakedFigure.new(DIR, name, data["info"])


## HE WAITS FAR OFF, his square dressed. {} (his opening as today) where the ground is not as it was when this was made.
static func far_off(m) -> Dictionary:
	if not CRIER_INTRO or m.mgr == null or m.mgr.map == null or m.mgr.map.land == null or m.mgr.main == null or m.mgr.main.look == null or scene_of(m) != null:
		return {}
	var area = m.mgr.map.area("boss")
	if area == null or not preload("res://scripts/ink.gd").words_here(DIR + "/crier_entrance.json"):
		return {}
	var mk := Vector2(area["blob"]["x"], area["blob"]["y"]) + MARK
	for d in [-PUSH, 0.0, FAR, FAR + T.MARCHED * 0.5, FAR + T.MARCHED]:
		var p: Vector2 = mk + WAY * d
		if not m.mgr.map.walkable(floori(p.x), floori(p.y)) or not m.mgr.clear(p.x, p.y, 0.4):
			return {}
	var sc := Scene.new()
	sc.m = m
	sc.look = m.mgr.main.look
	sc.mark = mk
	sc.halt = mk + WAY * FAR
	sc.own_art = m.art
	var own = load("res://scripts/boss_cines/crier.gd")
	sc.art = own.figure(Anew.NEXT_FIGHT if fights() else Anew.NEXT if Anew.CRIER_ANEW else "crier_entrance")
	var torn := "crier_fight_entrance_props" if fights() else "crier_entrance_props"
	sc.props = own.figure(torn)
	sc.pics = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [DIR, torn]))["pics"]
	m.art = sc.art
	m.set_meta("crier_scene", sc)
	m.mgr.add_child(sc)
	return {"at": sc.halt + WAY * T.MARCHED, "face": -WAY}


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## THE CAMERA (boss_cine.gd `cam`): in on the two of them as he marches out; closer with every draught of his breath; thrown back by the shout,
## and held there; out again to both.
static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	var t: float = c.t
	var him: Vector2 = c.hero.position
	if sc == null:
		return {"at": him + Vector2(0, -24), "zoom": 1.0}
	var k := minf(V.x / 1266.0, V.y / 585.0)
	var h: Vector2 = Iso.to_screen(sc.halt.x, sc.halt.y)
	var at: Vector2 = ((him + sc.his_at(t)) / 2.0 + Vector2(0, -40)).lerp(h + Vector2(-118, -66 if fights() else -52), _e(0.7, T.CRACK, t))
	var z := lerpf(1.1, 1.8, _e(0.2, T.CRACK, t))
	var b := _e(T.LIFTS, T.FULL, t)
	# (HE PAINTED ANEW: his trumpet is as long as he is, and its bell stays in the picture as he holds it up)
	at = at.lerp(h + (Vector2(-140, -109) if fights() else Vector2(-125, -76) if Anew.CRIER_ANEW else Vector2(-112, -54)), b)
	z = lerpf(z, 1.6 if fights() else 1.82 if Anew.CRIER_ANEW else 2.2, b)
	b = _e(T.SHOUT - 0.02, T.SHOUT + 0.1, t)
	at = at.lerp(h + (Vector2(-150, -78) if fights() else Vector2(-150, -52)), b)
	z = lerpf(z, 1.65 if fights() else 1.9, b)
	b = _e(T.SHOUT_END + 0.1, T.PROUD, t)
	at = at.lerp(h + Vector2(-135, -50), b)
	z = lerpf(z, 1.75, b)
	b = _e(T.LONG - 0.7, T.LONG, t)
	at = at.lerp((him + h) / 2.0 + Vector2(0, -36), b)
	z = lerpf(z, 1.15, b)
	return {"at": at, "zoom": z * k}


## THE SCENE'S OWN THINGS, by its clock: his march, his square's things and what becomes of each, the air he draws in, the storm, the hero in it.
class Scene extends Node:
	const DUST := ["#efe4d2", "#cdbfae", "#a39488", "#756a72"]
	## (what the air carries: the dust of the stones, and the stones' own greys)
	const GRIT := ["#cdbfae", "#a39488", "#b9aca4", "#8f8490"]
	const THINGS := ["rag", "dead", "rag", "dead", "apple", "dead", "rag", "hat"]
	## (along the west front, x of its wall: [what, how far along it from where he halts])
	const FRONTS := [["b", -5.0], ["l", -2.9], ["b", 2.0], ["l", 3.8], ["b", 9.6], ["l", 11.4], ["b", 13.2], ["b", 16.0]]
	const SHUTTERS := [["shutLo", -4.1], ["shutHi", 3.34], ["shutLo", 10.3], ["shutHi", 13.0]]
	const WALL := 82.05
	const EAVES := 176.0
	const STALL := Vector2(996.0, 2178.0)
	const LINEN := [Vector2(972.0, 2105.5), Vector2(924.0, 2148.5)]
	var m
	var look
	var art
	var own_art
	var props
	var pics: Dictionary
	var mark: Vector2
	var halt: Vector2
	var done := false
	var t := -1.0
	## [{s, kind, d (tiles from the bell), y}]
	var _hung: Array = []
	var _glows: Array = []
	var _stall: Node2D
	var _stall_own: Sprite2D
	var _linen: Array = []
	## (everything loose: {k (its pictures), from (floor), z, d, v (floor), vz, g, spin, at0 (when it goes), rest (drawn lying till then), big})
	var _loose: Array = []
	var _air: Node2D
	var _back: Node2D
	var _ground: Node2D
	var _tex := {}
	## (his trumpet's mouth at his fullest and as he shouts, and where the button goes from: his figure's own)
	var bell_full: Vector3 = FightAt.BELL_FULL if load("res://scripts/boss_cines/crier.gd").fights() else AnewAt.BELL_FULL if Anew.CRIER_ANEW else T.BELL_FULL
	var bell: Vector3 = FightAt.BELL if load("res://scripts/boss_cines/crier.gd").fights() else AnewAt.BELL if Anew.CRIER_ANEW else T.BELL
	var button: Vector3 = FightAt.BUTTON if load("res://scripts/boss_cines/crier.gd").fights() else AnewAt.BUTTON if Anew.CRIER_ANEW else T.BUTTON

	func _ready() -> void:
		process_priority = 50
		_dress()

	func his_at(at: float) -> Vector2:
		var w: Vector2 = halt + WAY * maxf(0.0, T.MARCHED - T.PACE * maxf(0.0, at))
		return Iso.to_screen(w.x, w.y)

	## A point of his (toward the hero, to his left, up) on the screen, he being where he halts.
	func _his(p: Vector3) -> Vector2:
		var f := -WAY
		var w: Vector2 = halt + (f * p.x + Vector2(f.y, -f.x) * p.y) / TILE
		return Iso.to_screen(w.x, w.y) - Vector2(0, p.z)

	## The floor under the trumpet's mouth as he shouts: where the storm comes from.
	func _mouth() -> Vector2:
		return halt - WAY * (bell.x / TILE)

	func _h(i: int, n: int) -> float:
		return fposmod(sin(float(i) * 12.9898 + float(n) * 78.233) * 43758.5453, 1.0)

	func pic(key: String, i: int) -> Dictionary:
		var id := int(pics[key][i % (pics[key] as Array).size()])
		if not _tex.has(id):
			var f: Array = props._frames[id]
			var p: Dictionary = props._parts[int(f[5])]
			var tex := AtlasTexture.new()
			tex.atlas = props.sheets[int(f[0])]
			tex.region = Rect2(f[1], f[2], f[3], f[4])
			_tex[id] = {"tex": tex, "offset": -Vector2(p["ax"], p["ay"]) * float(p.get("density", 1))}
		return _tex[id]

	## (`before`: sorted so far down the screen from its own foot)
	func _put(key: String, i: int, where: Vector2, before := 3.0) -> Sprite2D:
		var s := Sprite2D.new()
		s.centered = false
		s.position = where + Vector2(0, before)
		s.set_meta("before", before)
		_as(s, key, i)
		look.stands.add_child(s)
		return s

	func _as(s: Sprite2D, key: String, i: int) -> void:
		var f := pic(key, i)
		Ink.wear(s, f["tex"])
		s.offset = f["offset"] - Vector2(0, float(s.get_meta("before")))

	# --- his square, dressed ---
	func _dress() -> void:
		var mouth := _mouth()
		for e in FRONTS:
			var w := Vector2(WALL, halt.y + float(e[1]))
			var s := _put("hang" if e[0] == "b" else "lit", 0, Iso.to_screen(w.x, w.y))
			_hung.append({"s": s, "kind": e[0], "d": w.distance_to(mouth), "w": w, "behind": float(e[1]) < 0.0})
			if e[0] == "l":
				var g := Sprite2D.new()
				g.texture = Glow.tex()
				g.material = Glow.added()
				g.position = Iso.to_screen(w.x, w.y) + Vector2(18, -72)
				g.scale = Vector2.ONE * (120.0 / g.texture.get_width())
				g.modulate = Color("#ffb060", 0.42)
				g.z_index = 51
				look.stands.add_child(g)
				_hung.back()["glow"] = g
		for e in SHUTTERS:
			var w := Vector2(WALL - 0.02, halt.y + float(e[1]))
			var s := _put(e[0], 0, Iso.to_screen(w.x, w.y), 2.0)
			s.visible = false
			_hung.append({"s": s, "kind": e[0], "d": w.distance_to(mouth), "w": w, "behind": float(e[1]) < 0.0})
		for n in look.stands.get_children():
			if n is Sprite2D and n.region_enabled:
				if n.position.distance_to(STALL) < 3.0 and n.region_rect.size == Vector2(120, 140):
					_stall = n
				elif n.region_rect.size == Vector2(40, 82) and LINEN.any(func(q): return n.position.distance_to(q) < 2.0):
					_linen.append(n)
		_scatter(mouth)
		_ground = Node2D.new()
		_ground.draw.connect(_draw_ground)
		look.flat_layer.add_child(_ground)
		# (the storm behind the hero, and before them)
		_back = Node2D.new()
		_back.draw.connect(_draw_back)
		look.stands.add_child(_back)
		_air = Node2D.new()
		_air.z_index = 1
		_air.draw.connect(_draw_air)
		look.stands.add_child(_air)

	func _go(key: String, from: Vector2, z: float, d: float, late := 0.0, rest := true, seed := 0) -> void:
		# (nothing lies where the hero comes to stand, nor behind them, where it would seem to be on them)
		if rest:
			var off := Iso.to_screen(from.x, from.y) - Iso.to_screen(mark.x, mark.y)
			if absf(off.x) < 46.0 and off.y > -84.0 and off.y < 26.0:
				return
		var way: Vector2 = (from - _mouth()).normalized()
		# (all of it goes the one way: out from the brass, and gathered in to the way he shouts)
		way = (way * 0.5 - WAY).normalized()
		_loose.append({"k": key, "from": from, "z": z, "at0": T.SHOUT + d / FRONT + late, "v": way * (8.5 + 6.0 * _h(seed, 1)), "vz": 60.0 + 130.0 * _h(seed, 2),
			"g": 330.0 + 160.0 * _h(seed, 3), "spin": 1.6 + 2.6 * _h(seed, 4), "i": int(8.0 * _h(seed, 5)), "rest": rest, "seed": seed})

	func _scatter(mouth: Vector2) -> void:
		var f := -WAY
		var l := Vector2(f.y, -f.x)
		for i in 44:
			var d := 1.6 + 11.0 * sqrt(_h(i, 11))
			var p: Vector2 = mouth + f * d + l * (_h(i, 12) - 0.5) * (2.0 + d * 0.9)
			if m.mgr.map.walkable(floori(p.x), floori(p.y)):
				_go(THINGS[i % 8] if i != 15 and i != 23 and i != 39 else "dead", p, 0.0, d, 0.0, true, i)
		# (and what lies between the two of them, that the breath rolls to his feet)
		for i in 20:
			var p2: Vector2 = mouth + f * (0.4 + 3.6 * _h(i, 91)) + l * (_h(i, 92) - 0.5) * 6.4
			_go(["rag", "dead", "dead", "rag", "apple"][i % 5], p2, 0.0, maxf(0.2, p2.distance_to(mouth)), 0.0, true, 500 + i)
		_go("hat", mouth + f * 2.0 + l * 1.5, 0.0, 2.5, 0.0, true, 540)
		# (and more of the same torn up from under it all the while it lasts, to go past the hero on both sides)
		for i in 46:
			var d2 := 0.8 + 3.2 * _h(i, 13)
			var side := (0.5 + 1.5 * _h(i, 14)) * (1.0 if i % 2 else -1.0)
			_go(["slate", "rag", "dead", "slate", "apple", "rag", "dead"][i % 7], mouth + f * d2 + l * side * minf(1.0, d2 / 3.0), 4.0, d2, 0.12 + 1.15 * float(i) / 46.0, false, 400 + i)
		# (the slates, row by row up the roof, each row a little after the one under it)
		for r in 4:
			for j in 16:
				var i2 := 100 + r * 16 + j
				var y := halt.y - 3.0 + 12.5 * (j + 0.5 * (r % 2)) / 16.0
				var w := Vector2(WALL + 0.25, y)
				_go("slate", w, EAVES + r * 7.0, w.distance_to(mouth), 0.12 + 0.2 * r, false, i2)
				_loose.back()["vz"] = -110.0 - 90.0 * _h(i2, 6)
				_loose.back()["g"] = 210.0
		for e in _hung:
			var i3 := 200 + _hung.find(e)
			if e["kind"] == "b" and not e["behind"]:
				_go("cloth", e["w"], 0.0, e["d"], 0.55, false, i3)
				_loose.back()["cloth"] = true
				_loose.back()["z"] = 96.0
				_loose.back()["g"] = 60.0
			elif str(e["kind"]).begins_with("shut"):
				_go("leaf", e["w"], 88.0 if e["kind"] == "shutHi" else 34.0, e["d"], 0.3, false, i3)
		for i in LINEN.size():
			var q: Vector2 = Iso.to_world(LINEN[i])
			_go("linen", q, 60.0, q.distance_to(mouth), 0.28, false, 300 + i)
			_loose.back()["g"] = 80.0

	# --- by the clock ---
	func _process(_dt: float) -> void:
		if not is_instance_valid(m) or m.dead:
			_clear()
			return
		var c = m.cine
		if c == null:
			_clear()
			return
		_warm()
		if c.waiting:
			# (rocking on his heels, till you are near: then still, as his march begins from)
			var near: bool = m.mgr.hero != null and m.world.distance_to(m.mgr.hero.world) < 14.5
			if near and (has_meta("stood") or fmod(float(m._anim_t), 3.0) < 0.12):
				set_meta("stood", true)
				m._anim_t = 0.0
			_sway(Time.get_ticks_msec() / 1000.0)
			if not has_meta("laid"):
				set_meta("laid", true)
				_ground.queue_redraw()
			return
		t = maxf(0.0, float(c.t))
		if t >= T.LONG - 0.001:
			_clear()
			return
		if str(m._list) == "march":
			m._anim_t = t + 0.002
		elif str(m._list) == "act":
			m._anim_t = t - T.ACT + 0.002
		m.world = halt + WAY * maxf(0.0, T.MARCHED - T.PACE * t)
		m.face = -WAY
		m._place()
		m._show()
		# (thrown into the shout he is a third lower than he stands: his line goes down with him)
		if Anew.CRIER_ANEW and t >= T.SHOUT - 0.05 and t < T.SHOUT_END + 0.2:
			m._sprite.set_meta("top", 42.0)
		m._sprite.self_modulate = Color(1.12, 1.1, 1.08) if Anew.CRIER_ANEW else Color(1.4, 1.36, 1.32)
		_sway(t)
		_fronts_step()
		_hero_step(c)
		_back.position = Vector2(0, c.hero.position.y - 3.0)
		_back.queue_redraw()
		_air.queue_redraw()
		_ground.queue_redraw()

	func _warm() -> void:
		if own_art != null and own_art.near and m.mgr.hero != null and m.world.distance_to(m.mgr.hero.world) < 22.0:
			m.mgr._far_for[own_art.name] = 0.0
			own_art.fetch()
			own_art.collect()

	func _sway(at: float) -> void:
		if t >= T.LIPS:
			return
		for i in _hung.size():
			var e: Dictionary = _hung[i]
			if e["kind"] == "b":
				_as(e["s"], "hang", int(at * 5.0 + i) % 4)

	func _fronts_step() -> void:
		var fr := int(t * 15.0)
		for i in _hung.size():
			var e: Dictionary = _hung[i]
			var s: Sprite2D = e["s"]
			var u: float = t - T.SHOUT - float(e["d"]) / FRONT
			var hard: bool = not e["behind"]
			if e["kind"] == "b":
				if u >= 0.0 and hard:
					_as(s, "flat" if u < 0.55 else "arm", fr + i)
				elif t >= T.LIPS + 0.3 and t < T.SHOUT:
					_as(s, "lean", int(t * 7.0) + i)
				elif t >= T.SHOUT:
					_as(s, "hang", fr + i)
			elif e["kind"] == "l":
				if u >= 0.0 and hard:
					_as(s, "out" if t < T.SHOUT_END else "hung" if pics.has("hung") else "dead", fr + i)
					e["glow"].visible = false
				elif t >= T.LIPS + 0.3 and t < T.SHOUT:
					_as(s, "drawn", 0)
				elif t >= T.SHOUT and not hard:
					_as(s, "lit", 0)
			elif u >= 0.0:
				s.visible = true
				_as(s, e["kind"], 0 if u < 0.07 else 1 if u < 0.3 else 2)
		# (the washing on its line leans to him with the breath, hung from its top)
		for n in _linen:
			if is_instance_valid(n) and t >= T.LIPS and t < T.CLINK:
				var lean := (-0.5 * _ease(T.LIPS + 0.2, T.FULL, t) + 0.05 * sin(t * 13.0)) if t < T.SHOUT else 0.6
				_lean(n, lean)
		for n in _linen:
			if is_instance_valid(n) and t >= T.SHOUT + 0.28 + Vector2(Iso.to_world(n.position)).distance_to(_mouth()) / FRONT:
				n.visible = false
		# (the stall's awning, over its back beam and inside out, straining there; and flopped back as the storm goes)
		# (floor 11 painted anew: the place's own stall, step by step)
		if look.anew != null and look.anew.has_variant("blown"):
			var w3: Vector2 = Iso.to_world(STALL)
			var u3: float = t - T.SHOUT - w3.distance_to(_mouth()) / FRONT
			var up3 := int(u3 * 30.0) if t < T.SHOUT_END else int((T.SHOUT_END + 0.3 - t) * 16.0)
			look.anew.show_variant("blown", 0.0 if u3 < 0.0 else clampi(up3, 0, 4) / 4.0 if up3 < 5 or t >= T.SHOUT_END else (3 + fr % 2) / 4.0)
		if _stall != null and is_instance_valid(_stall):
			var w: Vector2 = Iso.to_world(STALL)
			var u2: float = t - T.SHOUT - w.distance_to(_mouth()) / FRONT
			var on := u2 >= 0.0 and t < T.SHOUT_END + 0.35
			if on and _stall_own == null:
				_stall_own = _put("awning", 0, _stall.position, 0.0)
			_stall.visible = not on
			if _stall_own != null:
				_stall_own.visible = on
				var up := int(u2 * 30.0) if t < T.SHOUT_END else int((T.SHOUT_END + 0.3 - t) * 16.0)
				_as(_stall_own, "awning", clampi(up, 0, 4) if up < 5 or t >= T.SHOUT_END else 3 + fr % 2)

	func _lean(n: Sprite2D, a: float) -> void:
		if not n.has_meta("at"):
			n.set_meta("at", n.position)
		n.skew = a
		n.position = Vector2(n.get_meta("at")) + Vector2(n.offset.y * sin(a), n.offset.y * (1.0 - cos(a)))

	## THE HERO IN IT: dragged half a step to him by the breath; pushed back by the shout with the feet dug in, rocked back as every hero is by a
	## blow (their own `reel`, a fifth of the way in: the one rule for all six).
	func _hero_step(c) -> void:
		var h = c.hero
		if not is_instance_valid(h) or not h.alive or t < T.LIPS:
			return
		var drag: float = DRAG * _ease(T.LIPS + 0.3, T.FULL, t)
		var push: float = (DRAG + PUSH) * (1.0 - pow(1.0 - clampf((t - REACHES) / 1.25, 0.0, 1.0), 2.0))
		var to: Vector2 = mark + WAY * (drag - push)
		if h._clear(to.x, to.y):
			h.world = to
		var struck := t >= REACHES - 0.03 and t < T.SHOUT_END + 0.08
		h.fling_pic = [46, 0.2] if struck else []
		h.scene_wind = 3.2 if struck else (-1.1 * _ease(T.LIPS, T.LIPS + 0.5, t) if t < T.SHOUT else 0.0)

	func _ease(a: float, b: float, x: float) -> float:
		var v := clampf((x - a) / (b - a), 0.0, 1.0)
		return v * v * (3.0 - 2.0 * v)

	# --- drawn by the clock: small square dots, on the game's own grid of two ---
	func _dot(on: Node2D, p: Vector2, s: float, col: Color) -> void:
		on.draw_rect(Rect2((p / 2.0).floor() * 2.0, Vector2(s, s)), col)

	func _draw_ground() -> void:
		for e in _loose:
			if e["rest"] and t < T.LIPS + 0.2:
				var p: Vector2 = e["from"]
				var f := pic(e["k"], int(e["i"]))
				Ink.among(_ground, f["tex"], &"crier_scene")
				_ground.draw_texture(f["tex"], (Iso.to_screen(p.x, p.y) - Vector2(0, 4.0)).round() + f["offset"], Color(0.82, 0.8, 0.84))
		if t < REACHES or not is_instance_valid(m) or m.cine == null:
			return
		# (two furrows from the hero's heels)
		var h = m.cine.hero
		if not is_instance_valid(h):
			return
		var a: Vector2 = mark + WAY * DRAG
		var n := int(a.distance_to(h.world) * 26.0)
		var fade := 1.0 - _ease(T.PROUD, T.LONG - 0.1, t)
		var side := Vector2(-WAY.y, WAY.x) * 0.17
		for g in [-1.0, 1.0]:
			for i in n:
				var w: Vector2 = a.lerp(h.world, float(i) / n) + side * g
				var p := Iso.to_screen(w.x, w.y)
				_dot(_ground, p, 4.0, Color(0.09, 0.07, 0.11, 0.75 * fade))
				if _h(i, 40) > 0.35:
					_dot(_ground, p + Vector2(0, 4.0 if g > 0.0 else -4.0), 2.0, Color(DUST[1 if _h(i, 41) > 0.5 else 2], 0.9 * fade))

	func _draw_air() -> void:
		if t < 0.0:
			return
		if t >= T.LIPS + 0.05 and t < T.HUSH:
			_draw_breath()
		if t >= T.POP and t < T.SHOUT + 0.1:
			_draw_button()
		if t >= T.SHOUT and t < T.SHOUT_END + 0.8:
			_billows(_air, true)
			_draw_storm()
		for e in _loose:
			_draw_loose(e, _air, true)
		if t >= T.CLINK - 0.42:
			_draw_last()

	func _scrap(key: String, i: int, p: Vector2, turn := 0.0, a := 1.0, on: Node2D = null) -> void:
		if on == null:
			on = _air
		var f := pic(key, i)
		on.draw_set_transform((p - on.position).round(), turn, Vector2.ONE)
		Ink.among(on, f["tex"], &"crier_scene")
		on.draw_texture(f["tex"], f["offset"], Color(1, 1, 1, a))
		on.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	## Where a thing lying in the square is by now: rolled and hopped along the stones toward the trumpet by his breath. [the floor, how high, which picture]
	func _drawn_in(e: Dictionary, at: float) -> Array:
		var from: Vector2 = e["from"]
		var i: int = e["seed"]
		# (to the stones under the bell as he holds it up)
		var to: Vector2 = halt - WAY * 1.5
		var far := from.distance_to(to)
		var late := 0.12 * _h(i, 15) + 0.02 * far
		var q := clampf((at - T.LIPS - 0.2 - late) / 1.45, 0.0, 1.0)
		var go := minf(maxf(0.0, far - 0.5 - 1.2 * _h(i, 16)), 2.4 + 2.4 * _h(i, 17)) * q * q
		var hop := absf(sin(go * (2.6 + _h(i, 18)))) * 13.0 * q
		return [from + (to - from).normalized() * go, hop, int(e["i"]) + int(go * 5.0)]

	## So high after `u` seconds thrown up at `v`, falling by `g`, and bounced off the stones.
	func _bounced(z: float, v: float, g: float, u: float) -> float:
		for n in 4:
			var hit := (v + sqrt(maxf(0.0, v * v + 2.0 * g * z))) / g
			if u <= hit:
				return z + v * u - 0.5 * g * u * u
			u -= hit
			v = (g * hit - v) * 0.52
			z = 0.0
		return 0.0

	func _draw_loose(e: Dictionary, on: Node2D, near: bool) -> void:
		# (each before the hero or behind, by where it is on the stones)
		var line: float = _back.position.y + 3.0
		var u: float = t - float(e["at0"])
		if u > 1.5 or (u < 0.0 and (not e["rest"] or t < T.LIPS + 0.2)):
			return
		if u < 0.0:
			var n := _drawn_in(e, t)
			var g := Iso.to_screen(n[0].x, n[0].y)
			if (g.y > line) == near:
				_scrap(e["k"], n[2], g - Vector2(0, 4.0 + float(n[1])), 0.0, 1.0, on)
			return
		var from: Vector2 = e["from"]
		var i0: int = e["i"]
		if e["rest"]:
			var n := _drawn_in(e, float(e["at0"]))
			from = n[0]
			i0 = n[2]
		var w: Vector2 = from + Vector2(e["v"]) * (u + 0.5 * u * u)
		var z := _bounced(float(e["z"]), float(e["vz"]), float(e["g"]), u)
		var foot := Iso.to_screen(w.x, w.y)
		if (foot.y > line) == near:
			_scrap(e["k"], i0 + int(u * float(e["spin"]) * 8.0), foot - Vector2(0, 4.0 + z), sin(u * 5.0) * 0.4 if e.has("cloth") else 0.0, 1.0, on)

	## THE AIR RUNNING TO THE TRUMPET, from all round before it, along the floor and up into the brass.
	## A few dots, and no line: each curls round in toward the bell, and quickens as it nears it.
	func _draw_breath() -> void:
		var k := _ease(T.LIPS, T.FULL, t)
		var to := _his(bell_full)
		for i in 44:
			if _h(i, 21) > 0.3 + k:
				continue
			var life := 0.75 + 0.45 * _h(i, 22)
			var v := fposmod(t / life + _h(i, 23), 1.0)
			var a0 := PI * (0.52 + 0.78 * _h(i, 24))
			var r := 120.0 + 210.0 * _h(i, 25)
			var curl := 1.25 * (1.0 if _h(i, 26) > 0.4 else -1.0)
			var was := Vector2.INF
			for j in 9:
				var q := v - j * 0.014
				if q <= 0.0:
					break
				var s := q * q * q
				var rr := r * (1.0 - s)
				var a := a0 + curl * (1.0 - rr / r) * (0.6 + 0.4 * s)
				var p := to + Vector2(cos(a) * rr, -sin(a) * rr * 0.62)
				# (never over the brass from behind: down before it, along the stones and up into it)
				p.y = to.y + absf(p.y - to.y)
				if was != Vector2.INF:
					_grain(was, p, Color(GRIT[(i + j / 3) % 4], minf(1.0, v * 5.0) * (0.95 - j * 0.09)), 4.0 if i % 3 == 0 and j < 4 else 2.0)
				was = p

	## From one point to another in the game's own dots, broken here and there.
	func _grain(a: Vector2, b: Vector2, col: Color, s := 2.0) -> void:
		var n := clampi(int(a.distance_to(b) / s), 1, 40)
		for i in n:
			var p := a.lerp(b, float(i) / n)
			if _h(int(p.x) >> 1, int(p.y) >> 1) > 0.24:
				_dot(_air, p, s, col)

	## HIS BUTTON: off his coat, up in the light, down, and on the stones.
	func _draw_button() -> void:
		var u := t - T.POP
		var long: float = T.TINK - T.POP
		var from := _his(button)
		var land := _his(Vector3(62.0, 26.0, 0.0))
		var p: Vector2
		var fr := int(u * 40.0)
		if u < long:
			var k := u / long
			p = from.lerp(land, k) - Vector2(0, 4.0 * 84.0 * k * (1.0 - k))
		else:
			var b := clampf((u - long) / 0.16, 0.0, 1.0)
			p = land + Vector2(-9.0 * b, 3.0 * b - 4.0 * 7.0 * b * (1.0 - b))
			if b >= 1.0:
				fr = 2
		_scrap("button", fr, p - Vector2(0, 3))
		if fr % 8 in [1, 2] and u < long + 0.16:
			for d in [Vector2(0, -6), Vector2(0, 6), Vector2(-6, 0), Vector2(6, 0), Vector2(0, -4), Vector2(0, 4), Vector2(-4, 0), Vector2(4, 0), Vector2.ZERO]:
				_dot(_air, p + d - Vector2(0, 3), 2.0, Color("#fff4c8"))

	## THE STORM, a cone out of the brass. IN THE AIR, grit: a few dots thick, wandering, sinking. ON THE STONES, dust: torn up
	## from under it in billows that grow as they go, low; at its head, and once more behind it, a torn front of the biggest. It parts round the hero.
	func _draw_storm() -> void:
		var u := t - T.SHOUT
		var mouth := _mouth()
		var f := -WAY
		var l := Vector2(f.y, -f.x)
		var end: float = T.SHOUT_END - T.SHOUT - 0.3
		for i in 54:
			var life := 0.4 + 0.24 * _h(i, 31)
			var v := u - life * _h(i, 32)
			if v < 0.0 or v - fmod(v, life) > end:
				continue
			var id := i + int(v / life) * 131
			var age := fmod(v, life)
			var a := (_h(id, 33) + _h(id, 34) - 1.0) * 0.7
			var up := (_h(id, 38) - 0.5) * 0.44
			var d1 := (17.0 + 9.0 * _h(id, 36)) * age
			var long := minf(d1, 0.5 + 1.1 * _h(id, 37))
			var was := Vector2.INF
			for j in 4:
				# (bowed as it goes, wandering, sinking to the stones)
				var d := d1 - long * j / 3.0
				var aa := a + 0.07 * sin(d * 1.3 + id)
				var w := mouth + (f * cos(aa) + l * sin(aa)) * d
				var p := Iso.to_screen(w.x, w.y) - Vector2(0, maxf(2.0, bell.z + up * d * TILE - 1.1 * d * d))
				if was != Vector2.INF:
					_grain(was, p, Color(GRIT[id % 4], 0.9 * minf(1.0, (life - age) * 8.0) * (1.0 - j * 0.2)), 4.0 if id % 3 == 0 and j < 3 else 2.0)
				was = p

	func _draw_back() -> void:
		_billows(_back, false)
		for e in _loose:
			_draw_loose(e, _back, false)

	## (HIS NEW FIGHT: dust as it runs over wet paving: a low torn sheet, its head where the puff's middle was, its tail along the way it came, thinning till only rags of it are left; in the
	## paving's own tones, the darker ones, a little light along its crest. `size` 0 to 3, `fresh` 1 to 0 as it goes)
	const PAVING := ["#2f3650", "#3b435f", "#4a5270", "#69728f"]
	var _low: bool = load("res://scripts/boss_cines/crier.gd").fights()

	func _sheet(on: Node2D, p: Vector2, f: Vector2, l: Vector2, d: float, side: float, size: float, id: int, fresh: float) -> void:
		var way: Vector2 = (f * maxf(d, 0.4) + l * side).normalized()
		var run := Iso.to_screen(way.x, way.y).normalized()
		# (side by side, not all out of one point; and no tail longer than the way it has come: they would meet in a star before the brass)
		var beside := l * 2.6 * (_h(id, 96) - 0.5)
		p += Iso.to_screen(beside.x, beside.y)
		var long := minf((36.0 + 24.0 * size) * (0.75 + 0.5 * _h(id, 90)), (d - 0.9) * 34.0)
		if long < 14.0:
			return
		# (highest near the brass, lower and rarer the further it has run)
		var high := (9.0 + 6.0 * size) * (0.7 + 0.5 * _h(id, 91)) * clampf(1.25 - d / 16.0, 0.35, 1.0) * (0.35 + 0.65 * fresh)
		# (it breaks round the hero: what runs before them comes no higher than their feet)
		var h = m.cine.hero if m.cine != null else null
		if on == _air and h != null and is_instance_valid(h) and absf(p.x - run.x * long * 0.5 - h.position.x) < absf(run.x) * long * 0.5 + 24.0:
			var room: float = minf(p.y, p.y - run.y * long) - h.position.y - 1.0
			if room < 2.0:
				return
			high = minf(high, room)
		var torn := 0.05 + 0.22 * clampf(d / 13.0, 0.0, 1.0) + 0.6 * (1.0 - fresh)
		var n := int(long / 4.0)
		var off := on.position
		for i in n:
			var u := float(i) / n
			# (torn in rags of four or five, the tail before the head)
			if _h(id * 7 + i / 5, 92) < torn * (1.5 - 0.8 * u):
				continue
			# (it swells and sinks along its length, as cloth drawn over stones)
			var q0 := i / 5
			var w := lerpf(_h(id * 5 + q0, 93), _h(id * 5 + q0 + 1, 93), float(i % 5) / 5.0)
			var up := high * (pow(u / 0.8, 0.7) if u < 0.8 else sqrt((1.0 - u) / 0.2)) * (0.55 + 0.6 * w)
			var q := ((p - run * long * (1.0 - u) - off) / 2.0).floor() * 2.0
			up = maxf(2.0, floorf(up / 2.0) * 2.0)
			var foot := 2.0 * floorf(3.0 * w)
			var tone := 1 if (id + q0) % 3 else 0
			on.draw_rect(Rect2(q - Vector2(0, up - foot), Vector2(4.0, up)), Color(PAVING[tone]))
			if up > 6.0:
				on.draw_rect(Rect2(q - Vector2(0, up - foot), Vector2(4.0, floorf(up / 3.4) * 2.0)), Color(PAVING[2]))
			if up > 4.0:
				on.draw_rect(Rect2(q - Vector2(0, up - foot), Vector2(4.0, 2.0)), Color(PAVING[3 if u > 0.35 and fresh > 0.3 else 2]))

	## (`near`: those before the hero, else those behind)
	func _billows(on: Node2D, near: bool) -> void:
		if t < T.SHOUT or t > T.SHOUT_END + 0.9 or not is_instance_valid(m) or m.cine == null:
			return
		var u := t - T.SHOUT
		var mouth := _mouth()
		var h = m.cine.hero
		var f := -WAY
		var l := Vector2(f.y, -f.x)
		var end: float = T.SHOUT_END - T.SHOUT - 0.3
		var hd: float = (h.world - mouth).dot(f)
		var all: Array = []
		for i in 110:
			var life := 0.62 + 0.4 * _h(i, 61)
			var v := u - 0.04 - life * _h(i, 62)
			if v < 0.0 or v - fmod(v, life) > end:
				continue
			var id := i + int(v / life) * 97
			var age := fmod(v, life)
			var d := 0.7 + (11.0 + 7.0 * _h(id, 63)) * age
			if d > FRONT * 1.2 * u + 0.6:
				continue
			var a := (_h(id, 64) + _h(id, 65) - 1.0) * 0.66
			all.append([d, a * d * 0.95, 20.0 * _h(id, 66) * minf(1.0, d / 3.0), minf(3.0, d * 0.42 + _h(id, 67)), id, clampf((life - age) * 7.0, 0.0, 1.0)])
		# (the two fronts: the biggest, shoulder to shoulder but for where they are torn)
		for q in 2:
			var d: float = FRONT * 1.2 * (u - 0.5 * q)
			if d < 0.7 or d > 17.0:
				continue
			for i in 17:
				var a := (float(i) / 16.0 - 0.5) * 1.15
				if _h(i, 70 + q) < 0.22:
					continue
				for r in 2:
					all.append([d + 0.5 * _h(i, 71 + q) - r * 0.55, sin(a) * d, r * (10.0 + 16.0 * _h(i, 73)) * minf(1.0, d / 3.0), minf(3.0, 0.8 + d * 0.5), i * 3 + q + r + int(t * 12.0), 1.0])
		# (and where it strikes the house front behind the hero, it rolls back off the wall, up and over itself)
		for i in 15:
			var y := halt.y + 3.2 + 9.4 * float(i) / 14.0
			var w := Vector2(WALL + 0.3, y)
			var v2 := u - w.distance_to(mouth) / (FRONT * 1.2) - 0.05
			if v2 < 0.0 or v2 > 1.15:
				continue
			var k := 1.0 - pow(1.0 - v2 / 1.15, 2.2)
			w.x += 2.3 * k * (0.7 + 0.5 * _h(i, 81))
			var rel := w - mouth
			all.append([rel.dot(f), rel.dot(l), 34.0 * sin(PI * minf(1.0, k * 1.1)), 1.0 + 2.0 * minf(1.0, v2 * 4.0), i * 2 + int(t * 9.0), clampf((1.15 - v2) * 4.0, 0.0, 1.0)])
		var fx: float = 1.0
		for e in all:
			var d: float = e[0]
			var side: float = e[1]
			# (it parts round the hero, and stays parted a little way behind them)
			var near_him := clampf(1.0 - absf(d - hd - 0.5) / 2.4, 0.0, 1.0)
			var keep := 0.95 * near_him
			if absf(side) < keep:
				side = keep * (1.0 if side >= 0.0 else -1.0)
			var w: Vector2 = mouth + f * d + l * side
			var p := Iso.to_screen(w.x, w.y)
			if (p.y > h.position.y) != near:
				continue
			if _low:
				_sheet(on, p, f, l, d, side, float(e[3]), int(e[4]), float(e[5]))
				continue
			var pc := pic("puff", int(e[3]) * 2 + int(e[4]) % 2)
			Ink.among(on, pc["tex"], &"crier_scene")
			on.draw_texture(pc["tex"], (p - Vector2(0, float(e[2])) - on.position).round() + pc["offset"], Color(1, 1, 1, float(e[5]) * 0.92 * fx))

	## THE LAST SLATE, off the eaves by itself, after all of it; and what is left of it on the stones.
	func _draw_last() -> void:
		var w := Vector2(WALL + 2.0, halt.y + 4.6)
		var p := Iso.to_screen(w.x, w.y)
		var k := (t - T.CLINK + 0.42) / 0.42
		if k < 1.0:
			_scrap("slate", int(k * 10.0), p - Vector2(14.0 * (1.0 - k), 170.0 * (1.0 - k * k)))
			return
		var u := t - T.CLINK
		for i in 6:
			var v := Vector2((_h(i, 61) - 0.5) * 70.0, -40.0 - 60.0 * _h(i, 62))
			var q := minf(u, 0.34)
			var s := p + v * q + Vector2(0, 0.5 * 420.0 * q * q)
			_dot(_air, s, 4.0, Color("#6c6779" if i % 2 else "#464257", 1.0 - _ease(T.LONG - 0.4, T.LONG - 0.05, t)))

	# --- his fight's own again; and his square as the storm left it ---
	func _clear() -> void:
		if done:
			return
		done = true
		if is_instance_valid(m):
			if own_art != null and m.art == art:
				if own_art.near:
					own_art.fetch()
					own_art.collect()
				m.art = own_art
				m._list = ""
				m._set_list("idle", true)
				m._show()
			m._sprite.self_modulate = Color.WHITE
			if m.has_meta("crier_scene"):
				m.remove_meta("crier_scene")
			var h = m.mgr.hero if m.mgr != null else null
			if h != null and is_instance_valid(h):
				h.fling_pic = []
				h.scene_wind = 0.0
		var blown := t >= T.SHOUT
		for e in _hung:
			if not is_instance_valid(e["s"]):
				continue
			if blown and not e["behind"]:
				if e["kind"] == "b":
					_as(e["s"], "arm", 0)
				elif e["kind"] == "l":
					_as(e["s"], "dead", 0)
					e["glow"].visible = false
		if _stall != null and is_instance_valid(_stall):
			_stall.visible = true
		for n in _linen:
			if is_instance_valid(n) and n.has_meta("at"):
				_lean(n, 0.0)
		if not blown:
			for n in _linen:
				if is_instance_valid(n):
					n.visible = true
		for s in [_stall_own, _air, _back, _ground]:
			if s != null and is_instance_valid(s):
				s.queue_free()
		queue_free()
