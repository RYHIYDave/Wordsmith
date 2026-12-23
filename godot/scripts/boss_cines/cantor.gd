## THE CANTOR'S ENTRANCE (floor 8), for boss_cine.gd: HIS ECHO ANSWERS (its art: src/art/cantor_scene.ts, baked by
## tools/bake_cantor_entrance.ts; how such a scene is made: docs/audit/2026-12-20/boss-intros).
## HE IS HEARD BEFORE HE IS SEEN (`wait`): far up his ground, in the haze under its two far walls, swinging his bell.
## The hero comes into his ground: he comes down toward us, a step, a stroke, a step; stops; nothing for half a second. Then, too late, the
## same steps and the same bell: an echo walks out of the one wall, stone running off it, and another out of the other. He strikes once
## more, and the echo RUNS: down both walls, one after another out of the rock, each a beat behind the last and a little fainter, till they
## stand all round. Every staff goes up together, held. "Your echo is mine now.", and the canyon says it back, twice. One stroke: they go
## to dust, the far ones first, and he stands as his fight has him.
## EVERY ECHO DOES HIS OWN MOVES, picture for picture, late. It touches nobody.
## His pictures here are a figure of their own (cantor_entrance), put on him as his floor is laid and taken off as his fight begins.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const T := preload("res://scripts/cantor_entrance_times.gd")
const DIR := "res://assets/monsters"
const NAME := "cantor_entrance"
## ITS SWITCH, off till the owner has seen it: `--cantorintro=1` (main.gd).
static var CANTOR_INTRO := false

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
const NEXT := 0.13
const LIFT := STRIKE + 1.9
const SAY := LIFT + 0.4
const LAST := SAY + 2.42
const GONE := LAST + T.LAST_AT
const OVER := LAST + T.LAST
const RANKS := 6

const ENTRANCE := {
	"wait": {"at": "work_at", "clip": "idle", "sound": "bell_ring", "db": -9.0, "near": 6.0, "far": 26.0},
	"at_once": true, "walks": true, "no_bar": true, "no_ring": true, "flips": 2, "switch": "CANTOR_INTRO",
	"long": OVER + 0.08,
	"breath": 1.4,
	"cam": "cam", "zoom": 1.5, "ease": 6.0, "line_beside": 20.0,
	"beats": [
		{"t": T.STROKE - WALK_IN, "do": "own", "fn": "toll", "db": -3.0, "reach": 6.0},
		{"t": T.STROKE - WALK_IN, "do": "kick", "n": 1.0},
		{"t": T.STROKE + T.ROUND - WALK_IN, "do": "own", "fn": "toll", "db": -1.0, "reach": 7.0},
		{"t": T.STROKE + T.ROUND - WALK_IN, "do": "kick", "n": 1.4},
		{"t": STRIKE + T.STRIKE_AT, "do": "own", "fn": "toll", "db": 2.0, "reach": 11.0},
		{"t": STRIKE + T.STRIKE_AT, "do": "kick", "n": 3.0},
		{"t": LIFT - 0.1, "do": "sound", "name": "choir_rise", "db": 1.0},
		{"t": LIFT + 0.28, "do": "own", "fn": "raised"},
		{"t": LIFT + 0.28, "do": "kick", "n": 4.0},
		{"t": SAY, "do": "own", "fn": "his_line", "secs": 2.5, "says": true},
		{"t": SAY + 1.0, "do": "own", "fn": "said_back", "pitch": 0.86, "db": -6.0},
		{"t": SAY + 1.75, "do": "own", "fn": "said_back", "pitch": 0.72, "db": -12.0},
		{"t": GONE, "do": "own", "fn": "toll", "db": 3.0, "reach": 11.0},
		{"t": GONE, "do": "sound", "name": "slam", "db": -5.0},
		{"t": GONE, "do": "kick", "n": 3.0},
		{"t": GONE + 0.1, "do": "sound", "name": "choir_silent", "db": 0.0},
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
	c.m.mgr.sfx.play("bell_ring", float(b["db"]))
	if K != null:
		K.ring(c.m.world, float(b["reach"]), 1.0)

static func his_line(c, b) -> void:
	c.m.call_line(LINE, float(b["secs"]))

## The canyon says it back: the same recording, lower and fainter, from the one wall and from the other.
static func said_back(c, b) -> void:
	var K = choir(c)
	if K != null and ResourceLoader.exists(VOICE):
		K.say_back(load(VOICE), float(b["pitch"]), float(b["db"]))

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
	var his := Rect2(him + Vector2(-60, -190), Vector2(120, 206))
	var room := Vector2(V.x, high)
	a = _whole(a, his, H, room)
	b = _whole(b, his, H, room, true)
	# (the three as close as holds them, their bells at the top of their swing)
	var U3: Rect2 = K.box3
	var z3: float = clampf(minf((V.x - 24.0) / U3.size.x, (high - 12.0) / U3.size.y), 1.5, 2.25)
	var three := {"at": U3.get_center(), "zoom": z3}
	three = _whole(three, U3, H, room, true)
	# (the choir, and the hero with it where that costs it nothing of its size; else the hero left out whole)
	var U: Rect2 = K.box.merge(H)
	var z: float = clampf(minf((V.x - 24.0) / U.size.x, (high - 16.0) / U.size.y), 0.8, 1.6)
	if z < 0.94:
		U = K.box
		z = clampf(minf((V.x - 24.0) / U.size.x, (high - 16.0) / U.size.y), 0.8, 1.6)
	var all := {"at": U.get_center(), "zoom": z}
	all = _whole(all, U, H, room)
	var end: Dictionary = on.call(1.45, him.x)
	var out: Dictionary = _mix(a, b, (c.t - 0.45) / 1.0)
	out = _mix(out, three, (c.t - STOP) / 1.0)
	out = _mix(out, all, (c.t - STRIKE - 0.05) / 1.7)
	end = _whole(end, his, H, room)
	return _mix(out, end, (c.t - GONE + 0.1) / 0.55)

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


static func work_at(m) -> Dictionary:
	if m.mgr == null or m.mgr.map == null or m.mgr.main == null or m.has_meta("choir_scene"):
		return {}
	var look = m.mgr.main.look
	if look == null or look.stands == null or look.flat_layer == null or not FileAccess.file_exists("%s/%s.json" % [DIR, NAME]):
		return {}
	var G := ground(m)
	if G.is_empty():
		return {}
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("%s/%s.json" % [DIR, NAME]))
	var K := Choir.new()
	K.m = m
	K.look = look
	K.G = G
	K.pics = data["pics"]
	K.art = BakedFigure.new(DIR, NAME, data["info"])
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
		s.texture = f["tex"]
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
		for side in ["L", "R"]:
			var left: bool = side == "L"
			var along: float = G["L"].y if left else G["R"].x
			var face: float = echoes[0 if left else 1]["face"]
			for k in range(2, RANKS + 1):
				# (the next a good stride on; a jut or a gap in the wall passed over, by half a tile at a time)
				var f := INF
				for tries in 4:
					along += 1.25 if tries == 0 else 0.5
					f = own()._face(m.mgr.map, along, stop.x if left else stop.y, left)
					if f != INF and absf(f - face) <= 2.6:
						break
					f = INF
				if f == INF:
					break
				face = f
				var at := Vector2(f + T.RISE_TO, along) if left else Vector2(along, f + T.RISE_TO)
				_echo(side, at, f, k, STRIKE + BEAT + NEXT * (k - 1))
		box3 = Rect2(at_px(stop) + Vector2(-60, -190), Vector2(120, 206))
		for e in echoes:
			var p := at_px(e["at"])
			var r := Rect2(p + Vector2(-58, -232), Vector2(116, 250))
			box = r if box.size == Vector2.ZERO else box.merge(r)
			if int(e["rank"]) == 1:
				box3 = box3.merge(Rect2(p + Vector2(-56, -188), Vector2(112, 200)))
		var c0 := at_px(stop)
		box = box.merge(Rect2(c0 + Vector2(-70, -236), Vector2(140, 262)))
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
		print("CANTOR CHOIR: he comes from %s to %s; %d echoes, %d down the one wall, %d down the other" % [G["far"], stop, echoes.size(), echoes.filter(func(e): return e["side"] == "L").size(), echoes.filter(func(e): return e["side"] == "R").size()])

	func own():
		return load("res://scripts/boss_cines/cantor.gd")

	func ring(at: Vector2, reach: float, a: float) -> void:
		rings.list.append({"at": at_px(at), "t": 0.0, "reach": reach * 45.0, "a": a})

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
		var gone_at: float = GONE + 0.05 * (RANKS - int(e["rank"]))
		if t >= gone_at:
			name = "dust"
			i = int((t - gone_at) * 20.0)
			if i >= (pics["dust" + side]["frames"] as Array).size():
				s.visible = false
				g.visible = false
				return
		elif t >= LIFT + T.LIFT:
			name = "hold"
			i = int((t - LIFT - T.LIFT) * 15.0) % (pics["hold" + side]["frames"] as Array).size()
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
		var lit := clampf(q / 0.6, 0.0, 1.0) * (1.0 + 0.25 * sin(t * 9.0 + float(e["seed"])))
		if t >= LIFT:
			lit *= 1.35
		# (as he speaks, and each time the canyon says it back, their light goes out along the walls from him, one after another)
		for w in [LIFT + 0.28, SAY + 0.1, SAY + 1.0, SAY + 1.75]:
			var on_t: float = t - float(w) - 0.09 * (int(e["rank"]) - 1)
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
			sfx.play("ledge_crumble", (-3.0 if first else -8.0) + soft * 0.5)
		if first and q > 0.55 and once("step%d" % n):
			sfx.play("step_stone", -6.0)
		var struck: float = float(e["late"]) + (T.STROKE if first else T.STRIKE_AT)
		if t >= struck and once("bell%d" % n):
			_bell(at, (-7.0 if first else -8.0) + soft * 0.6, 0.94 if first else 0.94 - 0.03 * int(e["rank"]), float(e["a"]) * 0.8, 5.0 if first else 3.5)
		if first and t >= STRIKE + BEAT + T.STRIKE_AT and once("again%d" % n):
			_bell(at, -7.0, 0.92, 0.8, 4.0)

	func _bell(at: Vector2, db: float, pitch: float, a: float, reach: float) -> void:
		var sfx = m.mgr.sfx
		sfx.last_player = null
		sfx.play("bell_ring", db)
		if sfx.last_player != null:
			sfx.last_player.pitch_scale = pitch
		ring(at, reach, a)

	## The staffs up together: the bells' rings run in over the hero's head, and dust is shaken off every wall.
	func shaken() -> void:
		var FL = load("res://scripts/fx_looks.gd")
		var fx = m.mgr.fx
		m.mgr.sfx.play("ledge_crumble", 0.0)
		m.mgr.sfx.play("bell_ring", 0.0)
		ring(m.world, 11.0, 1.0)
		for e in echoes:
			if int(e["rank"]) in [1, 4]:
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
				lt = t - float(q[1])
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
			_him(c)
		for e in echoes:
			_echo_step(e)
		var sunk := clampf((t - LATE - 0.2) / 1.2, 0.0, 1.0) * 0.22 + clampf((t - STRIKE - T.STRIKE_AT) / 0.9, 0.0, 1.0) * 0.24
		sunk *= clampf(1.0 - (t - GONE) / 0.6, 0.0, 1.0)
		dim.color.a = sunk
		dim.visible = sunk > 0.004
		for s in haze:
			s.modulate.a = clampf(1.0 - (t - 1.2) / 2.0, 0.0, 1.0)
			s.visible = s.modulate.a > 0.0
		if done and t > GONE + 1.4:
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

	func _clear() -> void:
		for e in echoes:
			for k in ["s", "glow", "pool"]:
				if is_instance_valid(e[k]):
					e[k].queue_free()
		echoes = []
		for s in haze + [dim, rings]:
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
