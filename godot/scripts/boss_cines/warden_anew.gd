## THE WARDEN COMES IN (floor 1, the one who wears the prison: act1/warden_anew.gd), for boss_cine.gd. WHAT LOOKS LIKE A LIT CELL IN THE WALL IS HE.
## Behind WARDEN_ANEW_INTRO, off: `--wardenanewintro=1`; only with him (WARDEN_ANEW) and his hall (PRISON_ANEW) on. His moves: src/art/warden_prison_entrance.ts,
## baked by tools/warden_entrance_bake.ts (assets/monsters/warden_comes*).
##   The hero comes in along a wall of cells, all of them dark but one far down, and its bars hang higher than the others' do; behind them a lamp, and
##   the light on the floor before it breathes.
##   THE BARS GO UP. The wall bulges, and comes down: out of it, bent under the vault, three heavy steps, he; behind him the hole he sat in.
##   He draws the great key over his shoulder, and puts it into HIS OWN door, and turns it. ONE CLANG: and every cell of the hall locks with it, pair after
##   pair toward the hero, the last of them the gate at the hero's back (`gate_at`).
##   He looks at the hero. His line, his name; the stone comes up off the floor onto his shoulder. The fight.
## HE TOUCHES NOBODY. The hole stays in his wall; all the rest is gone as the fight begins. The wall's stones are the wall's own painted dots (Wall).
extends RefCounted

static var WARDEN_ANEW_INTRO: bool = preload("res://scripts/late_flags.gd").of("boss_cines/warden_anew", "WARDEN_ANEW_INTRO", false)
const Anew := preload("res://scripts/act1/warden_anew.gd")
const Hall := preload("res://scripts/act1/warden2_hall.gd")
const Whole := preload("res://scripts/prison_whole.gd")
const Iso := preload("res://scripts/iso.gd")
const Breach := preload("res://scripts/act1/warden_breach.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const DIR := "res://assets/monsters/warden_comes"
static var plays: bool:
	get:
		return WARDEN_ANEW_INTRO and Anew.WARDEN_ANEW and Whole.is_on("floor1") and preload("res://scripts/ink.gd").words_here(DIR + ".json")

## WHERE HE SITS, in each laying of his hall: how far down its left wall (tiles from its top corner), how high his window hangs there (its middle, dots
## over the wall's foot), and where the hero comes to (tiles from the top corner), beside him on the screen and never before him.
const AT := {
	"floor1v4": {"y": 7.6, "win": 84.0, "mark": Vector2(9.8, 4.8)},
	"floor1v4_n1": {"y": 9.0, "win": 58.0, "mark": Vector2(8.2, 10.6)},
	"floor1v4_n2": {"y": 15.2, "win": 84.0, "mark": Vector2(8.0, 11.2)},
	"floor1v4_n3": {"y": 8.0, "win": 84.0, "mark": Vector2(9.6, 11.9)},
}
## (his pictures, 30 a second: warden_prison_entrance.ts BURSTS, STEPS, GIVES, RISES_N, LOCKS_N, LIFTS_N)
const RISES := 1.95
const BURST := RISES + 28.0 / 30.0
const STEPS := [RISES + 37.0 / 30.0, RISES + 48.0 / 30.0, RISES + 58.0 / 30.0]
const LOCKS := RISES + 80.0 / 30.0
const GIVES := LOCKS + 47.0 / 30.0
const GATE := GIVES + 1.12
const LINE := GATE + 0.42
const LIFTS := LINE + 1.45
const OVER := LIFTS + 46.0 / 30.0

const ENTRANCE := {
	"switch": "plays",
	"wait": {"at": "at_work", "clip": "idle"},
	"at_once": true,
	"walk": {"to": "mark", "until": BURST - 0.05},
	"looks": "looks",
	"cam": "cam",
	"long": OVER,
	"gate_at": GATE - 0.03,
	"breath": 0.6,
	"no_ring": true, "no_shadow": true,
	"zoom": 1.0, "ease": 7.0, "line_at": "beside", "line_beside": 58.0,
	"open": [[0.0, STEPS[2]]], "flips": 4, "walks": true, "line_gap": 140.0,
	"beats": [
		{"t": RISES - 0.05, "do": "own", "fn": "low", "name": "colossus_slide", "db": -8.0, "pitch": 0.7},
		{"t": BURST + 0.05, "do": "sound", "name": "warden_roar", "db": 0.0},
		{"t": BURST, "do": "sound", "name": "warden_stoneB", "db": 0.0},
		{"t": BURST, "do": "kick", "n": 7.0},
		{"t": BURST + 0.13, "do": "kick", "n": 8.0},
		{"t": STEPS[0], "do": "kick", "n": 4.0},
		{"t": STEPS[1], "do": "kick", "n": 2.0},
		# (the stone set down beside him)
		{"t": STEPS[2], "do": "kick", "n": 6.0},
		{"t": STEPS[2], "do": "sound", "name": "warden_stoneA", "db": 0.0},
		{"t": GIVES - 1.0, "do": "sound", "name": "warden_key", "db": 0.0},
		{"t": GIVES, "do": "kick", "n": 6.0},
		{"t": GATE, "do": "sound", "name": "warden_gate", "db": 0.0},
		{"t": GATE, "do": "kick", "n": 9.0},
		# (the gate's long tail let down under his words)
		{"t": LINE - 0.22, "do": "own", "fn": "hush"},
		{"t": LINE, "do": "own", "fn": "his_line", "says": true},
		{"t": LINE - 0.1, "do": "name", "secs": 2.6, "at": 0.8},
		{"t": LIFTS + 0.84, "do": "sound", "name": "warden_sweep", "db": -5.0},
		{"t": LIFTS + 1.13, "do": "own", "fn": "low", "name": "slam", "db": -6.0, "pitch": 0.7},
		{"t": LIFTS + 1.13, "do": "kick", "n": 2.0},
	],
}


static func low(c, b) -> void:
	var sfx = c.m.mgr.sfx
	sfx.play(str(b["name"]), float(b["db"]))
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = float(b["pitch"])


static func hush(c, _b) -> void:
	for v in c.m.mgr.sfx._voices:
		if v.playing:
			var tw: Tween = v.create_tween()
			tw.tween_property(v, "volume_db", v.volume_db - 16.0, 0.3)


static func his_line(c, _b) -> void:
	c.m.call_line("Another one for the cells.", 1.9)


static func scene_of(m):
	return m.get_meta("warden_comes") if m != null and m.has_meta("warden_comes") and is_instance_valid(m.get_meta("warden_comes")) else null


static func mark(c) -> Vector2:
	var sc = scene_of(c.m)
	return sc.mark if sc != null else c.hero.world


## Where the hero, held, looks: at the lit cell, at him; round to the gate as it falls behind.
static func looks(c) -> Vector2:
	var sc = scene_of(c.m)
	if sc == null:
		return c.m.world
	return sc.gate if c.t > GATE + 0.05 and c.t < GATE + 0.42 else sc.stand


## WALLED IN from the moment his floor is laid (boss_cine.gd `wait`).
static func at_work(m) -> Dictionary:
	if not plays or m.mgr == null or m.mgr.main == null or m.mgr.main.look == null or m.mgr.main.look.anew == null or scene_of(m) != null:
		return {}
	var laying := str(preload("res://scripts/new_floor.gd").pick.get("floor1", "floor1v4"))
	var hall := Hall.lay(m.mgr)
	if hall.is_empty() or not AT.has(laying):
		return {}
	var A: Dictionary = AT[laying]
	var sc := Scene.new()
	sc.m = m
	sc.hall = hall
	sc.look = m.mgr.main.look
	sc.pics = JSON.parse_string(preload("res://scripts/ink.gd").words(DIR + ".json"))
	var o: Vector2 = hall["corner"]
	sc.foot = Iso.to_screen(o.x, o.y + float(A["y"]))
	sc.high = float(A["win"])
	sc.mark = o + A["mark"]
	var g: Array = hall["gate"]
	sc.gate = Vector2(g[0], g[1])
	sc.gate_x = bool(g[2])
	# (where he truly sits, so deep in the wall that his window lies in it; and where he comes to stand)
	var w: Array = sc.pics["sits"]["pics"][0]["win"]
	var s: float = DEEP - float(w[0]) / 32.0
	sc.hole = (sc.foot + Vector2(32, -16) * s + Vector2(-32, -16) * DEEP).round()
	sc.up = sc.high - (sc.foot.y - sc.hole.y - float(w[1]))
	var a: Array = sc.pics["ahead"]
	sc.stand = Iso.to_world(sc.hole + Vector2(a[0], a[1]))
	m.set_meta("warden_comes", sc)
	m.mgr.add_child(sc)
	return {"at": sc.stand, "face": Vector2(1, 1)}


## (how deep in the wall he sits, tiles)
const DEEP := 0.95


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## THE CAMERA, one shot all through: the two of them, the lit cell far off; in on him as the wall comes down; close on the key; and as it turns, back with
## the slamming doors till the hero and the gate behind are in it; then the two of them again.
static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	if sc == null:
		return {"at": c.hero.position + Vector2(0, -24), "zoom": 1.0}
	var t: float = c.t
	var k := minf(V.x / 1266.0, V.y / 585.0)
	var fit := func(a: Rect2, most: float) -> Array:
		return [a.get_center(), clampf(minf(1200.0 / a.size.x, 455.0 / a.size.y), 0.75, most)]
	var mk: Vector2 = Iso.to_screen(sc.mark.x, sc.mark.y)
	var st: Vector2 = Iso.to_screen(sc.stand.x, sc.stand.y)
	var gt: Vector2 = Iso.to_screen(sc.gate.x, sc.gate.y)
	var him := Rect2(st + Vector2(-122, -180), Vector2(237, 222))
	# (and the stone swung up over him)
	var swings := him.merge(Rect2(st + Vector2(-140, -212), Vector2(100, 60)))
	var hero := Rect2(mk + Vector2(-40, -75), Vector2(80, 100))
	var cell := Rect2(sc.foot + Vector2(-70, -sc.high - 70.0), Vector2(150, sc.high + 110.0))
	# (where the hero is as they walk in: from the first in the picture with it)
	var comes := Rect2(c.hero.position + Vector2(-46, -80), Vector2(92, 105)).merge(hero)
	var shots := [
		[0.0, fit.call(cell.merge(comes), 1.5)],
		[RISES - 0.1, fit.call(cell.merge(comes), 1.65)],
		[BURST + 0.1, fit.call(him.merge(cell).merge(hero.grow(-14)), 1.8)],
		[STEPS[2], fit.call(him.merge(hero.grow(-14)), 1.9)],
		[LOCKS + 0.5, [st + Vector2(0, -72), 2.04]],
		[LOCKS + 0.9, [st + Vector2(0, -72), 2.04]],
		[GIVES + 0.08, [st + Vector2(8, -68), 2.08]],
		[GATE - 0.12, fit.call(him.merge(hero).merge(Rect2(gt + Vector2(-60, -90), Vector2(120, 110))), 1.6)],
		[GATE + 0.16, fit.call(him.merge(hero).merge(Rect2(gt + Vector2(-60, -90), Vector2(120, 110))), 1.6)],
		[LINE + 0.15, fit.call(him.merge(hero), 1.7)],
		[LIFTS + 0.5, fit.call(swings.merge(hero), 1.62)],
		[OVER, fit.call(swings.merge(hero), 1.62)],
	]
	var i := 1
	while i < shots.size() - 1 and t > float(shots[i][0]):
		i += 1
	var u := _e(float(shots[i - 1][0]), float(shots[i][0]), t)
	return {"at": (shots[i - 1][1][0] as Vector2).lerp(shots[i][1][0], u), "zoom": lerpf(shots[i - 1][1][1], shots[i][1][1], u) * k}


## THE SCENE'S OWN THINGS, by its clock.
class Scene extends Node:
	var m
	var look
	var hall: Dictionary
	var pics: Dictionary
	## (the wall's foot under his window, and how high that hangs; where he sits, and how far he is held up there; where he comes to stand)
	var foot: Vector2
	var high := 84.0
	var hole: Vector2
	var up := 0.0
	var stand: Vector2
	var mark: Vector2
	var gate: Vector2
	var gate_x := false
	var him: Sprite2D
	## (the stone of his hammer alone, before the wall that still stands)
	var fore: Sprite2D
	var wall
	var shade
	var _tex := {}
	var _asked := {}
	var _list := ""
	var _f := 0
	var _fall
	var _strikes: Array = []
	var _heard := {}
	var _stepped := 0
	var _dressed := false
	var _burst := false
	var _gone := false
	var _lean := Vector2.INF
	var _was: Array = []

	static func _e(a: float, b: float, t: float) -> float:
		var v := clampf((t - a) / (b - a), 0.0, 1.0)
		return v * v * (3.0 - 2.0 * v)

	func _ready() -> void:
		# (after he and the hero have set their own pictures for the frame)
		process_priority = 50
		# (the cell whose place he has is none of his hall's own any more)
		for d in hall["doors"].filter(func(q): return q.position.distance_to(foot) < 60.0):
			hall["doors"].erase(d)
			d.queue_free()
			_was.append(d.position)
		wall = Breach.new()
		wall.lay(look.anew, look.stands, foot, high, hall["doors"].filter(func(d): return d.way == -1).map(func(d): return d.position) + _was)
		him = Sprite2D.new()
		him.centered = false
		him.region_enabled = true
		him.visible = false
		him.material = wall.clip(load("res://assets/monsters/warden_anew_ink.png"))
		look.stands.add_child(him)
		fore = Sprite2D.new()
		fore.centered = false
		fore.region_enabled = true
		fore.visible = false
		fore.material = him.material.duplicate()
		fore.material.set_shader_parameter("walled", false)
		look.stands.add_child(fore)
		shade = Shade.new()
		look.stands.add_child(shade)
		shade.lay(look.flat_layer, foot, high)
		_fall = Hall.Fall.new()
		_fall.along = Vector2(32, 16) if gate_x else Vector2(-32, 16)
		_fall.position = Iso.to_screen(gate.x, gate.y)
		_fall.visible = false
		look.stands.add_child(_fall)
		# (pair after pair, from him to the hero's gate)
		var ds: Array = hall["doors"].duplicate()
		var g := Iso.to_screen(gate.x, gate.y)
		ds.sort_custom(func(a, b): return a.position.distance_to(foot) - a.position.distance_to(g) < b.position.distance_to(foot) - b.position.distance_to(g))
		var pairs := ceili(ds.size() / 2.0)
		for d in hall["doors"]:
			var i := floori(ds.find(d) / 2.0)
			var k := float(i) / maxf(1.0, pairs - 1)
			_strikes.append(GIVES + 0.16 + (GATE - GIVES - 0.34) * (1.0 - pow(1.0 - k, 1.35)) + 0.045 * (ds.find(d) % 2))
			# (the one his hammer comes to stand before is shut already)
			d.set_meta("shut", d.way == -1 and d.position.x < foot.x and d.position.x > foot.x - 150.0)
			d.open = 0.0 if d.get_meta("shut") else 1.0
			d.again()

	func _exit_tree() -> void:
		_clear()

	func _want(name: String) -> void:
		if not _tex.has(name) and not _asked.has(name):
			_asked[name] = true
			ResourceLoader.load_threaded_request("%s_%s.png" % [DIR, name], "Texture2D")

	func show_him(name: String, f: int, at: Vector2, deep: float) -> void:
		if not _tex.has(name):
			_tex[name] = ResourceLoader.load_threaded_get("%s_%s.png" % [DIR, name]) if _asked.has(name) else load("%s_%s.png" % [DIR, name])
			_asked.erase(name)
		_list = name
		_f = clampi(f, 0, pics[name]["pics"].size() - 1)
		var p := now()
		him.texture = _tex[name]
		him.region_rect = Rect2(p["r"][0], p["r"][1], p["r"][2], p["r"][3])
		# (`deep`: where he is sorted among what stands)
		him.position = Vector2(at.x, deep)
		him.offset = Vector2(p["o"][0], p["o"][1]) + at - him.position
		him.visible = true

	func now() -> Dictionary:
		return pics[_list]["pics"][_f]

	func on_him(what: String, at: Vector2) -> Vector2:
		var v: Array = now()[what]
		return at + Vector2(v[0], v[1])

	func _process(_dt: float) -> void:
		if not is_instance_valid(m) or m.dead or m.cine == null or not is_instance_valid(m.cine):
			_give_back()
			queue_free()
			return
		var c = m.cine
		var h = m.mgr.hero
		if h == null or not is_instance_valid(h):
			return
		m._sprite.visible = false
		m._lights.modulate.a = 0.0
		var t: float = c.t if not c.waiting else -1.0
		var ms := Time.get_ticks_msec() * 0.001
		if c.waiting:
			if h.world.distance_to(m.world) > 34.0:
				him.visible = false
				shade.visible = false
				return
			for n in ["rises", "locks", "lifts"]:
				_want(n)
		var gone: Vector2 = Iso.to_screen(stand.x, stand.y)
		var in_wall := foot.y + 20.0
		if t < RISES:
			var n: int = pics["sits"]["pics"].size()
			show_him("sits", int(ms * 12.0) % n, hole - Vector2(0, roundf(up)), in_wall)
		elif t < LOCKS:
			var f := int((t - RISES) * 30.0)
			# (held up where his window is till he gathers himself under the wall)
			var u := roundf(up * (1.0 - _e(RISES + 0.55, BURST - 0.06, t)))
			show_him("rises", f, hole - Vector2(0, u), in_wall if t < BURST + 0.13 else gone.y)
		elif t < LIFTS:
			show_him("locks", int((t - LOCKS) * 30.0), gone, gone.y)
		else:
			show_him("lifts", int((t - LIFTS) * 30.0), gone, gone.y)
		var at := him.position + him.offset - Vector2(now()["o"][0], now()["o"][1])
		wall.step(t - BURST, t - RISES)
		him.material.set_shader_parameter("walled", t < BURST + 0.13)
		fore.visible = t >= BURST and t < BURST + 0.13
		if fore.visible:
			fore.texture = him.texture
			fore.region_rect = him.region_rect
			fore.position = Vector2(him.position.x, gone.y)
			fore.offset = him.position + him.offset - fore.position
			var hm := on_him("ham", at)
			fore.material.set_shader_parameter("only", Vector3(hm.x, hm.y, 37.0))
		if t >= BURST and not _burst:
			_burst = true
			var g0 = m.h2._gate(m) if m.h2 != null else null
			if g0 != null:
				for q in [[0.9, 0.3, 7, 1.0]]:
					var w := Iso.to_world(foot)
					g0.dust(w + Vector2(q[0], q[1]), q[2], q[3])
		if t >= 0.0 and not _dressed:
			_dressed = true
			Anew.dress_sounds(m, true)
			# (his gate has a sound of its own here)
			m.mgr.sfx.mix = Anew.DRESS.merged({"gate_fall": null}, true)
		_steps(t, gone)
		_doors(t)
		_fall.again(t - GATE)
		# (the light he goes about with: it breathes as he does; it swings as he walks; and the hall in the dark round it)
		var lamp := on_him("win" if t < BURST else "lamp", at)
		var breath := 0.5 - 0.5 * cos(TAU * fposmod(ms * 12.0, 24.0) / 24.0)
		shade.t = t
		shade.dark = (0.54 if not c.waiting else 0.35 * clampf((9.0 - h.world.distance_to(gate)) / 6.0, 0.0, 1.0)) * (1.0 - _e(LIFTS + 0.4, OVER - 0.05, t))
		var flash := maxf(0.0, 1.0 - absf(t - GIVES) / 0.5) if t >= GIVES else 0.0
		shade.lights = [
			Vector4(lamp.x if t >= BURST else foot.x, (lamp.y if t >= BURST else foot.y - high) + 10.0, (118.0 + 16.0 * breath) if t < BURST else 215.0 + 40.0 * flash, 0.8 + 0.2 * breath if t < BURST else 1.0),
			Vector4(h.position.x, h.position.y - 24.0, 92.0, 0.85),
			Vector4(_fall.position.x, _fall.position.y - 20.0, 150.0, clampf(1.0 - absf(t - GATE) / 0.9, 0.0, 1.0)),
		]
		for i in hall["doors"].size():
			var s: float = t - float(_strikes[i])
			if s > -0.05 and s < 0.6 and shade.lights.size() < 8:
				var p: Vector2 = hall["doors"][i].position
				shade.lights.append(Vector4(p.x, p.y - 28.0, 70.0, 1.0 - maxf(0.0, s) / 0.6))
		shade.pool = foot - Vector2(0, high) if t < BURST else lamp
		shade.under = at
		shade.breath = breath
		shade.sparks = on_him("lock", at) if t >= GIVES and t < GIVES + 0.6 else Vector2.INF
		shade.gave = t - GIVES
		shade.k = 1.0 - _e(LIFTS + 0.6, OVER - 0.03, t)
		shade.again()
		if t > OVER - 0.4:
			# (his first blow no sooner than `breath` after it)
			m._cd = maxf(float(m._cd), float(ENTRANCE["breath"]))
			m._anim_t = 0.0
			# (his fight's own picture there already, not seen yet)
			m._sprite.visible = true
			m._sprite.modulate.a = 0.0
		# (A CUT IS ONE FRAME: the camera's place is set from `lean` by the hero, before the stage has said this frame's; its zoom at once)
		if h._cam != null:
			if _lean != Vector2.INF and not c.waiting:
				h._cam.offset += h.lean - _lean
				h._cam.force_update_scroll()
			_lean = h.lean

	## His steps, and the hammer set down with the second.
	func _steps(t: float, at: Vector2) -> void:
		while _stepped < 3 and t >= float(STEPS[_stepped]):
			var p: Vector2 = Iso.to_world(at + [Vector2(4, -10), Vector2(-26, 0), Vector2(-46, 14)][_stepped])
			var g = m.h2._gate(m) if m.h2 != null else null
			if g != null:
				g.dust(p, 8, 1.1)
			if _stepped < 2:
				m.mgr.sfx.play("slam", -3.0 - 3.0 * _stepped)
				if m.mgr.sfx.last_player != null:
					m.mgr.sfx.last_player.pitch_scale = 0.6
			_stepped += 1

	func _doors(t: float) -> void:
		for i in hall["doors"].size():
			var d = hall["doors"][i]
			var s: float = t - float(_strikes[i]) if t >= 0.0 else -9.0
			d.swing(s if s >= 0.0 or not d.get_meta("shut") else 9.0)
			d.gold = 0.0 if s < -0.1 else d.gold
			d.again()
			if s >= 0.0 and not _heard.has(i):
				_heard[i] = true
				var n := _heard.size()
				var k := n / float(hall["doors"].size())
				m.mgr.hero.kick(1.0 + 1.6 * k)
				# (one sound a pair, nearer and nearer, deeper and deeper)
				if n % 2 == 1:
					m.mgr.sfx.play("warden_cells", lerpf(-9.0, -2.0, k))
					if m.mgr.sfx.last_player != null:
						m.mgr.sfx.last_player.pitch_scale = lerpf(1.0, 0.68, k)

	## The scene over, or cut short: his fight's own picture given back, the hall shut, everything that was only the scene's gone; the hole stays.
	func _give_back() -> void:
		if _gone:
			return
		_gone = true
		if is_instance_valid(m):
			Anew.dress_sounds(m, not m.dead)
			m._lights.modulate.a = 1.0
			if m.h2 != null:
				m.h2.look = Vector2(1, 1).normalized()
			if not m.dead:
				m._sprite.visible = true
				m._sprite.modulate.a = 1.0
				m.face = Vector2(1, 1).normalized()
				if m.world.distance_to(stand) > 0.01:
					m.world = stand
				m._place()
				if m.cine != null:
					m._set_list("idle", true)
				m._show()
			if m.has_meta("warden_comes"):
				m.remove_meta("warden_comes")
		wall.over()
		_clear()

	func _clear() -> void:
		for d in hall["doors"]:
			if is_instance_valid(d):
				d.swing(9.0)
				d.gold = 0.0
				d.again()
		if shade != null and is_instance_valid(shade):
			shade.off()
		for n in [him, fore, shade, _fall]:
			if n != null and is_instance_valid(n):
				n.queue_free()
		_tex = {}


## THE DARK OF THE HALL, AND HIS LIGHT IN IT. The dark is one sheet over the place, broken in the picture's own dots where a light stands; under it, on the
## floor, what comes through his bars: a slab of lamplight with the bars' shadows in it, and when he is out, the pool he stands in.
class Shade extends Node2D:
	const DARK := """shader_type canvas_item;
render_mode unshaded, blend_mul;
uniform vec4 lights[8];
uniform int n = 0;
uniform float dark = 0.6;
varying vec2 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 q = floor(w / 2.0) * 2.0;
	float l = 0.0;
	for (int i = 0; i < n; i++) {
		float d = length((q - lights[i].xy) * vec2(1.0, 1.45)) / lights[i].z;
		l = max(l, clamp(1.35 - d, 0.0, 1.0) * lights[i].w);
	}
	float grain = fract(sin(dot(floor(w / 2.0), vec2(12.9898, 78.233))) * 43758.5453);
	l = clamp(floor(l * 7.0 + grain * 0.9) / 7.0, 0.0, 1.0);
	// (dimmer, and as cold as it was: the red goes first, the blue last)
	COLOR = vec4(1.0 - vec3(1.12, 0.92, 0.66) * dark * (1.0 - l), 1.0);
}"""
	const FLOOR := """shader_type canvas_item;
render_mode unshaded, blend_add;
uniform vec2 foot = vec2(0.0);
uniform vec2 under = vec2(0.0);
uniform float slab = 1.0;
uniform float pool = 0.0;
uniform float sway = 0.0;
varying vec2 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
vec2 tile(vec2 p) { return vec2(p.x / 64.0 + p.y / 32.0, p.y / 32.0 - p.x / 64.0); }
void fragment() {
	vec2 q = floor(w / 2.0) * 2.0;
	float grain = fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453);
	vec2 p = tile(q - foot);
	float l = 0.0;
	// (through the bars: wider as it goes out from the wall, four dark bars in it)
	float out_ = p.x - 0.45;
	if (out_ > 0.0) {
		float wide = 0.42 + 0.3 * out_;
		float a = (p.y + sway * out_) / wide;
		float in_ = 1.0 - smoothstep(0.82, 1.0, abs(a));
		float bar = abs(fract(a * 2.0 + 0.5) - 0.5) < 0.13 ? 0.25 : 1.0;
		l = slab * in_ * bar * clamp(1.25 - out_ / 4.6, 0.0, 1.0) * smoothstep(0.0, 0.5, out_);
	}
	float d = length(tile(q - under)) / 3.3;
	l = max(l, pool * clamp(1.0 - d, 0.0, 1.0) * 0.85);
	l = floor(l * 6.0 + grain * 0.8) / 6.0;
	COLOR = vec4(vec3(1.0, 0.50, 0.17) * l * mix(0.95, 0.55, pool), 1.0);
}"""
	const WALL := """shader_type canvas_item;
render_mode unshaded, blend_add;
uniform vec2 at = vec2(0.0);
uniform float strong = 1.0;
varying vec2 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 q = floor(w / 2.0) * 2.0 - at;
	float grain = fract(sin(dot(floor(w / 2.0), vec2(12.9898, 78.233))) * 43758.5453);
	// (on the wall's own slope)
	float d = length(vec2(q.x * 1.12, q.y + q.x * 0.5));
	float l = strong * clamp(1.0 - d / 96.0, 0.0, 1.0);
	l = floor(l * l * 6.0 + grain * 0.8) / 6.0;
	COLOR = vec4(vec3(1.0, 0.5, 0.17) * l * 0.9, 1.0);
}"""
	var t := -1.0
	var dark := 0.6
	var k := 1.0
	var breath := 0.0
	var gave := -1.0
	var lights: Array = []
	var pool := Vector2.ZERO
	var under := Vector2.ZERO
	var sparks := Vector2.INF
	var foot: Vector2
	var high := 84.0
	var _dark: ColorRect
	var _floor: ColorRect
	var _wall: ColorRect
	var _hot: Node2D

	static func _mat(code: String) -> ShaderMaterial:
		var s := ShaderMaterial.new()
		s.shader = Shader.new()
		s.shader.code = code
		return s

	func _rect(on: Node, code: String, r: Rect2) -> ColorRect:
		var q := ColorRect.new()
		q.position = r.position
		q.size = r.size
		q.mouse_filter = Control.MOUSE_FILTER_IGNORE
		q.material = _mat(code)
		on.add_child(q)
		return q

	func lay(flats: Node, at: Vector2, h: float) -> void:
		foot = at
		high = h
		_dark = _rect(self, DARK, Rect2(at - Vector2(1700, 1100), Vector2(3400, 2200)))
		_dark.z_index = 50
		_floor = _rect(flats, FLOOR, Rect2(at - Vector2(300, 100), Vector2(620, 420)))
		_floor.material.set_shader_parameter("foot", at)
		_wall = _rect(self, WALL, Rect2(at - Vector2(100, h + 110), Vector2(200, 230)))
		_wall.material.set_shader_parameter("at", at - Vector2(0, h))
		_hot = Node2D.new()
		_hot.z_index = 51
		_hot.material = Glow.added()
		_hot.draw.connect(_draw_hot)
		add_child(_hot)

	func again() -> void:
		visible = true
		var M: ShaderMaterial = _dark.material
		var all := lights.slice(0, 8)
		var n := all.size()
		while all.size() < 8:
			all.append(Vector4(0, 0, 1, 0))
		M.set_shader_parameter("lights", all)
		M.set_shader_parameter("n", n)
		M.set_shader_parameter("dark", dark)
		var shut := 1.0 if t < BURST - 0.05 else 0.0
		var F: ShaderMaterial = _floor.material
		F.set_shader_parameter("slab", shut * (0.72 + 0.28 * breath) * k)
		F.set_shader_parameter("sway", 0.05 * (breath - 0.5))
		F.set_shader_parameter("pool", (1.0 - shut) * k)
		F.set_shader_parameter("under", under + Vector2(10, 0))
		_wall.visible = shut > 0.0
		_wall.material.set_shader_parameter("strong", 0.75 + 0.25 * breath)
		_floor.visible = k > 0.01
		_hot.queue_redraw()

	func off() -> void:
		if _floor != null and is_instance_valid(_floor):
			_floor.queue_free()

	func _r(a: float, b: float) -> float:
		var v := sin(a * 12.9898 + b * 78.233) * 43758.5453
		return v - floorf(v)

	## THE KEY GIVES: a crack of light at the lock, and iron thrown off it.
	func _draw_hot() -> void:
		if t < BURST - 0.05:
			# (the lamp itself, through the bars)
			var r := 30.0 + 5.0 * breath
			_hot.draw_texture_rect(Glow.tex(), Rect2(pool - Vector2(r, r), Vector2(r, r) * 2.0), false, Color(1.0, 0.55, 0.2, 0.55 + 0.2 * breath))
			_hot.draw_texture_rect(Glow.tex(), Rect2(pool - Vector2(r, r) * 3.0, Vector2(r, r) * 6.0), false, Color(1.0, 0.45, 0.14, 0.2 + 0.08 * breath))
		elif t < BURST + 0.45:
			# (let out as the wall goes)
			var u := 1.0 - (t - BURST + 0.05) / 0.5
			_hot.draw_texture_rect(Glow.tex(), Rect2(foot + Vector2(-130, -190), Vector2(230, 230)), false, Color(1.0, 0.5, 0.18, 0.45 * u))
		if sparks == Vector2.INF or gave < 0.0:
			return
		for i in 26:
			var a := TAU * _r(i, 1.0)
			var v := Vector2(cos(a) * (60.0 + 190.0 * _r(i, 2.0)), sin(a) * 90.0 - 70.0 * _r(i, 3.0))
			var life := 0.18 + 0.4 * _r(i, 4.0)
			if gave > life:
				continue
			var p := sparks + v * gave + Vector2(0, 330.0 * gave * gave)
			var c := Color("#fffbe0").lerp(Color("#f08a28"), gave / life)
			_hot.draw_line(p, p - (v + Vector2(0, 660.0 * gave)) * 0.022, c, 2.0)
		if gave < 0.1:
			for i in 7:
				var a := TAU * i / 7.0 + 0.5
				var n := Vector2(cos(a), sin(a) * 0.8)
				var o := Vector2(-n.y, n.x) * (2.0 + 3.0 * _r(i, 6.0))
				_hot.draw_colored_polygon(PackedVector2Array([sparks + o, sparks + n * (14.0 + 26.0 * _r(i, 5.0)), sparks - o]), Color("#fff2b8") if i % 2 else Color("#ffc050"))
