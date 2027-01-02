## THE WORLD ANSWERS A BLOW, for every hero drawn new (first.gd): what is done to the struck one, to the floor and to the picture when something of his meets somebody. SEEN ONLY: nobody is
## moved, harmed or stopped by it but as the rules had it. With the switch off, or for a hero without new pictures, nothing here is asked.
##   THE PICTURE HOLDS for two pictures as steel meets something (never twice within a fifth of a second: fx.gd hold)
##   THE STRUCK ONE IS SHOVED the way the blade went, bends away from it and springs back; the bigger he is the less
##   CHIPS OF WHAT HE IS MADE OF fly the way the blade went and lie a moment: bone, steel, wood, cloth, stone, feather, glass, hide, ink; off steel and stone sparks besides
##   A SMALL ONE THAT DIES OF IT is thrown a tile or two along the blow
##   WHERE THE BLADE GOES THROUGH THE FLOOR: sparks, and a pale scratch that fades
##   A LIGHT KICK of the picture the same way, only for a blow that asks for it (the last of a chain). Never a shake.
##   A BLOW THAT COMES STRAIGHT DOWN (`down`, a chop) throws nobody: a small one comes down in a heap where he stands, what he is made of goes out to both sides along the floor; a large one is
##   pressed a few dots lower and comes up again
## WHAT A HERO SAYS OF A BLOW: nothing is needed. Which way it goes is read off the path of what he strikes with (`tip` in his list's `room`), the floor off where that is at it. A list may say
## more in `blow` (tools/first/bake.ts): {way: [ahead, to his left], hold: pictures (2), kick: dots (0), flinch: how far one who lives bends from it where he stands (0: not at all; nobody is moved by a hit), chips: times as many (1), throw: tiles (1.6), high: dots (30),
## down: true, thud: [a sound of the game's, dB] under the hit}
## For something of his own (a shot that goes in, a blast): h.first.Answers.of(h).hit(m, way on the floor, {the same}); .floor_cut(from, to, on the floor in tiles); .sparks(at, height, way, how many)
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const L := preload("res://scripts/fx_looks.gd")

## A shove: how far (dots), how far he bends (a share of his height), by his size.
const SHOVE := {"small": [11.0, 0.3], "medium": [8.0, 0.2], "large": [4.0, 0.09], "boss": [2.0, 0.0]}
const SHOVED := 0.24
const FLAT := {"small": 0.3, "medium": 0.2, "large": 0.05}
## What each of them is made of (fx_looks.gd MATTER has their colours); who is not here: steel where sparks fly off it, else hide or cloth by whether it bleeds.
const MADE := {
	"bone": ["skeleton", "archer", "boneward", "golem", "champion", "marksman", "amalgam", "beast", "mite", "dead"],
	"steel": ["guardian", "warden", "chained", "chained1", "chained2", "pguard", "qguard", "kknight", "xbow", "gking", "stoker"],
	"stone": ["qgolem", "rubbling", "unfinished", "warchief", "gargoyle"],
	"cloth": ["cultist", "priest", "headsman", "fleshmancer", "dagger", "minifm", "chanter", "firepot", "cantor", "keyblade", "keyflame", "hushed", "watch", "scribe", "fieldhand", "carter", "patient", "orderly", "crier",
		"physician", "censor", "gardener", "groom", "footman", "dancer", "order", "prince", "lady", "climber8", "princess", "shade", "wsboss", "bookwarden"],
	"feather": ["vulture", "queen", "swan", "quill"],
	"glass": ["reflection", "gqueen", "rshade", "rshadow", "hshape"],
	"wood": ["stag", "dredger"],
	"ink": ["inkling", "palimpsest", "scraper"],
}
## The shapes, in dots round their own middle: [[corners], tone (0 lit, 1 its own, 2 its shade)] each; no two alike.
const SHAPES := {
	"bone": [
		[[[-6, -2, 4, -2, 4, 0, -6, 0], 0], [[-6, 0, 4, 0, 4, 2, -6, 2], 1], [[4, -4, 8, -3, 8, 0, 4, 0], 0], [[4, 0, 8, 0, 7, 4, 4, 3], 1]],
		[[[-5, -1, 2, -4, 6, 0, -5, 1], 0], [[-5, 1, 6, 0, 1, 3], 2]],
		[[[-3, -3, 3, -3, 3, 0, -3, 1], 0], [[-3, 1, 3, 0, 2, 3, -2, 3], 1]],
	],
	"steel": [
		[[[-6, -3, 5, -4, 6, 0, -5, 1], 0], [[-5, 1, 6, 0, 4, 4, -3, 4], 2]],
		[[[-4, -3, 4, -2, 2, 1, -4, 1], 0], [[-4, 1, 2, 1, 0, 4], 1]],
		[[[-7, -1, 7, -2, 7, 0, -7, 1], 0], [[-7, 1, 7, 0, 5, 2, -5, 3], 2]],
	],
	"stone": [
		[[[-5, -4, 2, -5, 5, -1, -4, 1], 0], [[-4, 1, 5, -1, 4, 4, -2, 5], 2]],
		[[[-3, -3, 3, -2, 2, 1, -4, 1], 0], [[-4, 1, 2, 1, 1, 3, -2, 3], 1]],
		[[[-7, -3, 1, -6, 7, -2, 1, 1, -6, 2], 0], [[-6, 2, 1, 1, 7, -2, 6, 4, -1, 6], 2]],
	],
	"wood": [
		[[[-9, -1, 6, -3, 9, 0, -8, 1], 0], [[-8, 1, 9, 0, 3, 3, -5, 2], 2]],
		[[[-6, -1, 6, -1, 5, 1, -5, 1], 0], [[-5, 1, 5, 1, 1, 3], 1]],
		[[[-4, -2, 7, 0, -4, 1], 0], [[-4, 1, 7, 0, -2, 3], 2]],
	],
	"cloth": [
		[[[-6, -4, 1, -6, 5, -1, -4, 2], 1], [[-4, 2, 5, -1, 7, 4, -1, 6], 2]],
		[[[-4, -3, 4, -3, 2, 2, -5, 3], 0], [[2, 2, 4, -3, 6, 3], 1]],
		[[[-7, -2, 0, -4, 3, 0, -5, 3], 1], [[3, 0, 0, -4, 7, 1, 4, 4], 2]],
	],
	"hide": [
		[[[-5, -3, 2, -4, 4, 0, -4, 1], 1], [[-4, 1, 4, 0, 2, 4, -2, 3], 2]],
		[[[-3, -2, 3, -3, 3, 1, -3, 2], 0], [[-3, 2, 3, 1, 0, 4], 2]],
	],
	"feather": [
		[[[-8, 0, -2, -3, 6, -2, 9, 0], 0], [[-8, 0, 9, 0, 4, 3, -3, 3], 1]],
		[[[-6, 0, 0, -2, 7, 0], 0], [[-6, 0, 7, 0, 1, 3], 2]],
	],
	"glass": [
		[[[-6, 1, 3, -5, 4, 1], 0], [[-6, 1, 4, 1, 0, 4], 2]],
		[[[-2, -5, 3, 0, -3, 2], 0], [[-3, 2, 3, 0, 1, 4], 1]],
	],
	"ink": [
		[[[-3, -3, 2, -4, 4, 0, 1, 4, -4, 2], 1]],
		[[[-2, -2, 3, -1, 1, 3, -3, 1], 2]],
	],
}
## Its three tones, light, middling, dark, where it is always the same stuff (cloth, hide, feathers and ink take the struck one's own: fx_looks.gd MATTER).
const TONES := {"bone": ["#fff6dc", "#dcc49c", "#7a5c60"], "steel": ["#f4fbff", "#a4b8cc", "#46547a"], "stone": ["#e6dfda", "#a89ea6", "#584f66"], "wood": ["#e8bc80", "#a86c3a", "#56302c"],
	"glass": ["#f6ffff", "#a6dcea", "#477a9e"]}
## How each falls: [how fast it is thrown (tiles a second, times this), its weight (dots a second a second), how much the air holds it, how many in one blow]
const FLIGHT := {"bone": [1.0, 560.0, 0.6, 7], "steel": [1.05, 620.0, 0.4, 6], "stone": [0.85, 700.0, 0.3, 7], "wood": [1.05, 520.0, 0.7, 7], "cloth": [0.8, 210.0, 2.6, 5], "hide": [0.8, 480.0, 0.9, 5],
	"feather": [0.75, 90.0, 3.4, 6], "glass": [1.15, 600.0, 0.4, 8], "ink": [0.9, 560.0, 0.6, 7]}
const LIES := 0.75
## The picture holds in the very moment of the blow: what flies is by then so long on its way (seconds), a burst and not a lump.
const AHEAD := 0.05
const MOST := 70
## The sparks of struck steel, from the first moment to the last.
const SPARK := [Color("#fffdf0"), Color("#ffe9a0"), Color("#ffb648"), Color("#d8661e")]
const BLOOD := [Color("#c22a34"), Color("#7e1424"), Color("#4a0c1c")]
## A scratch: how long it is seen, and its tones (on the floor's own grey: nearly white at first).
const SCRATCH := 1.5

var h
var _shoved: Array = []
var _chips: Array = []
var _sparks: Array = []
var _cuts: Array = []
var _marks: Array = []
var _nudge := {}
var _air: Node2D
## (for the checks: how often each has answered)
var seen := {"held": 0, "shoved": 0, "chips": 0, "thrown": 0, "driven": 0, "scratch": 0, "kick": 0}
## (the use of a move whose blow has gone through the floor already)
var _floor_of := -1


## The one of this place (a child of its fx.gd: on the floor, under who stands), made when it is first wanted; null where the place has none.
static func of(hero):
	if hero.fx == null or not is_instance_valid(hero.fx):
		return null
	if hero.first.answers == null or not is_instance_valid(hero.first.answers) or hero.first.answers.get_parent() != hero.fx:
		var a = new()
		a.h = hero
		hero.first.answers = a
		hero.fx.add_child(a)
	return hero.first.answers


func _ready() -> void:
	name = "Answers"
	L.ready_up()
	_air = Node2D.new()
	_air.z_index = 41
	_air.draw.connect(_draw_air)
	add_child(_air)


## What is struck by move `i` of his (hero.gd hit_monster, after the harm is done): `quiet`, one of the many a wide blow catches after its first.
static func met(hero, m, i: int, quiet: bool) -> void:
	var a = of(hero)
	if a != null:
		a._met(m, i, quiet)


func _met(m, i: int, quiet: bool) -> void:
	var out: Vector2 = m.world - h.world
	out = out.normalized() if out.length() > 0.05 else h.face
	var way := out
	# (what flies says its own way: first.gd how_met)
	var own: Dictionary = h.first.how_met(m, i, quiet)
	if not own.is_empty():
		hit(m, own.get("way", out), own, bool(own.get("quiet", quiet)))
		return
	var how := {}
	var now: Dictionary = h.first.now
	var blade: bool = not now.is_empty() and now["L"].has("hit") and absi(int(now["i"]) - int(now["L"]["hit"])) < 6
	if blade:
		how = now["L"].get("blow", {})
		way = h.first.blow_way(out)
	if h.burst_from.size() == 3:
		var by: Vector2 = m.world - (h.burst_from[0] as Vector2)
		way = by.normalized() if by.length() > 0.1 else out
	if not blade:
		how = {"hold": 0 if quiet else 1}
	hit(m, way, how, quiet)


## `m` is struck the way `way` (on the floor).
func hit(m, way: Vector2, how := {}, quiet := false) -> void:
	if not is_instance_valid(m):
		return
	var size := str(m.def.get("size", "small"))
	if m.boss:
		size = "boss"
	# (a chop: down the picture, whatever way he faces)
	var down: bool = bool(how.get("down", false))
	var on := Vector2.DOWN if down else Iso.to_screen(way.x, way.y).normalized()
	var made := made_of(m)
	if not quiet and how.has("thud") and h.sfx != null:
		h.sfx.play(str(how["thud"][0]), float(how["thud"][1]))
	# --- the picture holds
	var pics := int(how.get("hold", 2))
	if pics > 0 and not quiet and h.fx._since_hold >= 0.2:
		seen["held"] += 1
		h.fx.hold(pics / 30.0 - 0.004)
	# --- he is shoved, or thrown
	if m.dead and down:
		if m.has_method("flung_by") and m.get("horde") == null:
			seen["driven"] += 1
			if FLAT.has(size):
				m.trod = FLAT[size]
			# (he falls where he stands, whoever asks to have him thrown after this)
			m.flung_by(way, 0.0, 0.0)
	elif m.dead:
		if size in ["small", "medium"] and m.has_method("flung_by") and m.get("horde") == null:
			seen["thrown"] += 1
			var far: float = float(how.get("throw", 1.6)) * (1.0 if size == "small" else 0.55)
			m.flung_by(way, far, float(how.get("high", 30.0)) * (1.0 if size == "small" else 0.6))
	else:
		# (A HIT MOVES NOBODY: the owner's pick, 30 December 2026: “Maybe a flinch if it’s a really big hit.” So nothing, but for a blow that asks for it, `flinch`: he bends from it where he stands,
		# his feet where they are, and is upright again)
		var k := float(how.get("flinch", 0.0)) * (0.6 if quiet else 1.0)
		if k > 0.0:
			seen["shoved"] += 1
			var s: Array = SHOVE.get(size, SHOVE["small"])
			_shoved = _shoved.filter(func(q): return q["m"] != m)
			var q := {"m": m, "by": Vector2.ZERO, "lean": float(s[1]) * k * signf(on.x if absf(on.x) > 0.2 else 1.0), "t": 0.0}
			_shoved.append(q)
			_push(q)
	# --- what he is made of
	var high: float = clampf(m._head() * 1.1, 14.0, 60.0)
	var many := float(FLIGHT[made][3]) * float(how.get("chips", 1.0)) * (0.5 if quiet else 1.0) * (1.4 if m.dead else 1.0)
	var big := 1.0 + 0.25 * ["small", "medium", "large", "boss"].find(size)
	if down:
		for side: float in [1.0, -1.0]:
			chips(m.world, 12.0, way.orthogonal() * side, made, colours(m, made), roundi(many * 0.5), big, true)
	else:
		chips(m.world, high, way, made, colours(m, made), roundi(many), big)
	if made in ["steel", "stone"] or bool(_matter(m).get("sparks", false)):
		sparks(m.world, high, way, 5 if quiet else 9)
	if bool(_matter(m).get("blood", false)) and made in ["hide", "cloth"]:
		chips(m.world, high, way, "ink", BLOOD, 3, 0.7)
	# (`cut`: false, what met him has no edge: a ball, a fist)
	if not quiet and bool(how.get("cut", true)):
		_cuts.append({"at": m.world, "z": high + m._lift, "on": on, "long": 20.0 + 10.0 * ["small", "medium", "large", "boss"].find(size), "t": 0.0})
	# --- the picture goes with a blow that asks for it
	if not quiet and how.has("kick"):
		kick(way, float(how["kick"]), down)


## The picture pushed `dots` the way `way` (on the floor), or straight `down`, and back: never a shake.
func kick(way: Vector2, dots: float, down := false) -> void:
	seen["kick"] += 1
	_nudge = {"by": (Vector2.DOWN if down else Iso.to_screen(way.x, way.y).normalized()) * dots, "t": 0.0}


# --- what he is made of ---

static func _name(m) -> String:
	var art = m.get("art")
	var n := str(art.name) if art != null else str(m.kind)
	return n.get_slice(":", 0)


static func _matter(m) -> Dictionary:
	return L.MATTER.get(_name(m), L.MATTER.get(str(m.kind), {}))


static func made_of(m) -> String:
	for n in [_name(m), str(m.kind)]:
		for k in MADE:
			if n in MADE[k]:
				return k
	var of_ := _matter(m)
	return "steel" if bool(of_.get("sparks", false)) else "hide" if bool(of_.get("blood", true)) else "cloth"


## Its three tones, light, middling, dark.
static func colours(m, made := "") -> Array:
	if TONES.has(made):
		return (TONES[made] as Array).map(func(c): return Color(c))
	var b: PackedColorArray = _matter(m).get("bits", PackedColorArray([Color("#8a8790"), Color("#6c6874"), Color("#4e4a58")]))
	var by: Array = Array(b)
	by.sort_custom(func(p, q): return p.get_luminance() > q.get_luminance())
	var light: Color = by[0]
	var mid: Color = light.lerp(Color("#2a2450"), 0.34) if by.size() < 2 or by[0].is_equal_approx(by[1]) else by[1]
	var dark: Color = (by[by.size() - 1] as Color).lerp(Color("#1a1238"), 0.45)
	return [light.lerp(Color.WHITE, 0.12), mid, dark]


# --- laid ---

## `n` pieces of `made` thrown from `at` (tiles), `z` dots up, the way `way`; `col` its three tones, `big` how large; `low`: along the floor.
func chips(at: Vector2, z: float, way: Vector2, made: String, col: Array, n: int, big := 1.0, low := false) -> void:
	seen["chips"] += n
	var F: Array = FLIGHT[made]
	for i in n:
		if _chips.size() >= MOST:
			_chips.pop_front()
		var fast := randf_range(2.2, 6.6) * float(F[0])
		var go := way.rotated(randf_range(-0.55, 0.55)) * fast
		var up := randf_range(15.0, 85.0) if low else randf_range(40.0, 175.0)
		_chips.append({"p": at + way * 0.15 + go * AHEAD, "z": z * randf_range(0.6, 1.25) + up * AHEAD, "v": go, "vz": up, "g": float(F[1]), "air": float(F[2]), "made": made, "of": randi() % (SHAPES[made] as Array).size(), "col": col,
			"a": randf() * TAU, "turn": randf_range(8.0, 22.0) * (1.0 if randf() < 0.5 else -1.0), "big": big * randf_range(0.6, 1.1), "t": 0.0, "down": -1.0, "flat": randf() * TAU})


## Sparks off struck steel or stone, `n` of them.
func sparks(at: Vector2, z: float, way: Vector2, n: int) -> void:
	for i in n:
		if _sparks.size() > 60:
			_sparks.pop_front()
		var go := way.rotated(randf_range(-0.7, 0.7)) * randf_range(4.0, 11.0)
		var up := randf_range(-30.0, 190.0)
		_sparks.append({"p": at + go * AHEAD * 0.7, "z": maxf(0.0, z * randf_range(0.7, 1.1) + up * AHEAD * 0.7), "v": go, "vz": up, "t": 0.0, "life": randf_range(0.1, 0.26)})


## The blade goes through the floor from `a` to `b` (tiles): sparks along it, and what it leaves.
func floor_cut(a: Vector2, b: Vector2, deep := 1.0) -> void:
	floor_along([a, b], deep)


## The same along a way of its own, a curve through these places.
func floor_along(path: Array, deep := 1.0) -> void:
	# (it goes in a little before the first of them and comes out a little after the last)
	var P: Array = path.duplicate()
	P.push_front(P[0] + (P[0] - P[1]) * 0.4)
	P.append(P[-1] + (P[-1] - P[-2]) * 0.4)
	var curve: Array = []
	for i in P.size() - 1:
		var p0: Vector2 = P[maxi(0, i - 1)]
		var p3: Vector2 = P[mini(P.size() - 1, i + 2)]
		for q in 5:
			curve.append((P[i] as Vector2).cubic_interpolate(P[i + 1], p0, p3, q / 5.0))
	curve.append(P[-1])
	var n := curve.size() - 1
	if (curve[0] as Vector2).distance_to(curve[n]) < 0.15:
		return
	seen["scratch"] += 1
	if _marks.size() > 9:
		_marks.pop_front()
	var spot := func(k: float) -> Vector2:
		var f := clampf(k, 0.0, 1.0) * n
		return (curve[mini(n, floori(f))] as Vector2).lerp(curve[mini(n, floori(f) + 1)], f - floorf(f))
	# (never one clean line: two or three strokes beside each other, each broken where the stone was lower)
	var strokes: Array = []
	for s in 3:
		var at := randf_range(0.0, 0.1) if s == 0 else randf_range(0.1, 0.3)
		var end := randf_range(0.9, 1.0) if s == 0 else randf_range(0.6, 0.9)
		var aside: float = [0.0, 0.055, -0.05][s]
		while at < end:
			var on := minf(end, at + randf_range(0.2, 0.46))
			var line: Array = []
			for q in 5:
				var k := lerpf(at, on, q / 4.0)
				var way_: Vector2 = (spot.call(k + 0.04) - spot.call(k - 0.04)).normalized()
				line.append(spot.call(k) + way_.orthogonal() * aside)
			strokes.append([line, (3.2 if s == 0 else 1.7) * deep * (1.0 - 0.45 * absf(at + on - 1.0)), s])
			at = on + randf_range(0.03, 0.09)
	_marks.append({"on": strokes, "t": 0.0})
	var out: Vector2 = (P[-1] - P[-2]).normalized()
	sparks(P[-2], 3.0, out, 10)
	sparks(spot.call(0.4), 3.0, out, 6)
	var own = h.fx.get("stones") if h.fx != null else null
	chips(P[-2], 4.0, out, "stone", Array(own).slice(0, 3) if own != null and own.size() > 2 else [Color("#cfc9d2"), Color("#8e8898"), Color("#4a4458")], 5, 0.7)


# --- each frame ---

## (his blade in the picture he is shown in: through the floor, once a blow: called by first.gd)
func blade(use: int, path: Array) -> void:
	if use == _floor_of or path.size() < 2:
		return
	_floor_of = use
	floor_along(path)


func _push(q: Dictionary) -> void:
	var m = q["m"]
	var t: float = q["t"]
	# (at once two thirds of the way, all of it a moment after, and back with one small swing past his place)
	var k: float = lerpf(0.66, 1.0, clampf(t / 0.05, 0.0, 1.0)) if t < 0.07 else cos((t - 0.07) / (SHOVED - 0.07) * PI * 0.75) * (1.0 - (t - 0.07) / (SHOVED - 0.07))
	m.shoved = (q["by"] as Vector2) * k
	if m._sprite != null:
		m._sprite.skew = -float(q["lean"]) * k
	m._place()


func _process(dt: float) -> void:
	for q in _shoved:
		q["t"] = float(q["t"]) + dt
		if not is_instance_valid(q["m"]):
			q["t"] = 9.0
			continue
		if float(q["t"]) >= SHOVED or q["m"].dead:
			q["t"] = 9.0
			q["m"].shoved = Vector2.ZERO
			if q["m"]._sprite != null:
				q["m"]._sprite.skew = 0.0
			if not q["m"].dead:
				q["m"]._place()
			continue
		_push(q)
	_shoved = _shoved.filter(func(q): return float(q["t"]) < 9.0)
	for c in _chips:
		c["t"] = float(c["t"]) + dt
		if float(c["down"]) >= 0.0:
			c["down"] = float(c["down"]) + dt
			continue
		c["v"] = (c["v"] as Vector2) * maxf(0.0, 1.0 - float(c["air"]) * dt)
		c["vz"] = float(c["vz"]) - float(c["g"]) * dt
		c["p"] = (c["p"] as Vector2) + (c["v"] as Vector2) * dt
		c["z"] = float(c["z"]) + float(c["vz"]) * dt
		c["a"] = float(c["a"]) + float(c["turn"]) * dt
		if float(c["z"]) <= 0.0:
			c["z"] = 0.0
			if float(c["vz"]) < -120.0 and not c.has("once") and str(c["made"]) not in ["cloth", "feather", "ink"]:
				c["once"] = true
				c["vz"] = -float(c["vz"]) * 0.32
				c["v"] = (c["v"] as Vector2) * 0.5
			else:
				c["down"] = 0.0
				c["a"] = roundf(float(c["a"]) / PI) * PI + randf_range(-0.5, 0.5)
	_chips = _chips.filter(func(c): return float(c["down"]) < LIES)
	for s in _sparks:
		s["t"] = float(s["t"]) + dt
		s["p"] = (s["p"] as Vector2) + (s["v"] as Vector2) * dt
		s["vz"] = float(s["vz"]) - 700.0 * dt
		s["z"] = float(s["z"]) + float(s["vz"]) * dt
		if float(s["z"]) < 0.0:
			s["z"] = -float(s["z"])
			s["vz"] = absf(float(s["vz"])) * 0.5
	_sparks = _sparks.filter(func(s): return float(s["t"]) < float(s["life"]))
	for c in _cuts:
		c["t"] = float(c["t"]) + dt
	_cuts = _cuts.filter(func(c): return float(c["t"]) < 0.1)
	for q in _marks:
		q["t"] = float(q["t"]) + dt
	_marks = _marks.filter(func(q): return float(q["t"]) < SCRATCH)
	if not _nudge.is_empty():
		_nudge["t"] = float(_nudge["t"]) + dt
		var t: float = _nudge["t"]
		var k := 1.0 if t < 0.04 else 1.0 - smoothstep(0.04, 0.2, t)
		h.nudged = ((_nudge["by"] as Vector2) * k).round()
		if t > 0.2:
			_nudge = {}
			h.nudged = Vector2.ZERO
	queue_redraw()
	_air.queue_redraw()


func _exit_tree() -> void:
	if h != null and is_instance_valid(h):
		h.nudged = Vector2.ZERO


## On the screen, picture dots: `p` on the floor, `z` up.
func _at(p: Vector2, z := 0.0) -> Vector2:
	var lift: float = h.map.lift_at(p.x, p.y) if h.map != null and not h.map.height.is_empty() else 0.0
	return Iso.to_screen(p.x, p.y) - Vector2(0.0, z + lift)


func _draw() -> void:
	# (pale at first, then it takes the floor's own tone again, in steps, thinner)
	for q in _marks:
		var k: float = float(q["t"]) / SCRATCH
		var step := floori(k * 5.0)
		var c: Color = [Color("#fffaf0"), Color("#d9d2d6"), Color("#a59db0b8"), Color("#8a829a80"), Color("#7a728c48")][mini(4, step)]
		for s in q["on"]:
			var line: Array = (s[0] as Array).map(func(p): return _at(p))
			var w: float = maxf(1.0, float(s[1]) * (1.0 - 0.6 * k))
			# (a groove: its near lip dark, its far one pale; thin where it goes in and where it comes out)
			if step < 3 and int(s[2]) == 0:
				_groove(line, w, Vector2(0, 1.5), Color("#1c163066"))
			_groove(line, w, Vector2.ZERO, c)
	for c in _chips:
		if float(c["down"]) >= 0.0:
			_chip(self, c)


func _groove(line: Array, w: float, off: Vector2, c: Color) -> void:
	var n := line.size() - 1
	for i in n:
		var a: Vector2 = line[i] + off
		var b: Vector2 = line[i + 1] + off
		var side := (b - a).normalized().orthogonal() * 0.5
		var wa := w * sin(PI * clampf((i + 0.12) / n, 0.0, 1.0))
		var wb := w * sin(PI * clampf((i + 0.88) / n, 0.0, 1.0))
		if a.distance_to(b) > 0.3:
			draw_colored_polygon(PackedVector2Array([a + side * wa, b + side * wb, b - side * maxf(wb, 0.4), a - side * maxf(wa, 0.4)]), c)


func _draw_air() -> void:
	for c in _chips:
		if float(c["down"]) < 0.0:
			_chip(_air, c)
	for s in _sparks:
		var k: float = float(s["t"]) / float(s["life"])
		var a := _at(s["p"], s["z"])
		var v: Vector2 = Iso.to_screen(s["v"].x, s["v"].y) - Vector2(0.0, float(s["vz"]))
		var b := a - v.normalized() * maxf(2.0, v.length() * 0.026 * (1.0 - k))
		var w := 2.0 if k < 0.35 else 1.0
		_air.draw_line(b, a, SPARK[mini(3, int(k * 3.4) + 1)], w)
		_air.draw_rect(Rect2(a.round() - Vector2(w, w) * 0.5, Vector2(w, w)), SPARK[mini(3, int(k * 3.0))])
	# (where the edge met him: one clean cut of light across him, the way it went)
	for q in _cuts:
		var k: float = float(q["t"]) / 0.1
		var o := _at(q["at"], 0.0) - Vector2(0.0, float(q["z"]))
		var u: Vector2 = q["on"]
		var n := u.orthogonal()
		var far: float = float(q["long"]) * (0.7 + 0.5 * k)
		var w: float = 5.0 * (1.0 - k)
		var from := o - u * far * lerpf(1.0, 0.1, k)
		_air.draw_colored_polygon(PackedVector2Array([from, o + n * w, o + u * far, o - n * w * 0.7]), Color("#fffef8"))


func _chip(ci: CanvasItem, c: Dictionary) -> void:
	var o := _at(c["p"], c["z"])
	var big: float = c["big"]
	var down: float = c["down"]
	if down > LIES * 0.6:
		# (it sinks away, smaller and smaller, never a haze)
		big *= 1.0 - (down - LIES * 0.6) / (LIES * 0.4)
	if big < 0.18:
		return
	var turn: float = c["a"]
	# (cloth and feathers turn over as they fall; what lies is flat on the floor)
	var thin := 1.0
	if str(c["made"]) in ["cloth", "feather"] and down < 0.0:
		thin = 0.35 + 0.65 * absf(sin(float(c["flat"]) + float(c["t"]) * 11.0))
	elif down >= 0.0:
		thin = 0.55
	var x := Vector2.from_angle(turn) * big
	var y := x.orthogonal() * -1.0
	if down >= 0.0:
		x.y *= 0.6
		y.y *= 0.6
	for f in SHAPES[c["made"]][c["of"]]:
		var pts := PackedVector2Array()
		var q: Array = f[0]
		for i in range(0, q.size(), 2):
			pts.append(o + x * float(q[i]) + y * float(q[i + 1]) * thin)
		if absf(_area(pts)) > 0.6:
			var col := PackedColorArray()
			col.resize(pts.size())
			col.fill(c["col"][f[1]])
			RenderingServer.canvas_item_add_triangle_array(ci.get_canvas_item(), _cut_of(q), pts, col)


## a chip's shape in triangles, cut once and at a good size: turned, flattened and small, the same three corners still hold
static var _shapes := {}


static func _cut_of(q: Array) -> PackedInt32Array:
	if not _shapes.has(q):
		var big := PackedVector2Array()
		for i in range(0, q.size(), 2):
			big.append(Vector2(float(q[i]), float(q[i + 1])) * 100.0)
		_shapes[q] = Geometry2D.triangulate_polygon(big)
	return _shapes[q]


static func _area(p: PackedVector2Array) -> float:
	var s := 0.0
	for i in p.size():
		s += p[i].cross(p[(i + 1) % p.size()])
	return s / 2.0
