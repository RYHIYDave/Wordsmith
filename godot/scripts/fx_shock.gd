## THE DAMAGE WORDS REWORKED: THEIR LOOKS (docs/gameplay/damage_words_rework.md part 7, "what must be shown or heard anew"),
## Art's answers to the hooks the build left. NOTHING HERE SHOWS WITH THE RULES' SWITCHES OFF (words.gd SHOCK, GROUND_STATES,
## POISON_KIND): every hook it answers is told only with its switch on, and what it reads off a monster (`shock_dmg`) is 0 with
## SHOCK off. PICTURES FIRST: off in the game until he has said yes to them.
##   A SHOCKED ENEMY (monster.gd shock_dmg > 0): it strobes the lightning word's pale yellow (fx_figures.gd _state_tint), little
##     jagged bolts crawl over its body and jump off it, sparks spit from it and it flickers in its own light. As Shock lands
##     (`shockOn`) it is jolted: a flash, a jagged ring and sparks; as it ends (`shockOff`) it fizzles out.
##   SHOCK'S BEAT (`shockBeat`): every bolt at once, body to body: thick, forked, white at the core and the lightning word's
##     yellow round it, a flash at both ends, every Shocked enemy lit white for a blink, the room lit and the screen knocked.
##     Each bolt's own `arc` (marked `shock`) no longer draws today's arc along the floor: the beat draws it (fx.gd `arc`).
##   THE GROUND PUTS ITS STATE ON ONE (`groundState`): Shocked Ground's charge climbs out of the floor into it; Burning Ground
##     flares up round its feet; Frozen Ground's frost closes on its feet.
##   SHOCKED GROUND (fx_wakes.gd, the storm with GROUND_STATES and SHOCK on): no bolt falls; the charge crawls in over the
##     floor from its rim, and the floor and its rim flash with every beat.
##   A POISON HIT (POISON_KIND): its number rises in poison's own green, and what flies off it is poison's (fx.gd _hit).
## The colours are the words' own (art rulebook, Colour 4): Lightning's yellow ramp (fx_looks.gd VOLT, P.lt*), Poison's green
## (VENOM, P.vn*), Flame's (EMBER), Frost's (P.bu*). No cyan and no pink: these are on enemies, and are the words' colours.
extends RefCounted

const L := preload("res://scripts/fx_looks.gd")

var fx
## The Shocked this frame: [monster, ...] (fx.gd ambient).
var shocked: Array = []
## When the last beat flew (fx.clock), for the white blink and the ground's flash; -9: none yet.
var beat_at := -9.0
## The beat's bolts in flight: {x0, y0, z0, x1, y1, z1, offs (jag across the line, a pixel each), fork, t, dur}.
var bolts: Array = []
## In a crowd: how many Shocked make one, how many bolts it shows at once; the thin ones in flight: {a, b (the picture's dots), seed, t, dur}.
static var CROWD := 5
const CROWD_BOLTS := 3
var thin: Array = []
const THIN := [Color("#f2feff"), Color("#5fdcf0")]
## What climbs out of the ground into one: {x, y, z, offs, t, dur}.
var climbs: Array = []


func clear() -> void:
	shocked = []
	bolts = []
	climbs = []
	thin = []
	beat_at = -9.0


func alive() -> bool:
	return not (bolts.is_empty() and thin.is_empty() and climbs.is_empty() and shocked.is_empty())


## How high a monster's middle stands, game pixels (art/bestiary.ts FIGURE_SIZE).
static func mid(m: Object) -> float:
	var top := float(L.FIGURE_SIZE.get(str(m.get("kind")), {"top": 24}).get("top", 24))
	return top * 0.5


static func half(m: Object) -> float:
	return float(L.FIGURE_SIZE.get(str(m.get("kind")), {"half": 8}).get("half", 8))


func begin() -> void:
	shocked = []


## (fx.gd ambient) One that is Shocked, seen this frame: it spits sparks and stands in its own flickering light.
func seen(m: Object, amb: float, lit: bool) -> void:
	shocked.append(m)
	var at: Vector2 = m.world
	var id: int = m.get_instance_id() % 997
	if randf() < 0.35 * amb:
		fx.streaks(at.x, at.y, 1, L.VOLT, 4.0, 2.0, {"up": 40.0, "grav": 160.0, "life": 0.2, "z": mid(m) + L.rnd(-6, 6)})
	if lit and L.hash2(id, floori(fx.clock * 15.0), 9) < 0.55:
		fx.look.spot(Vector2(fx.gx(at.x, at.y), fx.gy(at.x, at.y) - mid(m)), 40.0 if m.get("boss") else (32.0 if m.get("champion") else 22.0), 0.55)


## The tint it strobes (fx_figures.gd _state_tint, over any other state's on the frames it is lit): white for a blink on the beat;
## else the lightning word's yellow, lit on a little over half the frames, a fifteenth of a second each, now and then a bright one.
func tint(m: Object) -> Color:
	var id: int = m.get_instance_id() % 997
	var f := floori(fx.clock * 15.0)
	var roll := L.hash2(id, f, 7)
	if fx.Kit.ON:
		# (the attack kit's: he is still seen in his own colours, lightning's pale violet over them now and then; never white from head to foot)
		if fx.clock - beat_at < 0.05:
			return Color("#e6dcff", 0.34)
		return Color("#c8b8ff", 0.22 if roll < 0.12 else 0.12) if roll < 0.4 else Color(0, 0, 0, 0)
	if fx.clock - beat_at < 0.1:
		return Color(L.P["white"], 0.9)
	if roll < 0.12:
		return Color(L.P["lt4"], 0.6)
	if roll < 0.55:
		return Color(L.P["lt3"], 0.3 + 0.15 * L.hash2(id, f, 8))
	return Color(0, 0, 0, 0)


## What the rules tell (fx.gd event): the four hooks.
func event(e: Dictionary) -> void:
	match str(e.get("t", "")):
		"shockOn":
			# jolted: a flash on its body, a jagged ring snapping out on the floor, sparks thrown all round
			var m = e.get("m")
			var z: float = mid(m) if m != null and is_instance_valid(m) else 12.0
			fx.flash(e["x"], e["y"], z, 0.55, 0.1, L.VOLT)
			fx.ring(e["x"], e["y"], 0.6, 0.22, L.VOLT, false, {"jag": true})
			fx.streaks(e["x"], e["y"], 8, L.VOLT, 6.0, 2.0, {"up": 50.0, "grav": 160.0, "life": 0.26, "z": z})
			fx.glow(e["x"], e["y"], 36.0, 0.14)
		"shockOff":
			# it fizzles out: a last few dim sparks and a wisp
			var m = e.get("m")
			var z: float = mid(m) if m != null and is_instance_valid(m) else 12.0
			fx.spray(e["x"], e["y"], 4, PackedColorArray([L.P["lt2"], L.P["lt1"], L.P["st5"]]), 1.6, 30.0, z)
		"shockBeat":
			_beat(e)
		"groundState":
			_ground(e)


func _beat(e: Dictionary) -> void:
	beat_at = fx.clock
	var from: Array = e.get("from", [])
	var to: Array = e.get("to", [])
	var zs := {}
	for m in shocked:
		if is_instance_valid(m):
			zs[Vector2(m.world.x, m.world.y)] = mid(m)
	# (A CROWD OF FIVE SHOCKED OR MORE: three thin torn bolts at once, cyan with a white core; the others only spit a spark. Every one of them is as harmed as ever)
	var many := mini(from.size(), to.size())
	var crowd := shocked.size() >= CROWD or many >= CROWD
	var shown := range(many)
	if crowd:
		# (the ones best seen: as near as may be to two tiles long, each to and from others than the last)
		var long := func(i: int) -> float: return absf(Vector2(from[i][0], from[i][1]).distance_to(Vector2(to[i][0], to[i][1])) - 2.0)
		shown.sort_custom(func(p, q): return long.call(p) < long.call(q))
		var used := {}
		var few := []
		for i: int in shown:
			var ends := [Vector2(from[i][0], from[i][1]), Vector2(to[i][0], to[i][1])]
			if few.size() < CROWD_BOLTS and not used.has(ends[0]) and not used.has(ends[1]):
				few.append(i)
				used[ends[0]] = true
				used[ends[1]] = true
			elif not used.has(ends[1]):
				used[ends[1]] = true
				fx._flies("lightning", to[i][0], to[i][1], _z_at(zs, ends[1]), 1.0)
		shown = few
	for i: int in shown:
		var a := Vector2(from[i][0], from[i][1])
		var b := Vector2(to[i][0], to[i][1])
		var za: float = _z_at(zs, a)
		var zb: float = _z_at(zs, b)
		var offs := PackedFloat32Array()
		var n := 7
		var drift := 0.0
		for k in n + 1:
			drift = 0.0 if k == 0 or k == n else drift * 0.4 + L.rnd(-6, 6)
			offs.append(drift)
		if crowd:
			thin.append({"a": Vector2(fx.gx(a.x, a.y), fx.gy(a.x, a.y) - za), "b": Vector2(fx.gx(b.x, b.y), fx.gy(b.x, b.y) - zb), "seed": randi() % 9999, "t": 0.0, "dur": 0.16})
			fx.glow(b.x, b.y, 30.0, 0.12)
			continue
		if fx.kit.his():
			fx.kit.pile("lightning").bolt(Vector2(fx.gx(a.x, a.y), fx.gy(a.x, a.y) - za) * 2.0, Vector2(fx.gx(b.x, b.y), fx.gy(b.x, b.y) - zb) * 2.0, 1.0, 0.2)
			fx._flies("lightning", b.x, b.y, zb, 3.0)
			fx.glow(b.x, b.y, 54.0, 0.18)
			continue
		var fork := PackedFloat32Array([float(2 + randi() % 4), L.rnd(-1, 1), L.rnd(6, 11)])
		bolts.append({"x0": a.x, "y0": a.y, "z0": za, "x1": b.x, "y1": b.y, "z1": zb, "offs": offs, "fork": fork, "t": 0.0, "dur": 0.24})
		fx.flash(b.x, b.y, zb, 0.5, 0.1, L.VOLT)
		fx.flash(a.x, a.y, za, 0.35, 0.08, L.VOLT)
		fx.streaks(b.x, b.y, 6, L.VOLT, 6.0, 2.0, {"up": 40.0, "grav": 160.0, "life": 0.25, "z": zb})
		fx.glow(b.x, b.y, 54.0, 0.18)
	if bolts.size() > 40:
		bolts = bolts.slice(bolts.size() - 40)
	fx.kick(0.6 if crowd else 1.6)


static func _z_at(zs: Dictionary, at: Vector2) -> float:
	for k: Vector2 in zs:
		if k.distance_to(at) < 0.05:
			return zs[k]
	return 12.0


func _ground(e: Dictionary) -> void:
	var x: float = e["x"]
	var y: float = e["y"]
	var m = e.get("m")
	var z: float = mid(m) if m != null and is_instance_valid(m) else 12.0
	match str(e.get("state", "")):
		"shock":
			# the ground's charge climbs out of the floor into it, and the floor at its feet spits
			if fx.kit.his():
				fx.kit.pile("lightning").bolt(Vector2(fx.gx(x, y) + L.rnd(-6, 6), fx.gy(x, y)) * 2.0, Vector2(fx.gx(x, y), fx.gy(x, y) - z * 1.4) * 2.0, 0.6, 0.16)
				return
			var offs := PackedFloat32Array()
			for k in 6:
				offs.append(0.0 if k == 0 else L.rnd(-4, 4))
			climbs.append({"x": x, "y": y, "z": z, "offs": offs, "t": 0.0, "dur": 0.2})
			fx.ring(x, y, 0.4, 0.18, L.VOLT, false, {"jag": true})
			fx.streaks(x, y, 5, L.VOLT, 4.0, 2.0, {"up": 60.0, "grav": 160.0, "life": 0.24, "z": 2.0})
		"burn":
			# the burning ground catches it: flames flare up round its feet
			fx.flames(x, y, 0.3, 4)
			fx.streaks(x, y, 4, L.EMBER, 3.0, 2.0, {"up": 80.0, "grav": 170.0, "life": 0.4, "z": 2.0})
		"chill":
			# the frozen ground takes hold of it: frost closes on its feet
			fx.ring(x, y, 0.45, 0.3, PackedColorArray([L.P["white"], L.P["bu5"], L.P["bu4"]]), false, {"closing": true})
			fx.snow(x, y, 0.25, 4)


func tick(dt: float) -> void:
	for q in thin:
		q["t"] += dt
	thin = thin.filter(func(q): return q["t"] < q["dur"])
	for k in range(bolts.size() - 1, -1, -1):
		bolts[k]["t"] += dt
		if bolts[k]["t"] >= bolts[k]["dur"]:
			bolts.remove_at(k)
	for k in range(climbs.size() - 1, -1, -1):
		climbs[k]["t"] += dt
		if climbs[k]["t"] >= climbs[k]["dur"]:
			climbs.remove_at(k)


## Over the dark (fx.gd _paint_air): the crackle over each Shocked one, the beat's bolts, what climbs out of the ground.
func draw_air(c: CanvasItem) -> void:
	var P: Dictionary = L.P
	var t: float = fx.clock
	var slot := floori(t * 20.0)
	for m in shocked:
		# (the kit's arcs crawl over him: attack_pile.gd body)
		if not is_instance_valid(m) or m.dead or not m.visible or fx.kit.his():
			continue
		var at: Vector2 = m.world
		var cx: float = floorf(fx.gx(at.x, at.y) + 0.5)
		var fy: float = floorf(fx.gy(at.x, at.y) + 0.5)
		var top := mid(m) * 2.0
		var w := half(m)
		var id: int = m.get_instance_id() % 997
		# two or three little bolts crawl over it, each a twentieth of a second, a new one each time
		for i in 3:
			if L.hash2(id + i * 31, slot, 1) < 0.3:
				continue
			var y0 := fy - 2.0 - L.hash2(id + i, slot, 2) * top
			var x0 := cx + (L.hash2(id + i, slot, 3) - 0.5) * w * 1.8
			var a := L.hash2(id + i, slot, 4) * TAU
			var len := 6.0 + L.hash2(id + i, slot, 5) * 7.0
			var px := x0
			var py := y0
			for k in 3:
				var nx := px + cos(a) * len / 3.0 + (L.hash2(i, slot, 10 + k) - 0.5) * 4.0
				var ny := py + sin(a) * len / 3.0 * 0.8 + (L.hash2(i, slot, 20 + k) - 0.5) * 4.0
				fx.pline(c, px, py + 1.0, nx, ny + 1.0, Color(P["lt2"], 0.9))
				fx.pline(c, px, py, nx, ny, P["white"] if k == 0 else P["lt3"])
				px = nx
				py = ny
		# and now and then one leaps off it into the air
		if L.hash2(id, slot, 6) < 0.18:
			var a := -PI * (0.2 + 0.6 * L.hash2(id, slot, 7))
			var y0 := fy - top * 0.7
			fx.pline(c, cx, y0, cx + cos(a) * 14.0, y0 + sin(a) * 10.0, P["lt4"])
	# THE BEAT'S BOLTS: thick and forked, white at the core while fresh
	for b: Dictionary in bolts:
		var k: float = b["t"] / b["dur"]
		var x0: float = fx.gx(b["x0"], b["y0"])
		var y0: float = fx.gy(b["x0"], b["y0"]) - b["z0"]
		var x1: float = fx.gx(b["x1"], b["y1"])
		var y1: float = fx.gy(b["x1"], b["y1"]) - b["z1"]
		var offs: PackedFloat32Array = b["offs"]
		var n := offs.size() - 1
		var d := Vector2(x1 - x0, y1 - y0)
		var nrm := Vector2(-d.y, d.x).normalized() if d.length() > 0.01 else Vector2.UP
		var pts: Array = []
		for i in n + 1:
			var u := float(i) / n
			# (it twitches as it burns: its jag shifts a little each thirtieth)
			var j: float = offs[i] + (L.hash2(i, floori(t * 30.0), 3) - 0.5) * 3.0 * (0.0 if i == 0 or i == n else 1.0)
			pts.append(Vector2(x0, y0) + d * u + nrm * j)
		var core: Color = P["white"] if k < 0.45 else (P["lt4"] if k < 0.7 else P["lt3"])
		var edge := Color(P["lt3"] if k < 0.5 else P["lt2"], 1.0 - k * 0.6)
		var outer := Color(P["lt2"], 0.6 * (1.0 - k))
		for i in n:
			var p: Vector2 = pts[i]
			var q: Vector2 = pts[i + 1]
			if k < 0.6:
				fx.pline(c, p.x, p.y - 2.0, q.x, q.y - 2.0, outer)
				fx.pline(c, p.x, p.y + 2.0, q.x, q.y + 2.0, outer)
			fx.pline(c, p.x, p.y - 1.0, q.x, q.y - 1.0, edge)
			fx.pline(c, p.x, p.y + 1.0, q.x, q.y + 1.0, edge)
			fx.pline(c, p.x, p.y, q.x, q.y, core)
		# a fork off it
		var fork: PackedFloat32Array = b["fork"]
		var fi := mini(int(fork[0]), n - 1)
		var fp: Vector2 = pts[fi]
		var fq := fp + nrm * signf(fork[1] if fork[1] != 0.0 else 1.0) * fork[2] + d.normalized() * fork[2] * 0.6
		var fm := (fp + fq) * 0.5 + nrm * 2.0
		fx.pline(c, fp.x, fp.y, fm.x, fm.y, edge)
		fx.pline(c, fm.x, fm.y, fq.x, fq.y, Color(P["lt2"], 1.0 - k))
	# THE THIN ONES OF A CROWD: a dot broad, torn: gaps in it, another way every thirtieth, dying from its ends
	for q: Dictionary in thin:
		var k: float = q["t"] / q["dur"]
		var f := floori(t * 30.0) + int(q["seed"])
		var d: Vector2 = q["b"] - q["a"]
		var nrm := d.orthogonal().normalized()
		var n := maxi(4, int(d.length() / 7.0))
		var p: Vector2 = q["a"]
		for i in n:
			var u := (i + 1.0) / n
			var e: Vector2 = q["b"] if i == n - 1 else (q["a"] + d * u + nrm * (L.hash2(i, f, 3) - 0.5) * 11.0)
			if L.hash2(i, f, 5) > 0.16 + k * 0.45:
				fx.pline(c, p.x, p.y + 1.0, e.x, e.y + 1.0, Color(THIN[1], 0.85 - k * 0.4))
				fx.pline(c, p.x, p.y, e.x, e.y, THIN[0] if k < 0.55 else THIN[1])
				if L.hash2(i, f, 7) < 0.14:
					var g := e + (nrm * (1.0 if L.hash2(i, f, 8) < 0.5 else -1.0) + d.normalized()) * (3.0 + 4.0 * L.hash2(i, f, 9))
					fx.pline(c, e.x, e.y, g.x, g.y, THIN[1])
			p = e
	# WHAT CLIMBS OUT OF THE GROUND: a short bolt from the floor up into it
	for b: Dictionary in climbs:
		var k: float = b["t"] / b["dur"]
		var bx: float = floorf(fx.gx(b["x"], b["y"]) + 0.5)
		var by: float = floorf(fx.gy(b["x"], b["y"]) + 0.5)
		var offs: PackedFloat32Array = b["offs"]
		var step: float = float(b["z"]) / (offs.size() - 1)
		var core: Color = P["white"] if k < 0.5 else P["lt3"]
		for i in offs.size() - 1:
			var ax: float = bx + offs[i]
			var ay: float = by - step * i
			var qx: float = bx + offs[i + 1]
			var qy: float = by - step * (i + 1)
			fx.pline(c, ax + 1.0, ay, qx + 1.0, qy, Color(P["lt2"], 1.0 - k))
			fx.pline(c, ax, ay, qx, qy, core)


## (fx_wakes.gd) How lit a Shocked Ground is by the last beat: 1 as it flies, 0 a fifth of a second on.
func beat_glow() -> float:
	return clampf(1.0 - (fx.clock - beat_at) / 0.2, 0.0, 1.0)
