## THE CANTOR'S ENTRANCE (floor 8), for boss_cine.gd: HIS ECHO ANSWERS (its art: src/art/cantor_scene.ts, baked by
## tools/bake_cantor_entrance.ts; how such a scene is made: docs/audit/2026-12-20/boss-intros).
## HE IS HEARD BEFORE HE IS SEEN (`wait`): far up his ground, in the haze under its two far walls, swinging his bell.
## The hero comes into his ground: he comes down toward us, a step, a stroke, a step; stops; nothing for half a second. Then, too late, the
## same steps and the same bell: an echo walks out of the one wall, stone running off it, and another out of the other. He strikes once
## more, and the echo runs: four more out of the rock, round the bowl, each a beat behind the last. Every staff goes up together; silence. Then
## ONE MORE STEPS OUT OF THE WALL, AND IT IS THE HERO'S (hero_echo.gd): their own body, weapon and walk, in the echoes' pink; it stops an
## arm's length off and turns to them. "Your echo is mine now." It lifts their own weapon, and the canyon says the line back, twice.
## One stroke: they go to dust, the hero's own the last, and he stands as his fight has him.
## EVERY ECHO DOES HIS OWN MOVES, picture for picture, late. It touches nobody.
## His pictures here are a figure of their own (cantor_entrance), put on him as his floor is laid and taken off as his fight begins.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")

const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const T := preload("res://scripts/cantor_entrance_times.gd")
const DIR := "res://assets/monsters"
const NAME := "cantor_entrance"
## (HIM PAINTED AGAIN, act1/cantor_anew.gd, off till his yes: the same scene and times, his new figure; the bell seen as dust and stones that jump)
const Anew := preload("res://scripts/act1/cantor_anew.gd")
static func figure() -> String:
	return "cantor_entrance_anew" if Anew.CANTOR_ANEW else NAME

## ITS SWITCH, on: `--cantorintro=0` for a run without (main.gd).
static var CANTOR_INTRO: bool = preload("res://scripts/late_flags.gd").of("boss_cines/cantor", "CANTOR_INTRO", true)

## (HIS NEW FIGHT, off: another entrance in the stead of this one, act1/cantor_comes.gd: boss_cine.gd file_of)
static func instead() -> String:
	return "res://scripts/act1/cantor_comes.gd" if CANTOR_INTRO and Anew.fights() else ""

const LINE := "Your echo is mine now."
const VOICE := "res://assets/voices/real/cantor_m1_1.ogg"

## THE SCENE'S TIMES, seconds from when the hero is met. The walk taken up part of the way round (WALK_IN), two strokes in it.
const WALK_IN := 0.35
const STOP := 2.0 * T.ROUND - WALK_IN
const STOOD := STOP + T.STOP
## (half a second of nothing)
const LATE := STOOD + 0.5
const LATE_2 := LATE + 0.25
const STRIKE := LATE + 1.45
## (the choir: the first answers so long after him, each next so long after the last)
const BEAT := 0.5
const NEXT := 0.15
const LIFT := STRIKE + 1.25
## (half a second of nothing under the raised staffs; then the hero's own, heard in the rock, seen, stopped; and he speaks)
const YOURS := LIFT + T.LIFT + 0.45
const COME_IN := 0.7
## AN ECHO DOES WHAT YOU DO, A BEAT LATE, UNTIL IT DOESN'T: the hero draws back a step (STEP tiles, in STEP_FOR seconds) and sets their feet; so long
## after (LATER), it does the same; and on his "mine" (as it is said in his line) it lifts the weapon by itself, and for STILL
## seconds nothing else in the scene moves. Then one slow step toward the hero, and the stroke.
const BACK_AT := YOURS + COME_IN + 0.12
const STEP := 0.5
const STEP_FOR := 0.3
const LATER := 0.35
const SAY := YOURS + COME_IN + 0.24
const RAISE := SAY + 1.3
const STILL := 0.5
const COMES_ON := RAISE + STILL
const COMES_FOR := 0.5
const LAST := COMES_ON + 0.32
const GONE := LAST + T.LAST_AT
const OVER := LAST + T.LAST
const RANKS := 3
## (and the hero's own goes to dust so long after the first of the others)
const YOURS_GONE := GONE + 0.3

const ENTRANCE := {
	"wait": {"at": "work_at", "clip": "idle", "sound": "bell_ring", "db": -11.5, "near": 6.0, "far": 26.0},
	"at_once": true, "walks": true, "no_ring": true, "flips": 3, "walk": {"to": "hero_to", "until": YOURS - 0.05}, "looks": "hero_looks",
	## (the two of them close, him over them: the staff he holds up may go out of the top of the picture)
	"open": [[YOURS - 0.4, OVER]], "switch": "CANTOR_INTRO",
	"long": OVER + 0.08,
	"breath": 1.4,
	"cam": "cam", "zoom": 1.5, "ease": 6.0, "line_beside": 14.0,
	"beats": [
		{"t": T.STROKE - WALK_IN, "do": "own", "fn": "toll", "db": -5.5, "reach": 6.0},
		{"t": T.STROKE - WALK_IN, "do": "kick", "n": 1.0},
		{"t": T.STROKE + T.ROUND - WALK_IN, "do": "own", "fn": "toll", "db": -3.5, "reach": 7.0},
		{"t": T.STROKE + T.ROUND - WALK_IN, "do": "kick", "n": 1.4},
		{"t": STRIKE + T.STRIKE_AT, "do": "own", "fn": "toll", "db": -0.5, "reach": 11.0},
		{"t": STRIKE + T.STRIKE_AT, "do": "kick", "n": 3.0},
		{"t": LIFT - 0.1, "do": "sound", "name": "choir_rise", "db": -6.0},
		{"t": LIFT + 0.28, "do": "own", "fn": "raised"},
		{"t": LIFT + 0.28, "do": "kick", "n": 4.0},
		{"t": SAY, "do": "own", "fn": "his_line", "secs": 2.5, "says": true},
		{"t": SAY + 0.95, "do": "own", "fn": "said_back", "pitch": 0.86, "db": -11.0},
		{"t": SAY + 1.6, "do": "own", "fn": "said_back", "pitch": 0.72, "db": -15.0},
		{"t": GONE, "do": "own", "fn": "toll", "db": 0.0, "reach": 11.0},
		{"t": GONE, "do": "sound", "name": "slam", "db": -11.0},
		{"t": GONE, "do": "kick", "n": 3.0},
		{"t": GONE + 0.1, "do": "sound", "name": "choir_silent", "db": -2.5},
		{"t": OVER - 0.7, "do": "name", "secs": 3.4},
	],
}

## (how far past the last of the floor he can walk on the rock's drawn face is, tiles)
const FACE := 0.45
## (how far out of the wall the first two walk, tiles from its face)
const OUT := T.LATE_FROM + T.PACE * T.ROUND + T.STOP_ON
## (how far he comes, tiles, straight down the screen)
const COMES := T.PACE * STOP + T.STOP_ON
const DOWN := Vector2(0.70710678, 0.70710678)


static func choir(c):
	return c.m.get_meta("choir_scene") if is_instance_valid(c.m) and c.m.has_meta("choir_scene") else null

## His bell struck: heard, and a ring of its sound run out over the ground to the walls.
static func toll(c, b) -> void:
	var K = choir(c)
	if Anew.CANTOR_ANEW and Anew.CANTOR_FIGHT:
		# (the great bell is heard as it is in his fight)
		c.m.mgr.sfx.play("cantor_bell", float(b["db"]) - 1.0)
		if K != null:
			K.ring(c.m.world, float(b["reach"]), 1.0)
		return
	# (kept under the game's own limiter, sfx.gd ensure_limiter, which a stroke at full would only be pressed flat against)
	c.m.mgr.sfx.play("bell_ring", float(b["db"]) - 4.0)
	if K != null:
		K.ring(c.m.world, float(b["reach"]), 1.0)

static func his_line(c, b) -> void:
	c.m.call_line(LINE, float(b["secs"]))

## The canyon says it back: the same recording, lower and fainter, from the one wall and from the other.
static func said_back(c, b) -> void:
	var K = choir(c)
	if K != null and ResourceLoader.exists(VOICE):
		K.say_back(load(VOICE), float(b["pitch"]), float(b["db"]))

## Where the hero walks to while the first of it goes on: the place its echo will come to it at; where the hero is, if there is none.
static func hero_to(c) -> Vector2:
	var K = choir(c)
	if K == null or K.spot.is_empty():
		return c.hero.world
	# (no sooner than must be: as the echo runs, not across the close picture of the three)
	var way: float = c.hero.world.distance_to(K.spot["H"])
	return K.spot["H"] if c.t > minf(YOURS - 0.45 - way / maxf(1.0, c.hero.walk_pace()), STRIKE + 0.9) else c.hero.world

## Their own echo, once it is there to be looked at.
static func hero_looks(c) -> Vector2:
	var K = choir(c)
	return K.spot["E"] if K != null and not K.spot.is_empty() and c.t > YOURS + 0.1 and c.t < OVER - 0.25 else c.m.world

static func raised(c, _b) -> void:
	var K = choir(c)
	if K != null:
		K.shaken()


## THE CAMERA: small in his haze, then in to him as he comes, close on the three; back and back as the echo runs, till all of them are in it.
static func cam(c, V: Vector2) -> Dictionary:
	var K = choir(c)
	var him: Vector2 = c.m.position
	if K == null:
		return {"at": him + Vector2(0, -90), "zoom": 1.5}
	var hb: float = roundf(V.y * c.BARS)
	var high: float = V.y - 2.0 * hb
	# (his feet a little over the lower bar, all the room over his head)
	var on := func(z: float, x: float) -> Dictionary:
		return {"at": Vector2(x, him.y + 22.0 - high / 2.0 / z), "zoom": z}
	var b: Dictionary = on.call(1.8, him.x)
	# (first of all small, the whole of his haze round him)
	var a: Dictionary = on.call(1.0, him.x)
	a["at"].y = him.y - 60.0
	var H: Rect2 = c._hero_box().grow(10.0) if is_instance_valid(c.hero) else Rect2(him, Vector2.ZERO)
	var his := Rect2(him + Vector2(-80, -190), Vector2(160, 206))
	var room := Vector2(V.x, high)
	a = _whole(a, his, H, room)
	# (THE MAGE AND THE RANGER turn to look at him at 1.57 s, and in that one frame her staff comes 16 dots nearer the edge, the Ranger's bow 12: more
	# than the 10 kept clear. The camera hopped after it a frame late, a corner of them in the picture. So the shots without the hero keep clear of
	# the widest they are, 50 to a side, from the first; the other four turn by 6 at the most)
	var Hw := H
	if is_instance_valid(c.hero) and str(c.hero.cls) in ["mage", "ranger"]:
		Hw = H.merge(Rect2(c.hero.position.x - 60.0, H.position.y, 120.0, H.size.y))
	b = _whole(b, his, Hw, room, true)
	# (the three as close as holds them, their bells at the top of their swing)
	var U3: Rect2 = K.box3
	if Anew.CANTOR_ANEW:
		# (painted again, his train lies out before him: in the shot with the rest of him)
		U3 = U3.merge(Rect2(him + Vector2(-50, -180), Vector2(100, 206)))
	var z3: float = clampf(minf((V.x - 24.0) / U3.size.x, (high - 12.0) / U3.size.y), 1.25 if Anew.CANTOR_ANEW else 1.5, 2.25)
	var three := {"at": U3.get_center(), "zoom": z3}
	three = _whole(three, U3, Hw, room, true)
	# (the choir, and the hero with it where that costs it nothing of its size; else the hero left out whole)
	var U: Rect2 = K.box.merge(H)
	var z: float = clampf(minf((V.x - 24.0) / U.size.x, (high - 16.0) / U.size.y), 0.8, 1.35)
	if z < 1.15:
		U = K.box
		z = clampf(minf((V.x - 24.0) / U.size.x, (high - 16.0) / U.size.y), 0.8, 1.35)
	var all := {"at": U.get_center(), "zoom": z}
	all = _whole(all, U, H, room)
	var end: Dictionary = on.call(1.45, him.x)
	var out: Dictionary = _mix(a, b, (c.t - 0.45) / 1.0)
	out = _mix(out, three, (c.t - STOP) / 1.0)
	out = _mix(out, all, (c.t - STRIKE - 0.05) / 1.7)
	end = _whole(end, his, H, room)
	# (face to face, the hero and its own; he over them, behind: as close as holds the two and him to the top of his pipes)
	if K.yours != null and not K.spot.is_empty():
		var E0: Vector2 = K.at_px(K.spot["E"])
		# (painted again, his pipes stand 40 dots higher: the camera so much further off, never his crown cut)
		var up := 182.0 if Anew.CANTOR_ANEW else 142.0
		var U2: Rect2 = c._hero_box().merge(Rect2(E0 + Vector2(-36, -104), Vector2(72, 110))).merge(Rect2(him + Vector2(-46, -up), Vector2(92, up + 4.0))).grow(4.0)
		# (his new fight, off: the great bell over him and beside him, whole)
		if Anew.CANTOR_ANEW and Anew.CANTOR_FIGHT:
			U2 = U2.merge(Rect2(him + Vector2(-84, -212), Vector2(150, 216)))
		var z2: float = clampf(minf(V.x / U2.size.x, high / U2.size.y), 1.1 if Anew.CANTOR_ANEW else 1.3, 2.0)
		out = _mix(out, {"at": U2.get_center(), "zoom": z2}, (c.t - YOURS + 0.2) / 0.7)
	return _mix(out, end, (c.t - GONE - 0.35) / 0.5)

## The hero whole in a shot, or whole out of it: moved the least it can be, `hold` kept in it.
static func _whole(d: Dictionary, hold: Rect2, H: Rect2, room: Vector2, out_only := false) -> Dictionary:
	var half: Vector2 = room / 2.0 / float(d["zoom"])
	var aim: Vector2 = d["at"]
	var view := Rect2(aim - half, half * 2.0)
	if (view.encloses(H) and not out_only) or not view.intersects(H):
		return d
	var best := aim
	var least := INF
	for s in [Vector2(H.position.x - view.end.x, 0), Vector2(H.end.x - view.position.x, 0), Vector2(0, H.position.y - view.end.y), Vector2(0, H.end.y - view.position.y),
			Vector2(maxf(0.0, H.end.x - view.end.x) + minf(0.0, H.position.x - view.position.x), maxf(0.0, H.end.y - view.end.y) + minf(0.0, H.position.y - view.position.y))]:
		var v2 := Rect2(view.position + s, view.size)
		if out_only and v2.grow(-0.5).intersects(H):
			continue
		if v2.encloses(hold) and s.length() < least:
			least = s.length()
			best = aim + s
	return {"at": best, "zoom": d["zoom"]}

static func _mix(a: Dictionary, b: Dictionary, k: float) -> Dictionary:
	var e := clampf(k, 0.0, 1.0)
	e = e * e * (3.0 - 2.0 * e)
	return {"at": (a["at"] as Vector2).lerp(b["at"], e), "zoom": lerpf(a["zoom"], b["zoom"], e)}


## HIS GROUND READ: where he stops, the two places his first echoes come to, the walls' faces down either side. {} where it has not the room.
static func _run(map, p: Vector2, way: Vector2) -> float:
	# (from a place on the floor to the last of it that way, tiles; -1 where the place is no floor)
	var k := 0.0
	while k < 14.0 and map.walkable(floori(p.x + way.x * k), floori(p.y + way.y * k)):
		k += 0.1
	return k if k > 0.0 else -1.0

static func _face(map, y: float, from: float, left: bool) -> float:
	# (the rock's face down the wall along -x (`left`) at y, or along -y at x: its x, or its y; INF for none)
	var p := Vector2(from, y) if left else Vector2(y, from)
	var k := _run(map, p, Vector2(-1, 0) if left else Vector2(0, -1))
	if k < 0.0 or k >= 14.0:
		return INF
	return float(floori(from - k + 0.1)) - FACE

static func ground(m) -> Dictionary:
	var map = m.mgr.map
	var best := {}
	var least := INF
	for i in range(-14, 15):
		for j in range(-14, 15):
			var M: Vector2 = m.world + Vector2(i, j) * 0.5
			var far: Vector2 = M - DOWN * COMES
			if not map.walkable(floori(M.x), floori(M.y)) or not map.walkable(floori(far.x), floori(far.y)):
				continue
			var ok := true
			for q in 8:
				var p: Vector2 = far.lerp(M, q / 7.0)
				ok = ok and m.mgr.clear(p.x, p.y, 0.3)
			if not ok or _run(map, M, DOWN) < 3.0:
				continue
			var pair := []
			var cost := 0.0
			for left in [true, false]:
				var one := INF
				var at := Vector2.ZERO
				for q in 14:
					var along := (M.y if left else M.x) - 0.6 + q * 0.2
					var f := _face(map, along, M.x if left else M.y, left)
					if f == INF:
						continue
					var P := Vector2(f + OUT, along) if left else Vector2(along, f + OUT)
					var o := P - M
					# (at his shoulder, a little behind him, and so far to his side)
					var w := absf(o.x + o.y + 0.4) * 0.8 + absf(absf(o.x - o.y) - 4.0)
					if w < one and m.mgr.clear(P.x, P.y, 0.3):
						one = w
						at = P
				cost += one
				pair.append(at)
			if cost < least:
				least = cost
				best = {"stop": M, "far": far, "L": pair[0], "R": pair[1]}
	return best if least < 5.0 else {}


## (NO WAITING, portal_ahead.gd: that search done as the floor is laid, on another thread)
static func reckon_ahead(m) -> void:
	preload("res://scripts/portal_ahead.gd")._put("choir ground", ground(m))


static func work_at(m) -> Dictionary:
	if m.mgr == null or m.mgr.map == null or m.mgr.main == null or m.has_meta("choir_scene"):
		return {}
	var look = m.mgr.main.look
	if look == null or look.stands == null or look.flat_layer == null or not preload("res://scripts/ink.gd").words_here("%s/%s.json" % [DIR, figure()]):
		return {}
	var G: Dictionary = preload("res://scripts/portal_ahead.gd").have("choir ground", ground.bind(m))
	if G.is_empty():
		return {}
	var data: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [DIR, figure()]))
	var K := Choir.new()
	K.m = m
	K.look = look
	K.G = G
	K.pics = data["pics"]
	K.art = BakedFigure.new(DIR, figure(), data["info"])
	K.own_art = m.art
	m.art = K.art
	m.set_meta("choir_scene", K)
	K.lay()
	m.mgr.add_child(K)
	return {"at": G["far"], "face": DOWN}


## THE CHOIR: the echoes, the haze, the stone on the floor, the rings and the day sunk behind them, all by the scene's one clock; and his own
## moves and his walk by it too. It puts his fight's pictures back on him, at the scene's end or cut short.
class Choir extends Node:
	var m
	var look
	var art
	var own_art
	## (the hero's own echo, and where: {E: its place, H: the hero's, W: where in the wall, side}; the ruins, on the screen)
	var yours = null
	var spot := {}
	var blocked: Array = []
	## (and every lesser thing that stands there: a dead tree, a bush: none behind or before the hero or its own, if there is such a
	## place; else it is faded out while they stand there, [the thing, its own strength], and is back as the fight begins)
	var things: Array = []
	var faded: Array = []
	var shades: Array = []
	var _faded_k := 0.0
	var laid := false
	## (where the hero stood before the step back; whether it is done)
	var from := Vector2.INF
	var stepped := false
	var G: Dictionary
	var pics: Dictionary
	var got := {}
	## (each: {at: its last place, from: where the wall's face is, way, side "L"/"R", rank, late: when it begins, a, s: its picture, glow, pool})
	var echoes: Array = []
	var haze: Array = []
	var dim: Polygon2D
	var rings: Rings
	var box := Rect2()
	var box3 := Rect2()
	var done := false
	var t := 0.0
	var tolled := {}
	var z_was := 0

	func pic(name: String, i: int) -> Dictionary:
		var idx := int(pics[name]["frames"][clampi(i, 0, (pics[name]["frames"] as Array).size() - 1)])
		if not got.has(idx):
			var f: Array = art._frames[idx]
			var p: Dictionary = art._parts[int(f[5])]
			var d := float(p.get("density", 1))
			var tex := AtlasTexture.new()
			tex.atlas = art.sheets[int(f[0])]
			tex.region = Rect2(f[1], f[2], f[3], f[4])
			got[idx] = {"tex": tex, "offset": -Vector2(p["ax"], p["ay"]) * d, "scale": 2.0 / d}
		return got[idx]

	func put(s: Sprite2D, name: String, i: int) -> void:
		var f := pic(name, i)
		Ink.wear(s, f["tex"])
		s.offset = f["offset"]
		s.scale = Vector2.ONE * float(f["scale"])

	func at_px(p: Vector2) -> Vector2:
		return Iso.to_screen(p.x, p.y) - Vector2(0, float(m.mgr.map.lift_at(p.x, p.y)))

	func _echo(side: String, at: Vector2, face: float, rank: int, late: float) -> void:
		var e := {"side": side, "at": at, "face": face, "rank": rank, "late": late, "a": 1.0 - 0.055 * (rank - 1), "seed": echoes.size()}
		var s := Sprite2D.new()
		s.centered = false
		s.visible = false
		s.z_index = 2
		look.stands.add_child(s)
		e["s"] = s
		var g := Sprite2D.new()
		g.texture = Glow.tex()
		g.material = Glow.added()
		g.scale = Vector2(150, 190) / 64.0
		g.visible = false
		g.z_index = 1
		look.stands.add_child(g)
		e["glow"] = g
		var p := Sprite2D.new()
		p.centered = false
		p.visible = false
		look.flat_layer.add_child(p)
		e["pool"] = p
		echoes.append(e)

	## Everything of it laid out as his floor is: the first two, then the choir down either wall, every place read off the wall itself.
	func lay() -> void:
		_echo("L", G["L"], G["L"].x - OUT, 1, LATE)
		_echo("R", G["R"], G["R"].y - OUT, 1, LATE_2)
		var stop: Vector2 = G["stop"]
		box3 = Rect2(at_px(stop) + Vector2(-60, -190), Vector2(120, 206))
		for e in echoes:
			box3 = box3.merge(Rect2(at_px(e["at"]) + Vector2(-56, -188), Vector2(112, 200)))
		var c0 := at_px(stop)
		var far: Vector2 = G["far"]
		for q in [["haze", far - Vector2(0.5, 0.5), 0], ["haze", far + Vector2(0.9, -1.9), 0], ["wisp", far + Vector2(0.25, 0.25), 0]]:
			var s := Sprite2D.new()
			s.centered = false
			s.position = at_px(q[1])
			put(s, q[0], 0)
			look.stands.add_child(s)
			haze.append(s)
		dim = Polygon2D.new()
		dim.polygon = PackedVector2Array([Vector2(-1400, -1100), Vector2(1400, -1100), Vector2(1400, 1100), Vector2(-1400, 1100)])
		dim.position = c0
		dim.color = Color(0.09, 0.03, 0.12, 0.0)
		dim.z_index = 1
		dim.visible = false
		look.stands.add_child(dim)
		rings = Rings.new()
		look.flat_layer.add_child(rings)
		z_was = m.z_index

	## (as the hero is met) THE REST OF THE CHOIR AND THE HERO'S PLACE, by where the hero comes from: first the hero's, by a wall with nothing before
	## it; then two more down either wall, each with a body's width of free wall between it and the next, none at a ruin; where a wall is
	## seen along its length and has no room, the other wall has more.
	func lay_rest() -> void:
		laid = true
		var stop: Vector2 = G["stop"]
		for n in look.stands.get_children():
			if n is Sprite2D and n.has_meta("look") and n.region_enabled and n.region_rect.size.x * n.scale.x >= 90.0 and n.region_rect.size.x * n.scale.x <= 320.0:
				blocked.append(Rect2(n.position + n.offset * n.scale, n.region_rect.size * n.scale))
		for n in look.stands.get_children():
			if n is Sprite2D and n.has_meta("look") and n.region_enabled and n.region_rect.size.x * n.scale.x >= 36.0:
				things.append(Rect2(n.position + n.offset * n.scale, n.region_rect.size * n.scale).grow(-6.0))
		_find_spot(stop)
		var taken: Array = echoes.map(func(e): return at_px(e["at"]))
		var many := {"L": 1, "R": 1}
		# (a side's next two; then, a side short, the other's)
		for q in ["L", "R", "L", "R", "L", "R"]:
			if echoes.size() >= 6:
				break
			var left: bool = q == "L"
			var first: Dictionary = echoes[0 if left else 1]
			var got_one := false
			for k in range(1, 44):
				var along: float = (first["at"].y if left else first["at"].x) + k * 0.25
				var f: float = own()._face(m.mgr.map, along, stop.x if left else stop.y, left)
				if f == INF or absf(f - float(first["face"])) > 7.0:
					continue
				var at := Vector2(f + T.RISE_TO, along) if left else Vector2(along, f + T.RISE_TO)
				var p := at_px(at)
				var off := p - at_px(stop)
				if absf(off.x) > 420.0 or off.y > 118.0:
					continue
				var body := Rect2(p + Vector2(-30, -140), Vector2(60, 142))
				if taken.any(func(o): return absf(o.x - p.x) < 76.0) or blocked.any(func(r): return r.intersects(body)):
					continue
				if not spot.is_empty() and (at_px(spot["W"]).x - p.x) ** 2 < 66.0 ** 2 and at_px(spot["W"]).y > p.y - 40.0:
					continue
				taken.append(p)
				many[q] += 1
				_echo(q, at, f, int(many[q]), STRIKE + BEAT + NEXT * (int(many[q]) - 1))
				got_one = true
				break
			if not got_one:
				many[q] = 9
		for e in echoes:
			var p2 := at_px(e["at"])
			var r2 := Rect2(p2 + Vector2(-58, -232), Vector2(116, 250))
			box = r2 if box.size == Vector2.ZERO else box.merge(r2)
		box = box.merge(Rect2(at_px(stop) + Vector2(-70, -236), Vector2(140, 262)))
		if not spot.is_empty():
			var both := [Rect2(at_px(spot["E"]) + Vector2(-34, -112), Vector2(68, 116)), Rect2(at_px(spot["H"]) + Vector2(-38, -108), Vector2(76, 112))]
			for n in look.stands.get_children():
				if n is Sprite2D and n.has_meta("look") and n.region_enabled and n.region_rect.size.x * n.scale.x >= 36.0 and n.region_rect.size.x * n.scale.x < 150.0:
					var nr := Rect2(n.position + n.offset * n.scale, n.region_rect.size * n.scale).grow(-6.0)
					if both.any(func(b): return b.intersects(nr)):
						faded.append([n, n.self_modulate.a])
						# (and its shadow, which the floor's own drawing lays under it)
						for dr in look.floor_layer.get_children():
							if not ("items" in dr):
								continue
							for it in dr.items:
								if it is Array and it.size() == 4 and it[3] is Vector2 and it[3] != Vector2.ZERO and nr.grow(16.0).has_point(it[1]):
									shades.append([dr, it, it[2]])
			yours = load("res://scripts/hero_echo.gd").new(m.mgr.hero)
			look.stands.add_child(yours)
		print("CANTOR CHOIR: he comes from %s to %s; %d echoes (%s); the hero to %s, its own echo out of the wall at %s to %s" % [G["far"], stop, echoes.size(), echoes.map(func(e): return e["side"]), spot.get("H"), spot.get("W"), spot.get("E")])

	## THE HERO'S PLACE: below him on the screen, near enough that the three are in one close picture; its own echo's place an arm's length off,
	## level with it on the screen; and behind that a wall with nothing before it, two or three strides off. The nearest such to where the
	## hero comes in, with a clear way to it.
	func _find_spot(stop: Vector2, wide := false) -> void:
		var map = m.mgr.map
		var h: Vector2 = m.mgr.hero.world
		var least := INF
		for i in range(-16, 17):
			for j in range(-16, 17):
				var H := stop + Vector2(i, j) * 0.5
				var o := H - stop
				if o.x + o.y < (1.6 if wide else 2.4) or o.x + o.y > (9.0 if wide else 6.0) or absf(o.x - o.y) > 9.0 or not m.mgr.clear(H.x, H.y, 0.42):
					continue
				for left in [true, false]:
					var E := H + (Vector2(-1.25, 1.25) if left else Vector2(1.25, -1.25))
					if not m.mgr.clear(E.x, E.y, 0.35):
						continue
					# (and a step back for each of them)
					var back := (H - E).normalized() * (STEP + 0.1)
					if not m.mgr.clear(H.x + back.x, H.y + back.y, 0.42) or not m.mgr.clear(E.x - back.x, E.y - back.y, 0.3):
						continue
					var k: float = own()._run(map, E, Vector2(-1, 0) if left else Vector2(0, -1))
					if k < (0.4 if wide else 0.7) or k > (7.0 if wide else 4.6):
						continue
					var f: float = own()._face(map, E.y if left else E.x, E.x if left else E.y, left)
					var W := Vector2(f, E.y) if left else Vector2(E.x, f)
					var body := Rect2(at_px(W) + Vector2(-24, -104), Vector2(48, 108))
					if blocked.any(func(r): return r.intersects(body) or r.has_point(at_px(H)) or r.has_point(at_px(E))):
						continue
					var stood := Rect2(at_px(E) + Vector2(-30, -100), Vector2(60, 104))
					var you := Rect2(at_px(H) + Vector2(-34, -104), Vector2(68, 108))
					var cluttered: int = things.filter(func(r): return r.intersects(stood)).size() + things.filter(func(r): return r.intersects(you)).size()
					var way := h.distance_to(H)
					var ok := way < (18.0 if wide else 13.0)
					for q in int(way * 3.0):
						var p := h.lerp(H, q / (way * 3.0))
						ok = ok and m.mgr.clear(p.x, p.y, 0.3)
					if not ok:
						continue
					# (the two of them to one side of him, not before him)
					var mid := (H + E) / 2.0 - stop
					# (a tree behind a head is antlers on it: a place with nothing there if there is one)
					var cost := cluttered * 1.0 + way * 0.2 + maxf(0.0, k - 2.0) * 1.0 + absf(o.x + o.y - 3.2) * 0.9 + absf(absf(mid.x - mid.y) - 3.6) * 0.9
					if cost < least:
						least = cost
						spot = {"H": H, "E": E, "W": W, "side": "L" if left else "R"}
		# (it is never to be left out for want of a perfect place: once more, less nice about it)
		if spot.is_empty() and not wide:
			_find_spot(stop, true)

	## (the scene's clock for all that goes round: stopped while the hero's own echo lifts the weapon by itself)
	static func still(at: float) -> float:
		return at if at < RAISE else maxf(RAISE, at - STILL)

	## The hero's one step back, the hero's own walk run backward, facing its echo; and the feet set again.
	func _step_back() -> void:
		var h = m.mgr.hero
		if spot.is_empty() or t < BACK_AT or stepped:
			return
		if not from.is_finite():
			from = h.world
		var u := clampf((t - BACK_AT) / STEP_FOR, 0.0, 1.0)
		h.world = from + (from - Vector2(spot["E"])).normalized() * STEP * u
		h._place()
		h.fling_pic = [2, 0.5 * (1.0 - u)]
		if u >= 1.0:
			stepped = true
			h.fling_pic = []
			m.mgr.sfx.play("step_stone", -9.0)

	## THE HERO'S OWN, by the scene's clock: out of the rock at the hero's walk, stopped, turned; the weapon up; to dust, the last of them.
	func _yours() -> void:
		var q: float = t - YOURS
		if yours == null or q < 0.0:
			return
		var left: bool = spot["side"] == "L"
		var h: Vector2 = m.mgr.hero.world
		var E: Vector2 = spot["E"]
		var W: Vector2 = spot["W"] + (Vector2(0.2, 0) if left else Vector2(0, 0.2))
		var lift := float(m.mgr.map.lift_at(E.x, E.y))
		var gone := clampf((t - YOURS_GONE) / T.DUST, 0.0, 1.0)
		if once("yours"):
			m.mgr.sfx.play("ledge_crumble", -3.0)
			ring(W, 2.5, 0.8)
		if gone >= 1.0:
			yours.visible = false
			return
		var stone := 1.2 * (1.0 - clampf((q - 0.12) / 0.75, 0.0, 1.0))
		var on := "front" if left else "frontL"
		var at_him := "side" if left else "sideL"
		if q < COME_IN:
			# (its feet by the way it goes: the hero's own walk, as many of its pictures as the hero shows over the same ground)
			var gone_on: float = W.distance_to(E) * q / COME_IN
			yours.pose(W.lerp(E, q / COME_IN), lift, on, 2, int(gone_on / maxf(1.0, m.mgr.hero.SPEED) * 30.0), stone, 0.0)
			return
		if once("yours_there"):
			m.mgr.sfx.play("step_stone", -6.0)
		# (turned: its face to yours, a moment after its feet)
		var side := on if q < COME_IN + 0.1 else at_him
		var away: Vector2 = (E - Vector2(spot["H"])).normalized()
		var late: float = t - BACK_AT - LATER
		if late < STEP_FOR:
			# (the hero's step, picture for picture, so long after, the other way about)
			if late >= 0.0:
				yours.pose(E + away * STEP * (late / STEP_FOR), lift, at_him, 2, int(0.5 * (1.0 - late / STEP_FOR) * yours.hero.art.count(yours.BakedHero.SIDES.find(at_him), 2)), stone, 0.0)
			else:
				yours.pose(E, lift, side, 0, int((q - COME_IN) * 12.0), stone, 0.0)
			return
		if once("yours_back"):
			m.mgr.sfx.play("step_stone", -7.0)
		E += away * STEP
		if t < RAISE:
			yours.pose(E, lift, at_him, 0, int((q - COME_IN) * 12.0), 0.0, 0.0)
			return
		if once("yours_up"):
			m.mgr.sfx.play("echo", -5.0)
		var up: Array = yours.raised(yours.BakedHero.SIDES.find(at_him))
		var u := clampf((t - COMES_ON) / COMES_FOR, 0.0, 1.0)
		var to: Vector2 = E - away * STEP * (u * u * (3.0 - 2.0 * u))
		yours.pose(to, lift, at_him, int(up[0]), int(lerpf(float(up[1]) * 0.7, float(up[1]), clampf((t - RAISE) / 0.2, 0.0, 1.0))), 0.0, gone, u, Iso.to_screen(-away.x, -away.y) * STEP)

	func own():
		return load("res://scripts/boss_cines/cantor.gd")

	func ring(at: Vector2, reach: float, a: float) -> void:
		rings.list.append({"at": at_px(at), "t": 0.0, "reach": reach * 45.0, "a": a, "w": at})

	## Once for each echo (`key`): its own bell, its own steps.
	func once(key: String) -> bool:
		if tolled.has(key):
			return false
		tolled[key] = true
		return true

	func _echo_step(e: Dictionary) -> void:
		var q: float = t - float(e["late"])
		var s: Sprite2D = e["s"]
		var g: Sprite2D = e["glow"]
		var pool: Sprite2D = e["pool"]
		if q < 0.0:
			return
		var side: String = e["side"]
		var first: bool = int(e["rank"]) == 1
		var way := Vector2(1, 0) if side == "L" else Vector2(0, 1)
		var name := ""
		var i := 0
		# (its place by the picture it is in, not by the clock between two: its feet do not slide)
		var on := OUT if first else T.RISE_TO
		var gone_at: float = GONE + 0.07 * maxi(0, RANKS - int(e["rank"]))
		if t >= gone_at:
			name = "dust"
			i = int((t - gone_at) * 20.0)
			if i >= (pics["dust" + side]["frames"] as Array).size():
				s.visible = false
				g.visible = false
				return
		elif t >= LIFT + T.LIFT:
			name = "hold"
			i = int((still(t) - LIFT - T.LIFT) * 15.0) % (pics["hold" + side]["frames"] as Array).size()
		elif t >= LIFT:
			name = "lift"
			i = int((t - LIFT) * 15.0)
		elif first and t >= STRIKE + BEAT:
			name = "strike"
			i = int((t - STRIKE - BEAT) * 15.0)
		elif first:
			name = "late"
			i = mini(int(q * 15.0), (pics["late" + side]["frames"] as Array).size() - 1)
			var u := i / 15.0
			on = T.LATE_FROM + T.PACE * minf(u, T.ROUND)
			if u > T.ROUND:
				on += T.STOP_ON * (1.0 - pow(1.0 - clampf((u - T.ROUND) / T.STOP, 0.0, 1.0), T.STOP_POW))
		else:
			name = "rise"
			i = mini(int(q * 15.0), (pics["rise" + side]["frames"] as Array).size() - 1)
			var k := clampf(i / 15.0 / T.RISE_IN, 0.0, 1.0)
			on = lerpf(T.RISE_FROM, T.RISE_TO, k * k * (3.0 - 2.0 * k))
		var at: Vector2 = Vector2(float(e["face"]) + on, e["at"].y) if side == "L" else Vector2(e["at"].x, float(e["face"]) + on)
		put(s, name + side, i)
		s.position = at_px(at)
		s.modulate.a = float(e["a"])
		s.visible = true
		# (its pipes alight, a breath in it)
		var lit := clampf(q / 0.6, 0.0, 1.0) * (1.0 + 0.25 * sin(still(t) * 9.0 + float(e["seed"])))
		if t >= LIFT:
			lit *= 1.35
		# (as he speaks, and each time the canyon says it back, their light goes out along the walls from him, one after another)
		for w in [LIFT + 0.28, SAY + 0.1, SAY + 0.95]:
			var on_t: float = still(t) - float(w) - 0.09 * (int(e["rank"]) - 1)
			if on_t > 0.0:
				lit += 1.5 * exp(-on_t * 5.0)
		if name == "dust":
			lit *= maxf(0.0, 1.0 - (t - gone_at) / T.DUST)
		g.position = s.position + Vector2(0, -92)
		g.modulate = Color(1.0, 0.16, 0.36, minf(0.6, 0.34 * lit * float(e["a"])))
		g.visible = true
		# (the stone run off it, on the floor at the wall's foot)
		var f0: Vector2 = Vector2(float(e["face"]) + 0.35, e["at"].y) if side == "L" else Vector2(e["at"].x, float(e["face"]) + 0.35)
		put(pool, "pool", int(maxf(0.0, q - 0.15) * 10.0))
		pool.position = at_px(f0)
		pool.modulate.a = clampf(q / 0.3, 0.0, 1.0) * clampf(1.0 - (q - 0.9) / 0.9, 0.0, 1.0)
		pool.visible = pool.modulate.a > 0.0
		# --- what is heard and seen of it: the rock giving, its steps, its bell ---
		var sfx = m.mgr.sfx
		var n: int = echoes.find(e)
		var soft := -3.5 * (int(e["rank"]) - 1)
		if once("rock%d" % n):
			sfx.play("ledge_crumble", (-5.5 if first else -9.0) + soft * 0.5)
		if first and q > 0.55 and once("step%d" % n):
			sfx.play("step_stone", -6.0)
		var struck: float = float(e["late"]) + (T.STROKE if first else T.STRIKE_AT)
		if t >= struck and once("bell%d" % n):
			_bell(at, (-9.5 if first else -10.0) + soft * 0.6, 0.94 if first else 0.94 - 0.03 * int(e["rank"]), float(e["a"]) * 0.8, 5.0 if first else 3.5)
		if first and t >= STRIKE + BEAT + T.STRIKE_AT and once("again%d" % n):
			_bell(at, -9.5, 0.92, 0.8, 4.0)

	func _bell(at: Vector2, db: float, pitch: float, a: float, reach: float) -> void:
		var sfx = m.mgr.sfx
		sfx.last_player = null
		sfx.play("bell_ring", db - 3.5)
		if sfx.last_player != null:
			sfx.last_player.pitch_scale = pitch
		ring(at, reach, a)

	## The staffs up together: the bells' rings run in over the hero's head, and dust is shaken off every wall.
	func shaken() -> void:
		var FL = load("res://scripts/fx_looks.gd")
		var fx = m.mgr.fx
		m.mgr.sfx.play("ledge_crumble", -6.0)
		m.mgr.sfx.play("bell_ring", -7.0)
		ring(m.world, 11.0, 1.0)
		for e in echoes:
			if int(e["rank"]) in [1, 3]:
				ring(e["at"], 7.0, 0.8)
			if fx != null:
				var f0: Vector2 = Vector2(float(e["face"]) + 0.2, e["at"].y + 0.7) if e["side"] == "L" else Vector2(e["at"].x + 0.7, float(e["face"]) + 0.2)
				fx.spray(f0.x, f0.y, 7, PackedColorArray([Color("#dcb08a"), Color("#c48a66"), Color("#a46c54")]), 0.7, 14.0, 130.0)

	func say_back(voice: AudioStream, pitch: float, db: float) -> void:
		# (from the farthest down the one wall and the farthest down the other)
		for side in ["L", "R"]:
			var p := AudioStreamPlayer2D.new()
			p.stream = voice
			p.pitch_scale = pitch * (1.0 if side == "L" else 0.985)
			p.volume_db = db
			p.bus = &"Voices"
			p.attenuation = 0.0001
			p.max_distance = 6000.0
			p.panning_strength = 1.6
			for e in echoes:
				if e["side"] == side:
					p.position = at_px(e["at"])
			look.stands.add_child(p)
			p.finished.connect(p.queue_free)
			p.play()

	func _him(c) -> void:
		# HIS OWN MOVES AND HIS WAY DOWN, by the scene's clock: each list at its own time, his place by the picture he is in
		var list := "walk"
		var lt := t + WALK_IN
		var on := T.PACE * (floorf((t + 1e-4) * 30.0) / 30.0)
		var last := "last_toward"
		if t >= LAST:
			var d: Vector2 = c.hero.world - m.world if is_instance_valid(c.hero) else DOWN
			var deg := rad_to_deg(atan2(d.y, d.x))
			last = "last_front" if deg < 22.5 and deg > -112.5 else ("last_frontL" if deg > 67.5 or deg <= -112.5 else "last_toward")
		if t >= STOP:
			on = T.PACE * STOP + T.STOP_ON * (1.0 - pow(1.0 - clampf(floorf((t - STOP + 1e-4) * 30.0) / 30.0 / T.STOP, 0.0, 1.0), T.STOP_POW))
		for q in [["stop", STOP], ["strike", STRIKE], ["lift", LIFT], ["hold", LIFT + T.LIFT], [last, LAST]]:
			if t >= float(q[1]):
				list = q[0]
				lt = (still(t) if list == "hold" else t) - float(q[1])
		if str(m._list) != list and not (str(m._list).begins_with("last") and list.begins_with("last")):
			m.loop_list = "hold" if list == "hold" else ""
			m._set_list(list, true)
		m._anim_t = lt
		m.world = G["far"] + DOWN * minf(on, COMES)
		m.face = DOWN
		m._place()
		m._show()

	func _process(dt: float) -> void:
		if not is_instance_valid(m) or m.dead:
			_clear()
			return
		var c = m.cine
		if c != null and is_instance_valid(c) and c.waiting:
			_near()
			return
		if done:
			t += dt
		elif c == null or not is_instance_valid(c) or c._out:
			# (his fight begun; or cut short: then nothing of it stays)
			var cut := t < OVER
			give_back()
			if cut:
				_clear()
				return
		else:
			# (the stage's own clock, whether it has gone on yet this frame or not)
			t = maxf(0.0, float(c.t))
			m.z_index = 2
			_near()
			if not laid and is_instance_valid(c.hero):
				lay_rest()
			_him(c)
		for e in echoes:
			_echo_step(e)
		_step_back()
		_yours()
		var sunk := clampf((t - LATE - 0.2) / 1.2, 0.0, 1.0) * 0.22 + clampf((t - STRIKE - T.STRIKE_AT) / 0.9, 0.0, 1.0) * 0.24
		sunk *= clampf(1.0 - (t - GONE) / 0.6, 0.0, 1.0)
		dim.color.a = sunk
		dim.visible = sunk > 0.004
		_fade(clampf((t - YOURS + 0.35) / 0.3, 0.0, 1.0) * clampf(1.0 - (t - OVER) / 0.4, 0.0, 1.0))
		for s in haze:
			s.modulate.a = clampf(1.0 - (t - 1.2) / 2.0, 0.0, 1.0)
			s.visible = s.modulate.a > 0.0
		if done and t > GONE + 1.6:
			_clear()

	## (his fight's own pictures, let go of while he is far off, read in ahead of it: monsters.gd _hold_near)
	func _near() -> void:
		if own_art != null and own_art.near and m.mgr.hero != null and m.world.distance_to(m.mgr.hero.world) < 22.0:
			m.mgr._far_for[own_art.name] = 0.0
			own_art.fetch()
			own_art.collect()

	func give_back() -> void:
		if done:
			return
		done = true
		m.z_index = z_was
		m.loop_list = ""
		var d: Vector2 = m.mgr.hero.world - m.world if m.mgr.hero != null else DOWN
		if d.length() > 0.01:
			m.face = d.normalized()
		m.art = own_art
		m._list = ""
		m._set_list("idle", true)
		m._show()

	func _fade(k: float) -> void:
		for q in faded:
			if is_instance_valid(q[0]):
				q[0].self_modulate.a = float(q[1]) * (1.0 - k)
		if k != _faded_k:
			_faded_k = k
			for q in shades:
				if is_instance_valid(q[0]):
					q[1][2] = float(q[2]) * (1.0 - k)
					q[0].queue_redraw()

	func _clear() -> void:
		_fade(0.0)
		if from != Vector2.INF and not stepped and m != null and is_instance_valid(m) and is_instance_valid(m.mgr.hero):
			m.mgr.hero.fling_pic = []
		faded = []
		for e in echoes:
			for k in ["s", "glow", "pool"]:
				if is_instance_valid(e[k]):
					e[k].queue_free()
		echoes = []
		for s in haze + [dim, rings, yours]:
			if is_instance_valid(s):
				s.queue_free()
		haze = []
		if is_instance_valid(m):
			m.z_index = z_was
			if m.has_meta("choir_scene"):
				m.remove_meta("choir_scene")
		set_process(false)
		queue_free()


## THE BELLS' SOUND SEEN ON THE GROUND: each stroke's ring run out flat over the floor to the walls, broken as his fight's are, three rows deep,
## dying away as it goes: one line of dashes to a row.
class Rings extends Node2D:
	const C := [Color("#ff9ac0"), Color("#ff4f8a"), Color("#c0206a")]
	const FOR := 0.85
	var list: Array = []

	func _process(dt: float) -> void:
		if list.is_empty():
			return
		for r in list:
			r["t"] += dt
		list = list.filter(func(r): return r["t"] < FOR)
		queue_redraw()

	func _draw() -> void:
		if Anew.CANTOR_ANEW:
			for r in list:
				# (over the floor there, however high it lies)
				draw_set_transform(r["at"] - Iso.to_screen(r["w"].x, r["w"].y))
				load("res://scripts/act1/cantor_voice.gd").rung(self, r["w"], r["t"], float(r["reach"]) / 45.0 * 0.4, float(r["a"]))
			return
		for r in list:
			var u: float = r["t"] / FOR
			for row in 3:
				var R: float = 14.0 + float(r["reach"]) * (1.0 - (1.0 - u) * (1.0 - u)) - row * 11.0
				if R < 6.0:
					continue
				var n := clampi(int(R / 5.0), 14, 72)
				var pts := PackedVector2Array()
				for i in n:
					if (i * 7 + row * 3) % 10 < int(u * 6.0):
						continue
					var a := TAU * i / n
					var w := TAU / n * 0.62
					pts.append((Vector2(cos(a), sin(a) * 0.5) * R / 2.0).round() * 2.0 + r["at"])
					pts.append((Vector2(cos(a + w), sin(a + w) * 0.5) * R / 2.0).round() * 2.0 + r["at"])
				if pts.size() > 1:
					var col: Color = C[row]
					col.a = float(r["a"]) * (1.0 - u * u)
					draw_multiline(pts, col, 6.0 if row == 0 else 4.0 if row == 1 else 2.0)
