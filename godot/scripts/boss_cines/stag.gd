## THE HOLLOW STAG'S ENTRANCE (floor 9), for boss_cine.gd: THE BRANCHES MOVE (its art: src/art/stag_scene.ts, stag_scene_move.ts, baked by
## tools/bake_stag_entrance.ts; how such a scene is made: docs/audit/2026-12-20/boss-intros).
## At the far end of his clearing, in every laying, stand the bare grey trees of the way down. HE STANDS BESIDE THEM BEHIND ONE MORE (`wait`), split
## down its middle, his antlers its crown: the hero has been looking at him since he walked in. As he comes into it a bird stops in
## its song; two eyes open in the split, and blink; the branches turn, are antlers; he forces the tree apart and comes out, three steps, the wood
## closing behind the hero; he rears before the mist, the light in his ribs flaring, and comes down with his bellow; his antlers put down at the
## hero, his name, his fight's own stand, the fight. IT DOES NOT TOUCH THE HERO.
## His pictures here are a figure of their own (stag_entrance_r, _l, by which side the hero comes from), put on him as he waits and taken off as his
## fight begins, as the Chained One's are (chained.gd). His fight's files are not touched.
extends RefCounted

## THE SWITCH, off till the owner has seen his film: `--stagintro=1` (main.gd; boss_cine.gd `switch`)
static var ON: bool = preload("res://scripts/late_flags.gd").of("boss_cines/stag", "ON", false)
## THE WHOLE SCENE IN THE PAINTING OF HIS REAR, off: `--stagrear=1` (its art: src/art/stag_rear.ts, stag_rear_move.ts, baked by tools/bake_stag_rear.ts;
## class Painted below): one animal from the first branch to his fight's own picture, an old lantern in his ribs and no eye. The scene's times as they were.
static var REAR := false

const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const T := preload("res://scripts/stag_entrance_times.gd")
const Marks := preload("res://scripts/act1/stag_marks.gd")
## (THE HOLLOW STAG PAINTED ANEW, behind his own switch, off: the painted scene, he himself in it: stag_rear/anew.json, tools/stag_anew_scene_bake.ts)
const StagAnew := preload("res://scripts/stag_anew.gd")
const OwnMarks := preload("res://scripts/act1/stag_anew_marks.gd")
const DIR := "res://assets/monsters"

const ENTRANCE := {
	"switch": "ON",
	"wait": {"at": "work_at", "clip": "idle", "min_lead": 0.0},
	"long": T.END + 0.05,
	"breath": 1.2,
	"no_ring": true,
	## (the hero led in while the tree is forced apart, to so near him that both are in the picture as he rears: `beside`; the scene's own camera: `eye`)
	"walk": {"to": "beside", "until": T.OUT + 0.6},
	"cam": "eye",
	## (his line over his back, behind his antlers: from his middle back away from the hero)
	"line_beside": -68.0,
	"zoom": 2.0, "toward": 1.0, "up": 84.0, "ease": 7.0,
	## (from where he waits to where he stands: src/art/stag_scene_move.ts END, along and across the way he faces)
	"follow": {"from": T.OPEN, "to": T.OUT, "fwd": 1.11, "left": -1.87},
	"beats": [
		{"t": 0.0, "do": "clip", "clip": "scene"},
		{"t": 0.0, "do": "own", "fn": "bird"},
		{"t": T.HUSH, "do": "own", "fn": "hush"},
		## (the branches: a creak, and boughs breaking off them one by one)
		{"t": T.MOVE, "do": "own", "fn": "creak", "db": -5.0, "pitch": 0.6, "anew": ["creak_a", 2.3]},
		{"t": T.MOVE + 0.42, "do": "own", "fn": "sounds", "name": "break_wood", "db": -15.0, "anew": ["tear", 0.0]},
		{"t": T.MOVE + 0.72, "do": "own", "fn": "sounds", "name": "break_wood", "db": -12.0, "anew": []},
		## (the tree forced apart)
		{"t": T.OPEN, "do": "own", "fn": "creak", "db": 0.0, "pitch": 0.42, "anew": ["creak_b", 2.3]},
		{"t": T.OPEN + 0.12, "do": "own", "fn": "sounds", "name": "ledge_crumble", "db": -13.0, "softer": -3.0},
		{"t": T.OPEN + 0.62, "do": "own", "fn": "sounds", "name": "break_wood", "db": 0.0, "anew": ["crash", -2.5]},
		{"t": T.OPEN + 0.62, "do": "kick", "n": 2.4},
		## (three steps, each heavier)
		{"t": T.FALLS_1, "do": "own", "fn": "step", "db": -13.0, "n": 1.8},
		{"t": T.FALLS_2, "do": "own", "fn": "step", "db": -11.0, "n": 2.2},
		{"t": T.FALLS_3, "do": "own", "fn": "step", "db": -9.0, "n": 2.8},
		## (the wood closing behind the hero)
		{"t": T.FALLS_2 + 0.2, "do": "own", "fn": "sounds", "name": "ledge_crumble", "db": -9.0, "softer": -3.0},
		{"t": T.FALLS_2 + 0.35, "do": "own", "fn": "sounds", "name": "break_wood", "db": -8.0, "anew": []},
		{"t": T.OUT, "do": "own", "fn": "stand_here"},
		{"t": T.OUT + 0.2, "do": "own", "fn": "creak", "db": -9.0, "pitch": 0.5, "anew": ["creak_b", 2.3]},
		## (his bellow on the way down)
		{"t": T.DOWN - 0.04, "do": "own", "fn": "bellow", "secs": 1.35, "says": true},
		{"t": T.HIT, "do": "own", "fn": "sounds", "name": "slam", "db": 3.0, "anew": []},
		{"t": T.HIT, "do": "sound", "name": "explode", "db": -2.0},
		{"t": T.HIT, "do": "kick", "n": 8.0},
		{"t": T.HIT, "do": "hold", "secs": 0.1},
		{"t": T.HIT, "do": "own", "fn": "struck"},
		{"t": T.DOWN - 0.2, "do": "name", "secs": 3.2},
		{"t": T.END, "do": "own", "fn": "his_own"},
	],
}
const LINE := "HRRAAAWWNN!"

## WHERE HE WAITS in each laying, and the side of the screen the hero comes from: at the rim of the clearing by the way down, nothing between
## him and the eye there or where he comes to stand (looked at in the game, each: docs/audit/2026-12-23/stag). A laying not here: his opening as it is today.
const AT := {
	"floor9": [Vector2(19.3, 95.1), "r"],
	"floor9_n1": [Vector2(18.6, 91.2), "r"],
	"floor9_n2": [Vector2(110.9, 16.6), "l"],
	"floor9_n3": [Vector2(102.2, 23.0), "l"],
}


static func work_at(m) -> Dictionary:
	if m.mgr == null or m.mgr.map == null or m.has_meta("branches"):
		return {}
	var lay := "floor9"
	for v in load("res://scripts/new_floor.gd").pick.values():
		if AT.has(str(v)):
			lay = str(v)
	var look = m.mgr.main.look if m.mgr.main != null else null
	if (REAR or StagAnew.STAG_ANEW) and look != null and look.stands != null and preload("res://scripts/ink.gd").words_here(Painted.FILE + ".json"):
		return _painted(m, look, AT[lay])
	var name := "stag_entrance_" + str(AT[lay][1])
	if look == null or look.stands == null or not preload("res://scripts/ink.gd").words_here("%s/%s.json" % [DIR, name]):
		return {}
	var data: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [DIR, name]))
	var w := Wood.new()
	w.m = m
	w.look = look
	w.art = BakedFigure.new(DIR, name, data["info"])
	w.own_art = m.art
	w.pics = data["pics"]
	w.base = AT[lay][0]
	w.right = str(AT[lay][1]) == "r"
	w.to = w.base + Vector2(data["shift"]["x"], data["shift"]["y"])
	m.art = w.art
	m.set_meta("branches", w)
	w.build()
	m.mgr.add_child(w)
	return {"at": w.base, "face": Vector2(1, -1) if str(AT[lay][1]) == "r" else Vector2(-1, 1)}


static func _painted(m, look, at: Array) -> Dictionary:
	var blank: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/stag_rear_blank.json" % DIR))
	var w := Painted.new()
	w.m = m
	w.look = look
	w.art = BakedFigure.new(DIR, "stag_rear_blank", blank["info"])
	w.own_art = m.art
	w.base = at[0]
	w.right = str(at[1]) == "r"
	m.art = w.art
	m.set_meta("branches", w)
	w.build()
	m.mgr.add_child(w)
	return {"at": w.base, "face": Vector2(1, -1) if w.right else Vector2(-1, 1)}


static func _wood(c):
	var w = c.m.get_meta("branches") if c.m.has_meta("branches") else null
	return w if w != null and is_instance_valid(w) else null


static func bird(c, _b) -> void:
	c.m.mgr.sfx.play("songbird", -7.0)
	var w = _wood(c)
	if w != null:
		w.song = c.m.mgr.sfx.last_player


static func hush(c, _b) -> void:
	var w = _wood(c)
	if w != null and w.song != null and is_instance_valid(w.song):
		w.song.stop()
		w.song = null


## (a sound of the scene; drawn anew, `anew` in its place, a piece of his and its dB, or nothing; or the same, `softer`)
static func sounds(c, b) -> void:
	if not StagAnew.STAG_ANEW:
		c.m.mgr.sfx.play(str(b["name"]), float(b["db"]))
	elif not b.has("anew"):
		c.m.mgr.sfx.play(str(b["name"]), float(b["db"]) + float(b["softer"]))
	elif not b["anew"].is_empty():
		StagAnew.piece(c.m.mgr, b["anew"][0], b["anew"][1])


## (the wood's groan: the gibbet's own creak, slowed)
static func creak(c, b) -> void:
	if StagAnew.STAG_ANEW:
		StagAnew.piece(c.m.mgr, b["anew"][0], b["anew"][1])
		return
	var sfx = c.m.mgr.sfx
	sfx.play("f2_gibbet", float(b["db"]))
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = float(b["pitch"])


static func step(c, b) -> void:
	if StagAnew.STAG_ANEW:
		StagAnew.piece(c.m.mgr, "thud", -3.1)
	else:
		c.m.mgr.sfx.play("slam", float(b["db"]))
		if c.m.mgr.sfx.last_player != null:
			c.m.mgr.sfx.last_player.pitch_scale = 0.8
	c.hero.kick(float(b["n"]))
	var at: Vector2 = c._beside(float(c.spec["follow"]["fwd"]) * 0.7, float(c.spec["follow"]["left"]) * 0.7)
	if c.m.mgr.fx != null:
		dust(c, at, 12, 1.4)
	var w = _wood(c)
	if w != null:
		w.needles(at, 7, 1.6, 90.0)


## HIS WAY DONE: his place goes on to where his pictures have carried him, and they are hung from there from now on, in the same frame.
static func stand_here(c, _b) -> void:
	var w = _wood(c)
	if w == null:
		return
	c.m.world = w.to if not (w is Painted) else w.ends
	c._moved = true
	c.m._set_list("rear", true)
	c.m._anim_t = maxf(0.0, c.t - T.OUT)
	c.m._place()
	c.m._show()


static func bellow(c, b) -> void:
	if StagAnew.STAG_ANEW:
		c.m.set_meta("came", true)
		StagAnew.bellow(c.m.mgr)
	else:
		c.m.mgr.sfx.play("stag_roar", 2.0)
	c.m.call_line(LINE, float(b["secs"]))


static func struck(c, _b) -> void:
	var fx = c.m.mgr.fx
	var at: Vector2 = c.m.world + c.m.face.normalized() * 0.45
	var w = _wood(c)
	if w != null:
		# (every bough in the picture lets go of its needles)
		w.needles(c.m.world, 110, 7.5, 190.0)
	if fx == null:
		return
	if w is Painted:
		dust(c, at, 40, 4.6)
		return
	var FL = load("res://scripts/fx_looks.gd")
	fx.ring(at.x, at.y, 2.4, 0.4, PackedColorArray([FL.P["st6"], FL.P["st6"], FL.P["st5"]]), false, {"heavy": true})
	dust(c, at, 60, 4.6)


## Earth, grass and torn moss flung out low along the floor from under his hoofs: a dot or two each, none of it up over him.
static func dust(c, at: Vector2, n: int, speed: float) -> void:
	for i in n:
		var way := Vector2.from_angle(randf() * TAU)
		c.m.mgr.fx.add(at.x + way.x * 0.3, at.y + way.y * 0.3, 0.5, way.x * randf_range(0.4, 1.0) * speed, way.y * randf_range(0.4, 1.0) * speed, randf_range(6.0, 24.0),
			randf_range(0.3, 0.65), Color(["#4c3c30", "#5e4a3a", "#56663a", "#8a7a66"][i % 4]), 1.0 if i % 3 else 0.5, 120.0)


## WHERE THE HERO IS LED TO: four and a half tiles from where he comes to stand, on the hero's side of him; till the tree begins to give, where the
## hero is. The first of these places that is clear.
const NEAR := [Vector2(3.4, -2.95), Vector2(3.55, -2.75), Vector2(3.2, -3.15), Vector2(3.7, -2.55), Vector2(3.0, -3.35), Vector2(3.1, -2.6)]
static func beside(c) -> Vector2:
	var w = _wood(c)
	if w == null or c.t < T.OPEN:
		return c.hero.world
	if w.hero_to == Vector2.INF:
		w.hero_to = c.hero.world
		for p in NEAR:
			var q: Vector2 = w.to + (p if w.right else Vector2(p.y, p.x))
			if c.m.mgr.clear(q.x, q.y, 0.42):
				w.hero_to = q
				break
	return w.hero_to


## THE SCENE'S CAMERA: on the tree and its eyes; with him as he comes out, opening toward the hero; for the rear, both of them, he from hoof to antler
## between the bars; back from both as he lowers his antlers. [seconds, how far toward the hero's side, how far up, zoom], from his feet as drawn.
const EYE := [[0.0, 0.0, 66.0, 2.0], [T.MOVE, 0.0, 66.0, 2.1], [T.OPEN, 0.0, 68.0, 2.2], [T.FALLS_1, 10.0, 72.0, 2.5], [T.FALLS_3, 44.0, 78.0, 2.5],
	[T.OUT + 0.4, 84.0, 94.0, 2.2], [T.HIT, 84.0, 94.0, 2.2], [T.LOW, 90.0, 76.0, 1.8], [T.END - 0.1, 100.0, 52.0, 1.25], [T.END + 0.1, 100.0, 50.0, 1.2]]
## (the painted rear's: he whole between the bars, hoof to antler)
const EYE_REAR := [5.96, 7.3, 92.0, 98.0, 2.0]
## (drawn anew he is half as high again: the picture stands back from him, his crown whole under the bar)
const EYE_ANEW := [[0.0, 0.0, 84.0, 1.8], [T.MOVE, 0.0, 84.0, 1.85], [T.OPEN, 0.0, 86.0, 1.85], [T.FALLS_1, 10.0, 90.0, 1.8], [T.FALLS_3, 44.0, 96.0, 1.75],
	[T.OUT + 0.4, 60.0, 106.0, 1.6], [T.HIT, 60.0, 106.0, 1.6], [T.LOW, 74.0, 80.0, 1.5], [T.END - 0.1, 100.0, 52.0, 1.25], [T.END + 0.1, 100.0, 50.0, 1.2]]
const EYE_REAR_ANEW := [5.96, 7.3, 62.0, 116.0, 1.6]
static func eye(c, _v: Vector2) -> Dictionary:
	var w = _wood(c)
	var side: float = 1.0 if w == null or w.right else -1.0
	var W: Array = EYE_ANEW if StagAnew.STAG_ANEW else EYE
	var k := 1
	while k < W.size() - 1 and c.t >= float(W[k][0]):
		k += 1
	var a: Array = W[k - 1]
	var b: Array = W[k]
	var e := smoothstep(float(a[0]), float(b[0]), c.t)
	var v := Vector3(lerpf(a[1], b[1], e), lerpf(a[2], b[2], e), lerpf(a[3], b[3], e))
	if REAR or StagAnew.STAG_ANEW:
		var R := EYE_REAR_ANEW if StagAnew.STAG_ANEW else EYE_REAR
		v = v.lerp(Vector3(R[2], R[3], R[4]), smoothstep(T.FALLS_3 + 0.1, float(R[0]) - 0.04, c.t) * (1.0 - smoothstep(float(R[1]), T.LOW, c.t)))
		if w is Painted and c._moved:
			# (his place gone on to where his forefeet come down: the picture does not jump with it)
			v.x -= w.lands * (1.0 - smoothstep(T.LOW, T.END, c.t))
	return {"at": c._drawn_at() + Vector2(side * v.x, -v.y), "zoom": v.z}


static func his_own(c, _b) -> void:
	var w = _wood(c)
	if w != null:
		w.give_back()


## THE TREE, THE MIST, THE NEEDLES, AND THE WOOD CLOSING: stood from the moment he waits, played by his scene's own clock (a held frame holds them
## too). It also puts his fight's pictures back on him, at the scene's end or cut short. The split tree stays, lying apart, off the floor's open ground.
class Wood extends Node:
	const NEEDLE := ["#335a40", "#467250", "#264433", "#6a4c2a", "#8c6a3a"]
	var m
	var look
	var art
	var own_art
	var pics: Dictionary
	var base: Vector2
	var to: Vector2
	var tree: Sprite2D
	var mist: Array = []
	var shine: Sprite2D
	var right := true
	var hero_to := Vector2.INF
	var clumps: Array = []
	var song = null
	var done := false
	var after := 0.0
	var _frame := -1
	var _drop := 0.0

	func _pic(i: int) -> Dictionary:
		var f: Array = art._frames[i]
		var p: Dictionary = art._parts[int(f[5])]
		var tex := AtlasTexture.new()
		tex.atlas = art.sheets[int(f[0])]
		tex.region = Rect2(f[1], f[2], f[3], f[4])
		return {"tex": tex, "offset": -Vector2(p["ax"], p["ay"]) * float(p.get("density", 1)), "scale": 2.0 / float(p.get("density", 1))}

	## (a picture hung from the floor point `at`, sorted `before` further down the screen than it)
	func _hang(i: int, at: Vector2, before: float, a := 1.0) -> Sprite2D:
		var s := Sprite2D.new()
		s.centered = false
		s.set_meta("before", before)
		s.position = Iso.to_screen(at.x, at.y) + Vector2(0, before)
		s.modulate.a = a
		_put(s, i)
		look.stands.add_child(s)
		return s

	func _put(s: Sprite2D, i: int) -> void:
		var f := _pic(i)
		s.texture = f["tex"]
		s.scale = Vector2.ONE * float(f["scale"])
		s.offset = f["offset"] - Vector2(0, float(s.get_meta("before"))) / float(f["scale"])

	func build() -> void:
		# (the tree's foot is before him down the screen; what of it is before him is cut out of his own pictures, so it stands behind them)
		tree = _hang(int(pics["tree"]["frames"][0]), base, -1.0)
		tree.name = "stag_split_tree"
		# (the bank of mist, twice: behind the tree as he comes out of it; and, once he stands before it, over the tree and the pines by it, so that
		# there is nothing but mist behind him as he rears)
		mist = [_hang(int(pics["wisp"]["frames"][0]), base, -30.0, 0.7), _hang(int(pics["wisp"]["frames"][1]), base, 30.0, 0.8),
			_hang(int(pics["bank"]["frames"][0]), to, Iso.to_screen(base.x, base.y).y - Iso.to_screen(to.x, to.y).y - 3.0, 0.0),
			_hang(int(pics["bank"]["frames"][0]), to, -34.0, 0.0)]

		# (his light in the mist and his breath, over the hero and all there is)
		shine = _hang(int(pics["shine"]["frames"][0]), to, 60.0)
		shine.visible = false

	## `n` needles and bits of bark let go of round `at`, as far as `r` tiles off, from as high as `high`.
	func needles(at: Vector2, n: int, r: float, high: float) -> void:
		var fx = m.mgr.fx
		if fx == null:
			return
		for i in n:
			var p := at + Vector2.from_angle(randf() * TAU) * r * sqrt(randf())
			fx.add(p.x, p.y, randf_range(high * 0.3, high), randf_range(-0.5, 0.5), randf_range(-0.5, 0.5), randf_range(-6.0, 26.0), randf_range(0.8, 1.7),
				Color(NEEDLE[i % NEEDLE.size()]), 1.0, randf_range(50.0, 110.0))

	func _process(dt: float) -> void:
		if not is_instance_valid(m) or m.dead:
			_clear()
			return
		var c = m.cine
		if not done and c == null:
			# (cut short)
			give_back()
		var t := -1.0
		if not done and c != null and not c.waiting:
			t = float(c.t)
		if done:
			after += dt
			for k in [2, 3]:
				mist[k].modulate.a = move_toward(mist[k].modulate.a, 0.0, dt / 0.5)
			_wall(-1.0)
			if after > 0.8 and mist[2].modulate.a <= 0.0:
				_clear()
			return
		if m.mgr.hero != null and own_art != null and own_art.near and m.world.distance_to(m.mgr.hero.world) < 22.0:
			m.mgr._far_for[own_art.name] = 0.0
			own_art.fetch()
			own_art.collect()
		if t < 0.0:
			return
		var P: Dictionary = pics["tree"]
		var i := clampi(int(floorf((t - float(P["from"])) * float(P["fps"]) + 0.001)), 0, (P["frames"] as Array).size() - 1)
		if i != _frame:
			_frame = i
			_put(tree, int(P["frames"][i]))
		# (the mist comes up behind him before he rears, and goes as he puts his antlers down)
		var a := smoothstep(T.FALLS_3 - 0.35, T.OUT + 0.35, t) * (1.0 - smoothstep(T.HIT + 0.25, T.STAND, t))
		mist[2].modulate.a = a
		mist[3].modulate.a = smoothstep(T.OUT, T.OUT + 0.5, t) * (1.0 - smoothstep(T.HIT + 0.25, T.LOW + 0.2, t))
		for k in [2, 3]:
			mist[k].position.x = Iso.to_screen(to.x, to.y).x + 5.0 * (t - T.UP)
		# (needles and bark off the branches as they move, and as the tree gives)
		_drop -= dt
		if t > T.MOVE + 0.1 and t < T.OPENED + 0.4 and _drop <= 0.0:
			_drop = 0.05
			needles(base + Vector2(0.4, 0.4), 2 if t < T.OPEN else 3, 1.5, 125.0)
		# (the wisps on the grass gone as he comes over them)
		for k in 2:
			mist[k].modulate.a = 0.75 * (1.0 - smoothstep(T.OPEN, T.FALLS_1, t))
		var H: Dictionary = pics["shine"]
		var j := int(floorf((t - float(H["from"])) * 30.0 + 0.001))
		shine.visible = j >= 0 and j < (H["frames"] as Array).size()
		if shine.visible:
			_put(shine, int(H["frames"][j]))
		# (the bellow's wind along the floor and past the hero: needles and moss driven by)
		if t > T.DOWN and t < T.LOW and _drop <= 0.0:
			_drop = 0.03
			_blown()
		_wall(t)

	## THE WOOD CLOSES BEHIND THE HERO: his fight's own clumps of roots and thorny trunks (stag_marks.gd), bursting up round the clearing's edge on
	## the hero's side; a picture only, nothing in it strikes or bars the way; sunk away again as the fight begins.
	func _wall(t: float) -> void:
		var P = m.mgr.perils
		if P == null or P.stands == null or not P.has_film("sg_clump_0"):
			return
		if t >= T.FALLS_2 + 0.15 and clumps.is_empty() and m.mgr.hero != null:
			var o: Dictionary = m.h2.own(m)
			var mid := Vector2(o["cx"], o["cy"])
			var way: Vector2 = m.mgr.hero.world - m.world
			var from := way.angle()
			for q in Marks.wall_at(1.0):
				var off := absf(wrapf(Vector2(q["x"], q["y"]).angle() - from, -PI, PI))
				if off < 1.15:
					clumps.append({"s": P._film_sprite(), "at": mid + Vector2(q["x"], q["y"]), "kind": int(q["kind"]), "up": T.FALLS_2 + 0.15 + off * 0.45})
		for q in clumps:
			if not is_instance_valid(q["s"]):
				continue
			if StagAnew.STAG_ANEW:
				OwnMarks.clump(q["s"], q["kind"], q["at"], 99.0 if done else t - float(q["up"]), after if done else -1.0)
				continue
			var k: int = Marks._frame(99.0, after) if done else Marks._frame(t - float(q["up"]))
			var L: Array = P._fx["films"]["sg_clump_%d" % q["kind"]]["layers"]["stand"]
			P._film_set(q["s"], int(L[clampi(k, 0, L.size() - 1)]) if k >= 0 else -1, q["at"], q["at"].x + q["at"].y)

	func give_back() -> void:
		if done:
			return
		done = true
		if is_instance_valid(shine):
			shine.visible = false
		if song != null and is_instance_valid(song):
			song.stop()
		if not is_instance_valid(m):
			return
		m.art = own_art
		m._list = ""
		m._set_list("idle", true)
		m._show()

	func _blown() -> void:
		var hero = m.mgr.hero
		if hero == null or m.mgr.fx == null:
			return
		var way: Vector2 = (hero.world - m.world).normalized()
		for i in 4:
			var p: Vector2 = m.world + way * randf_range(1.4, 4.6) + way.orthogonal() * randf_range(-1.3, 1.3)
			m.mgr.fx.add(p.x, p.y, randf_range(4.0, 44.0), way.x * randf_range(6.0, 10.0), way.y * randf_range(6.0, 10.0), randf_range(-4.0, 8.0), randf_range(0.25, 0.5),
				Color(NEEDLE[i % NEEDLE.size()]), 1.0, 30.0)

	func _clear() -> void:
		if is_instance_valid(shine):
			shine.queue_free()
		for s in mist:
			if is_instance_valid(s):
				s.queue_free()
		for q in clumps:
			if is_instance_valid(q["s"]):
				q["s"].queue_free()
		# (the tree lies as he left it: its last picture kept, the scene's others let go of)
		if is_instance_valid(tree) and tree.texture != null:
			var img: Image = (tree.texture as AtlasTexture).get_image()
			if img != null:
				tree.texture = ImageTexture.create_from_image(img)
		if is_instance_valid(m):
			m.remove_meta("branches")
		queue_free()


## THE SAME SCENE, HE PAINTED ANEW (`REAR`): his films (stag_rear/scene.json: him, the tree, his light, the mist with the pines in it, what is thrown up) played
## by the scene's clock, each picture kept deflated and opened as it is shown; mirrored whole where he looks left. The wisps and the wood closing are not here
## twice: the wood is his fight's own clumps, as before.
class Painted extends Wood:
	const FILE := "res://assets/monsters/stag_rear/scene"
	## (what stands before what, dots down the screen from the floor point it is hung at)
	const BEFORE := {"mist": -34.0, "light": -33.0, "tree": -1.0, "him": 0.0, "spring": 2.0, "burst": 9.0, "veil": 14.0}
	## His light on whoever stands before him: gold on the edge turned to it, dot by dot, out of the hero's own picture.
	const LIT := "shader_type canvas_item;
uniform float way = -1.0;
uniform float glow = 1.0;
void fragment() {
	vec2 px = vec2(TEXTURE_PIXEL_SIZE.x * way, 0.0);
	vec4 c = texture(TEXTURE, UV);
	float d = 9.0;
	for (int i = 6; i >= 1; i--) { if (texture(TEXTURE, UV + px * float(i)).a < 0.5) { d = float(i); } }
	float lum = dot(c.rgb, vec3(0.3, 0.5, 0.2));
	float a = d < 2.5 ? 0.9 : (d < 8.0 && lum > 0.2 ? 0.5 : 0.0);
	COLOR = vec4(d < 2.5 ? vec3(0.96, 0.78, 0.45) : vec3(0.82, 0.58, 0.28), c.a > 0.5 ? a * glow : 0.0);
}"
	## The blast in his cloak: only what of his picture is cloth (red over all), torn into rows, laid a few dots down the wind behind him.
	const BLOWN := "shader_type canvas_item;
uniform float hard = 0.0;
uniform float beat = 0.0;
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	float row = floor(UV.y / TEXTURE_PIXEL_SIZE.y);
	float h = fract(sin(floor(row / 2.0) * 12.9898 + beat * 7.13) * 43758.5453);
	COLOR = vec4(c.rgb * 0.88, c.a > 0.5 && c.r > max(c.g, c.b) * 1.35 && h < hard ? 1.0 : 0.0);
}"
	var D: Dictionary
	var bytes: PackedByteArray
	## (him alone from a file of his own: STAG_ANEW)
	var own_bytes := PackedByteArray()
	var S := {}
	var shown := {}
	var ends: Vector2
	var lands := 0.0
	var out := false
	var lit: Sprite2D
	var cloak: Array = []
	var winds := {}

	func build() -> void:
		D = JSON.parse_string(preload("res://scripts/ink.gd").words(FILE + ".json"))
		bytes = FileAccess.get_file_as_bytes(FILE + ".bin")
		if StagAnew.STAG_ANEW:
			var A: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/monsters/stag_rear/anew.json"))
			own_bytes = FileAccess.get_file_as_bytes("res://assets/monsters/stag_rear/anew.bin")
			D["films"]["him"] = A["him"]
		var way := 1.0 if right else -1.0
		lands = float(D["lands"])
		to = base + Iso.to_world(Vector2(float(D["stands"][0]) * way, float(D["stands"][1])))
		ends = to + Iso.to_world(Vector2(lands * way, 0.0))
		for n in D["films"]:
			var s := Sprite2D.new()
			s.centered = false
			s.flip_h = not right
			s.scale = Vector2.ONE * float(D["films"][n]["k"])
			s.visible = false
			look.stands.add_child(s)
			S[n] = s
		S["tree"].name = "stag_split_tree"
		tree = S["tree"]
		_film("him", 0, base)
		_film("tree", 0, base)

	## Film `n`'s picture `i`, its own point on the floor point `at`.
	func _film(n: String, i: int, at: Vector2) -> void:
		var s: Sprite2D = S[n]
		if not is_instance_valid(s):
			return
		var p: Array = D["films"][n]["pics"][i]
		if shown.get(n, -1) != int(p[0]):
			shown[n] = int(p[0])
			var w := int(p[2])
			var h := int(p[3])
			var img := Image.create_from_data(w, h, false, Image.FORMAT_RGBA8, (own_bytes if n == "him" and not own_bytes.is_empty() else bytes).slice(int(p[0]), int(p[0]) + int(p[1])).decompress(w * h * 4, FileAccess.COMPRESSION_DEFLATE))
			var was := s.texture as ImageTexture
			if was != null and was.get_width() == w and was.get_height() == h:
				was.update(img)
			else:
				s.texture = ImageTexture.create_from_image(img)
		# (once he is out of the tree he is sorted by where he comes to stand, before the mist)
		var before: float = BEFORE[n] if n != "him" or not out else roundf(Iso.to_screen(to.x, to.y).y - Iso.to_screen(base.x, base.y).y)
		var k: float = s.scale.y
		s.position = Iso.to_screen(at.x, at.y) + Vector2(0, before)
		s.offset = Vector2(float(p[4]) if right else -float(p[4]) - float(p[2]), float(p[5]) - before / k)
		s.visible = true

	## Film `n` where the clock has it, or not at all.
	func _play(n: String, t: float, at: Vector2, hold := false) -> void:
		var F: Dictionary = D["films"][n]
		var i := int(floorf((t - float(F["from"])) * float(F["fps"]) + 0.001))
		var many: int = (F["pics"] as Array).size()
		if hold:
			i = clampi(i, 0, many - 1)
		if i < 0 or i >= many:
			if is_instance_valid(S[n]):
				S[n].visible = false
			return
		_film(n, i, at)

	func _process(dt: float) -> void:
		if not is_instance_valid(m) or m.dead:
			_clear()
			return
		var c = m.cine
		if not done and c == null:
			# (cut short)
			give_back()
		if done:
			after += dt
			S["mist"].modulate.a = move_toward(S["mist"].modulate.a, 0.0, dt / 0.5)
			# (one animal, one painter, one stand: painted anew he needs no bank of mist to change behind)
			if own_bytes.is_empty():
				_play("veil", T.END + after, ends)
			_wall(-1.0)
			if after > 0.8:
				_clear()
			return
		var t := -1.0
		if c != null and not c.waiting:
			t = float(c.t)
		if m.mgr.hero != null and own_art != null and own_art.near and m.world.distance_to(m.mgr.hero.world) < 22.0:
			m.mgr._far_for[own_art.name] = 0.0
			own_art.fetch()
			own_art.collect()
		if t < 0.0:
			return
		out = t >= T.OPENED
		_play("him", t, base, true)
		_play("tree", t, base, true)
		_play("light", t, to)
		_play("spring", t, to)
		_play("burst", t, ends + Iso.to_world(Vector2((22.0 if right else -22.0), 0.0)))
		if own_bytes.is_empty():
			_play("veil", t, ends)
		var i := clampi(int(floorf(t * 30.0 + 0.001)), 0, (D["push"] as Array).size() - 1)
		# (the mist comes up behind him before he rears, and goes as he puts his antlers down)
		var a := smoothstep(T.FALLS_3 - 0.35, T.OUT + 0.2, t) * (1.0 - smoothstep(T.HIT + 0.3, T.STAND, t))
		if a > 0.0:
			_film("mist", int(D["push"][i]), to)
		S["mist"].visible = a > 0.0
		S["mist"].modulate.a = a
		_drop -= dt
		if t > T.MOVE + 0.1 and t < T.OPENED + 0.4 and _drop <= 0.0:
			_drop = 0.05
			needles(base + Vector2(0.4, 0.4), 2 if t < T.OPEN else 3, 1.5, 125.0)
		if t > T.DOWN and t < T.LOW and _drop <= 0.0:
			_drop = 0.03
			_blown()
		_on_hero(t, float(D["light"][i]))
		_wall(t)

	## What reaches the hero: the light on him; the bellow's blast in his scarf and his cloak.
	func _on_hero(t: float, glow: float) -> void:
		var hero = m.mgr.hero
		if hero == null or hero._sprite == null:
			return
		var spr: Sprite2D = hero._sprite
		if lit == null:
			lit = _over(spr, LIT, false)
			for k in 3:
				cloak.append(_over(spr, BLOWN, true))
		var way := (1.0 if right else -1.0) * signf(spr.scale.x)
		_as(lit, spr)
		lit.visible = glow > 0.02
		lit.material.set_shader_parameter("way", -way)
		lit.material.set_shader_parameter("glow", glow)
		var gale := smoothstep(T.DOWN + 0.02, T.HIT, t) * (1.0 - smoothstep(T.HIT + 0.45, T.STAND, t))
		for k in cloak.size():
			var s: Sprite2D = cloak[k]
			_as(s, spr)
			s.visible = gale > 0.02
			s.position = Vector2(way * roundf((2.0 + 2.0 * k) * gale + 1.0 * sin(t * 31.0 + k)), -roundf(gale * k * 0.7))
			s.material.set_shader_parameter("hard", gale * (0.95 - 0.27 * k))
			s.material.set_shader_parameter("beat", floorf(t * 15.0) + k)
		_wind(hero, gale)

	func _over(spr: Sprite2D, code: String, behind: bool) -> Sprite2D:
		var s := Sprite2D.new()
		s.centered = false
		s.show_behind_parent = behind
		s.visible = false
		s.material = ShaderMaterial.new()
		s.material.shader = Shader.new()
		s.material.shader.code = code
		spr.add_child(s)
		return s

	func _as(s: Sprite2D, spr: Sprite2D) -> void:
		# (a packed picture is places in a list: ink.gd)
		preload("res://scripts/ink.gd").wear(s, spr.texture)
		s.offset = spr.offset
		s.flip_h = spr.flip_h

	## (his scarf, feather or braids: their own wind, many times over while the blast is on; given back after)
	func _wind(hero, gale: float) -> void:
		if hero.tails == null:
			return
		for n in hero.tails.defs:
			var d = hero.tails.defs[n]
			if d is Dictionary and d.has("wind"):
				if not winds.has(n):
					winds[n] = float(d["wind"])
				d["wind"] = float(winds[n]) * (1.0 + 7.0 * gale)

	func _off_hero() -> void:
		for s in [lit] + cloak:
			if is_instance_valid(s):
				s.queue_free()
		lit = null
		cloak.clear()
		if m != null and is_instance_valid(m) and m.mgr.hero != null and not winds.is_empty():
			_wind(m.mgr.hero, 0.0)
		winds.clear()

	func give_back() -> void:
		if done:
			return
		done = true
		_off_hero()
		for n in ["him", "light", "spring", "burst"]:
			S[n].visible = false
		# (cut short: the tree as he would have left it)
		_play("tree", 99.0, base, true)
		if song != null and is_instance_valid(song):
			song.stop()
		m.art = own_art
		m._list = ""
		m._set_list("idle", true)
		m._show()

	## All of it let go; the tree lies as he left it.
	func _clear() -> void:
		_off_hero()
		for n in S:
			if n != "tree" and is_instance_valid(S[n]):
				S[n].queue_free()
		for q in clumps:
			if is_instance_valid(q["s"]):
				q["s"].queue_free()
		bytes = PackedByteArray()
		if is_instance_valid(m):
			m.remove_meta("branches")
		queue_free()
