## CHARNEL IN FRONT'S BONE BURST, ITS LOOK (Art, 1 Dec 2026; words.gd CHARNEL_BONE_LOOK, on at his yes to the pictures, 30 Nov 2026). The card
## change-ten-melds-to-his-new-descriptions; the design, docs/gameplay/ten_meld_changes.md part 7e: “Comes, for Bone Burst: a burst
## of bone from the dead and the shove (Art; a picture to him first).” His pick, 30 Nov 2026: “Switch to Bone Burst (Recommended)”;
## its rule, Build's to make (CHARNEL_NEW): “Enemies it kills burst into bone, hitting enemies within 1.5 tiles for 50% of attack
## damage and knocking them back.” Thrown 0.8 tiles, a boss never; what the burst kills does not burst again.
## POWER'S, AND A SISTER OF THE OTHER REAPING KILLS (fx_m52p_reap.gd: Cinderbrood's fire passed on, Wintergrave's shatter, Bogborn's
## puff, each a flash and its burst rolling out over the floor in its damage rune's colours): Charnel's damage rune is Power, so its
## colours are bone and dust (the same BONE and DUST the Bonebrute's slam is drawn in), and its burst is weight, not light:
##   THE DEAD ONE BURSTS: a hard flash of bone-white, low and short (no glow left in the dark), the floor cracked out under it, and
##     its bones thrown out: splinters, curved ribs and chips, tumbling, each landing within the reach, bouncing once and lying a
##     moment before it fades. The screen kicked and the game held a blink, as a heavy blow lands (his Art Rulebook, Movement 7).
##   THE BURST ROLLING OUT: the floor's grit kicked out in a jagged front to exactly the reach (1.5 tiles), dust billowing up
##     behind it and settling.
##   THE SHOVE, on each it hits: shards of bone strike it (a streak from the dead to it, a chip-spray and a white star on its
##     body), and it is thrown back: two scuffs ploughed in the floor behind its feet, the length of its throw, dust kicked up off
##     them, and speed lines smeared after it while it flies (Movement 9). A boss is struck, never thrown: dust kicked off its
##     feet where it holds.
## NOT VOLATILE'S (fx_words610.gd ruin: what Volatile kills goes off in a violet flash, a violet ring of light, violet sparks and
## crackle, a glow in the dark, the element's own fire): this has no light of its own, no ring, no violet, no fire: bone, dust and
## the floor broken.
## IN A PACK (five at once): bursts begun close together share one budget: each fewer bones and less dust, the screen kicked once.
## WHAT IT READS (Build's to tell): {"t": "boneBurst", "x", "y", "r"} at the dead one's place, `r` the reach in tiles; and, best,
## "to": the enemies it hit (the monsters themselves, or their places as Vector2), so that the shove is drawn on them; "far" how far
## they are thrown (0.8 if not told). Without "to", the burst is drawn and no shove.
extends "res://scripts/fx_m52kit.gd"

## (bone, darkest to brightest: the Reaping painter's own BONE, Charnel's; and its dust)
const BONES := [Color("#1a1410"), Color("#3a3228"), Color("#6e665a"), Color("#a89c88"), Color("#d8d0bc"), Color("#f4eee0")]
const DUSTS := [Color("#2a2420"), Color("#4a4038"), Color("#7a6a58"), Color("#a8967c"), Color("#c8b89c"), Color("#e8dcc4")]
## (a tile out on the floor, screen game pixels across: the kit's)
const TILE := 22.6
## (the front's colours: bone a step lighter, so that its edge reads on a dark floor)
const LIT := [Color("#3a3228"), Color("#6e665a"), Color("#a89c88"), Color("#d8d0bc"), Color("#f4eee0"), Color("#ffffff")]
## (how long the burst lasts on the floor; how long the throw takes, monster.gd throw_from's own)
const LONG := 0.9
const THROW := 0.2
## (pulled down, game pixels a second²)
const G := 420.0

## The bursts going on: {x, y, r, t, seed, share, hits: [{m, x0, y0, dx, dy, far, boss, at (when the shards reach it), struck}]}.
var bursts: Array = []
## The bones in the air and lying: {x, y, z, vx, vy, vz, a, w, len, kind, t, life, bounced, tone}.
var pieces: Array = []
## The dust: {x, y, z, vx, vy, t, life, s, seed}.
var dust: Array = []
## (when the screen was last kicked by one: a pack kicks it once)
var _kicked := -9.0


func clear() -> void:
	bursts.clear()
	pieces.clear()
	dust.clear()


func alive() -> bool:
	return not (bursts.is_empty() and pieces.is_empty() and dust.is_empty())


func event(e: Dictionary) -> void:
	if str(e.get("t", "")) != "boneBurst":
		return
	_burst(float(e["x"]), float(e["y"]), float(e.get("r", 1.5)), e.get("to", []), float(e.get("far", 0.8)))


func _burst(x: float, y: float, r: float, to, far: float) -> void:
	# (a pack: those begun within a quarter second of this share one budget)
	var k := 1
	for b: Dictionary in bursts:
		if float(b["t"]) < 0.25:
			k += 1
	var share := clampf(1.0 / sqrt(float(k)), 0.4, 1.0) * maxf(0.35, fx.room())
	var sd := seeds
	seeds += 1
	var hits: Array = []
	if to is Array:
		for o in to:
			var p := Vector2.ZERO
			var m = null
			if o is Vector2:
				p = o
			elif o is Object and is_instance_valid(o) and o.get("world") != null:
				m = o
				p = o.world
			else:
				continue
			var d := p - Vector2(x, y)
			var dist := d.length()
			var dir := d / dist if dist > 0.01 else Vector2(1, 0).rotated(randf() * TAU)
			var boss: bool = m != null and bool(m.get("boss"))
			hits.append({"m": m, "x0": p.x, "y0": p.y, "dx": dir.x, "dy": dir.y, "far": 0.0 if boss else far, "boss": boss,
				"at": 0.02 + 0.03 * minf(1.0, dist / maxf(0.1, r)), "struck": false, "mid": _mid(m) if m != null else 12.0})
	bursts.append({"x": x, "y": y, "r": r, "t": 0.0, "seed": sd, "share": share, "hits": hits, "first": k == 1})
	# (the dead one's flash: bone-white, low, short)
	fx.flash(x, y, 7.0, 0.6 if k == 1 else 0.38, 0.09, PackedColorArray([Color.WHITE, BONES[5], BONES[4]]))
	# (the weight of it: the screen kicked once for a pack, the game held a blink)
	if t - _kicked > 0.12:
		_kicked = t
		fx.kick(3.5 if k == 1 else 2.5)
		fx.hold(0.06)
	# (its bones, thrown out: some at each it hits, the rest all round, each to land within the reach)
	var n := maxi(5, _ri(18.0 * share))
	var aimed: Array = []
	for h: Dictionary in hits:
		aimed.append(atan2(float(h["dy"]), float(h["dx"])))
	for i in n:
		var a := randf() * TAU
		if i < aimed.size() * 2 and not aimed.is_empty():
			a = float(aimed[i % aimed.size()]) + (randf() - 0.5) * 0.5
		var land := r * (0.35 + 0.7 * randf())
		# (a few flung high, the rest low and fast)
		var vz := 70.0 + 90.0 * randf() if i % 4 != 0 else 170.0 + 50.0 * randf()
		var z0 := 6.0 + 8.0 * randf()
		var air := (vz + sqrt(vz * vz + 2.0 * G * z0)) / G
		# (long bones, knuckled at both ends, the most; ribs; splinters; a few chips)
		var kind := "chip"
		var q := randf()
		if q < 0.4:
			kind = "long"
		elif q < 0.65:
			kind = "rib"
		elif q < 0.85:
			kind = "splinter"
		var ln := 1.0
		match kind:
			"long":
				ln = 6.0 + 3.0 * randf()
			"rib":
				ln = 7.0 + 3.0 * randf()
			"splinter":
				ln = 4.0 + 2.0 * randf()
		pieces.append({"x": x + cos(a) * 0.12, "y": y + sin(a) * 0.12, "z": z0, "vx": cos(a) * land / air, "vy": sin(a) * land / air, "vz": vz,
			"a": randf() * TAU, "w": (randf() - 0.5) * 24.0, "len": ln, "kind": kind, "t": 0.0,
			"life": 0.95 + 0.35 * randf(), "bounced": false, "tone": 3 + int(randf() * 2.99)})
	# (dust billowing up as the front rolls out, riding it to the reach (it slows as a fifth of a second goes: it comes to rest
	# about a fifth of its speed out) and settling there)
	var nd := maxi(4, _ri(9.0 * share))
	for i in nd:
		var a := float(i) / float(nd) * TAU + randf() * 0.5
		var sp := 5.0 * r * (0.72 + 0.22 * randf())
		dust.append({"x": x, "y": y, "z": 2.0, "vx": cos(a) * sp, "vy": sin(a) * sp, "t": -0.02 * randf(), "life": 0.6 + 0.25 * randf(),
			"s": 7.0 + 4.0 * randf() * share, "seed": sd * 31 + i})


func update(dt: float) -> void:
	t += dt
	for b: Dictionary in bursts:
		var was: float = b["t"]
		b["t"] = was + dt
		for h: Dictionary in b["hits"]:
			var m = h["m"]
			if m != null and not is_instance_valid(m):
				h["m"] = null
			if not h["struck"] and float(b["t"]) >= float(h["at"]):
				h["struck"] = true
				_struck(b, h)
	bursts = bursts.filter(func(b): return float(b["t"]) < LONG + THROW)
	for p: Dictionary in pieces:
		p["t"] = float(p["t"]) + dt
		var air: bool = float(p["z"]) > 0.0 or float(p["vz"]) > 0.0
		if air:
			p["x"] = float(p["x"]) + float(p["vx"]) * dt
			p["y"] = float(p["y"]) + float(p["vy"]) * dt
			p["vz"] = float(p["vz"]) - G * dt
			p["z"] = float(p["z"]) + float(p["vz"]) * dt
			p["a"] = float(p["a"]) + float(p["w"]) * dt
			if float(p["z"]) <= 0.0:
				p["z"] = 0.0
				if not p["bounced"]:
					# (it lands: one bounce, low, and it skids on)
					p["bounced"] = true
					p["vz"] = -float(p["vz"]) * 0.3
					p["vx"] = float(p["vx"]) * 0.4
					p["vy"] = float(p["vy"]) * 0.4
					p["w"] = float(p["w"]) * 0.4
				else:
					p["vz"] = 0.0
		else:
			# (lying: it slides to a stop)
			var f := maxf(0.0, 1.0 - dt * 8.0)
			p["vx"] = float(p["vx"]) * f
			p["vy"] = float(p["vy"]) * f
			p["x"] = float(p["x"]) + float(p["vx"]) * dt
			p["y"] = float(p["y"]) + float(p["vy"]) * dt
	pieces = pieces.filter(func(p): return float(p["t"]) < float(p["life"]))
	for d: Dictionary in dust:
		d["t"] = float(d["t"]) + dt
		if float(d["t"]) < 0.0:
			continue
		var f := maxf(0.0, 1.0 - dt * 5.0)
		d["vx"] = float(d["vx"]) * f
		d["vy"] = float(d["vy"]) * f
		d["x"] = float(d["x"]) + float(d["vx"]) * dt
		d["y"] = float(d["y"]) + float(d["vy"]) * dt
		d["z"] = float(d["z"]) + 10.0 * dt
	dust = dust.filter(func(d): return float(d["t"]) < float(d["life"]))


## The shards reach one it hits: chips off it, and it starts on its way (or, a boss, holds).
func _struck(b: Dictionary, h: Dictionary) -> void:
	var p := _now(h)
	var share: float = b["share"]
	for i in maxi(2, _ri(5.0 * share)):
		var a := atan2(float(h["dy"]), float(h["dx"])) + (randf() - 0.5) * 2.2
		var sp := 0.8 + 1.4 * randf()
		pieces.append({"x": p.x, "y": p.y, "z": float(h["mid"]) * (0.6 + 0.6 * randf()), "vx": cos(a) * sp, "vy": sin(a) * sp, "vz": 30.0 + 50.0 * randf(),
			"a": randf() * TAU, "w": (randf() - 0.5) * 30.0, "len": 1.0, "kind": "chip", "t": 0.0, "life": 0.45 + 0.2 * randf(), "bounced": false,
			"tone": 3 + int(randf() * 2.99)})
	# (dust kicked off its feet: behind it as it is thrown, round it as a boss holds)
	for i in (2 if not h["boss"] else 3):
		var a := atan2(float(h["dy"]), float(h["dx"])) + (PI if not h["boss"] else randf() * TAU) + (randf() - 0.5) * 1.2
		dust.append({"x": p.x, "y": p.y, "z": 1.0, "vx": cos(a) * 1.2, "vy": sin(a) * 1.2, "t": 0.0, "life": 0.45, "s": 5.0 + 2.0 * randf(), "seed": int(b["seed"]) * 17 + i})


## Where one it hits stands now: on its way back, the monster's own place if it is told, else where its throw has it.
func _now(h: Dictionary) -> Vector2:
	var m = h["m"]
	if m != null and is_instance_valid(m):
		return m.world
	return Vector2(float(h["x0"]), float(h["y0"]))


## How far along its throw one it hits is, 0 to 1, by the burst's clock.
func _thrown(b: Dictionary, h: Dictionary) -> float:
	return _c01((float(b["t"]) - float(h["at"])) / THROW)


# --- painting ---

func draw_floor(c: CanvasItem) -> void:
	if bursts.is_empty() and pieces.is_empty():
		return
	_canvas = c
	for b: Dictionary in bursts:
		_paint_floor(b)
	# (the bones' shadows, and the bones lying)
	for p: Dictionary in pieces:
		_shadow(p)
		if float(p["z"]) <= 0.0 and float(p["vz"]) <= 0.0:
			_piece(p)
	_ga(1.0)
	_flush()


func draw_air(c: CanvasItem) -> void:
	if bursts.is_empty() and pieces.is_empty() and dust.is_empty():
		return
	_canvas = c
	for d: Dictionary in dust:
		_dust(d)
	for b: Dictionary in bursts:
		_paint_air(b)
	for p: Dictionary in pieces:
		if float(p["z"]) > 0.0 or float(p["vz"]) > 0.0:
			_piece(p)
	_ga(1.0)
	_flush()


func _paint_floor(b: Dictionary) -> void:
	var bt: float = b["t"]
	var u := _c01(bt / LONG)
	var fade := 1.0 - u
	var x: float = b["x"]
	var y: float = b["y"]
	var r: float = b["r"]
	var sd: int = b["seed"]
	var share: float = b["share"]
	var cx := _wx(x, y)
	var cy := _wy(x, y)
	# (the floor cracked out from under the dead one: jagged, each with a branch, dark seams with a lit lip)
	for k in 6:
		var ang := float(k) / 6.0 * TAU + _rh(sd, k) * 0.7
		var ln := r * TILE * (0.28 + 0.22 * _rh(sd, k + 9)) * _ease(minf(1.0, bt / 0.06))
		var mx := cx + cos(ang) * ln * 0.5 + (_rh(sd, k + 20) - 0.5) * 3.0
		var my := cy + sin(ang) * ln * 0.25 + (_rh(sd, k + 27) - 0.5) * 1.5
		var ex := cx + cos(ang) * ln
		var ey := cy + sin(ang) * ln * 0.5
		_ga(0.95 * minf(1.0, fade * 1.6))
		_fs(BONES[0])
		_line(cx, cy, mx, my, 2)
		_line(mx, my, ex, ey, 1)
		_fs(DUSTS[3])
		_line(cx, cy - 1.0, mx, my - 1.0, 1)
		if _rh(sd, k + 40) < 0.6:
			var ba := ang + (0.6 if _rh(sd, k + 41) < 0.5 else -0.6)
			_fs(BONES[0])
			_line(mx, my, mx + cos(ba) * ln * 0.35, my + sin(ba) * ln * 0.18, 1)
	# (a dark scorch of the dead one's place: where it burst)
	_ga(0.5 * fade)
	_fs(BONES[0])
	_fill(_ri(cx - 5), _ri(cy - 1), 10, 3)
	_fill(_ri(cx - 3), _ri(cy - 2), 6, 5)
	# (the burst rolling out: the floor's grit kicked out in a jagged front, to the reach exactly in a quarter second, then fading
	# where it stopped)
	var go := _ease(minf(1.0, bt / 0.22))
	var ra := (0.86 if b["first"] else 0.7) * share
	_front(x, y, r * (0.25 + 0.75 * go), LIT, sd, ra * (1.0 if bt < 0.22 else maxf(0.0, 1.0 - (bt - 0.22) / 0.35)), "shock")
	if bt < 0.3:
		# (its trailing edge: dust dragged behind the front)
		_front(x, y, r * (0.15 + 0.7 * go), DUSTS.slice(1), sd + 5, 0.5 * ra * (1.0 - bt / 0.3), "water")
	# (the shove: two scuffs ploughed in the floor behind each one thrown)
	for h: Dictionary in b["hits"]:
		if not h["struck"] or h["boss"]:
			continue
		var k := _thrown(b, h)
		var x0: float = h["x0"]
		var y0: float = h["y0"]
		var p := _now(h)
		if h["m"] == null:
			p = Vector2(x0 + float(h["dx"]) * float(h["far"]) * _ease(k), y0 + float(h["dy"]) * float(h["far"]) * _ease(k))
		var a0x := _wx(x0, y0)
		var a0y := _wy(x0, y0)
		var a1x := _wx(p.x, p.y)
		var a1y := _wy(p.x, p.y)
		var sl := maxf(1.0, sqrt((a1x - a0x) * (a1x - a0x) + (a1y - a0y) * (a1y - a0y)))
		var nx := -(a1y - a0y) / sl
		var ny := (a1x - a0x) / sl
		var al := (0.95 if bt < 0.55 else maxf(0.0, 1.0 - (bt - 0.55) / 0.5))
		for s in [-1.0, 1.0]:
			var ox: float = nx * 3.0 * s
			var oy: float = ny * 1.5 * s
			_ga(al)
			_fs(BONES[0])
			_line(a0x + ox, a0y + oy + 1.0, a1x + ox, a1y + oy + 1.0, 2)
			_fs(DUSTS[4])
			_line(a0x + ox, a0y + oy, a1x + ox, a1y + oy, 1)
		# (grit heaped at the front of the scuffs)
		_ga(al)
		_fs(DUSTS[5])
		_fill(_ri(a1x - 3), _ri(a1y - 1), 6, 2)


func _paint_air(b: Dictionary) -> void:
	var bt: float = b["t"]
	var x: float = b["x"]
	var y: float = b["y"]
	var sd: int = b["seed"]
	var cx := _wx(x, y)
	var cy := _wy(x, y) - 10.0
	# (the first blink: the dead one's body breaking open, jagged bone-white rays, no light left behind)
	if bt < 0.1:
		var k := bt / 0.1
		for i in 7:
			var ang := float(i) / 7.0 * TAU + _rh(sd, i + 70) * 0.5
			var ln := (8.0 + 8.0 * _rh(sd, i + 71)) * (0.5 + 0.5 * k)
			_ga(1.0 - k)
			_fs(BONES[5] if i % 2 == 0 else BONES[4])
			_line(cx + cos(ang) * ln * 0.3, cy + sin(ang) * ln * 0.3, cx + cos(ang) * ln, cy + sin(ang) * ln * 0.75, 2 if i % 3 == 0 else 1)
	# (the shove, on each it hits)
	for h: Dictionary in b["hits"]:
		var p := _now(h)
		var hx := _wx(p.x, p.y)
		var hy := _wy(p.x, p.y) - float(h["mid"])
		if not h["struck"]:
			# (shards on their way to it: a streak from the dead to it)
			var k := _c01(bt / maxf(0.02, float(h["at"])))
			var tx := cx + (hx - cx) * k
			var ty := cy + (hy - cy) * k
			var bx := cx + (hx - cx) * maxf(0.0, k - 0.45)
			var by := cy + (hy - cy) * maxf(0.0, k - 0.45)
			_ga(0.9)
			_fs(BONES[3])
			_line(bx, by, tx, ty, 1)
			_fs(BONES[5])
			_fill(_ri(tx) - 1, _ri(ty) - 1, 2, 2)
			continue
		var since: float = bt - float(h["at"])
		if since < 0.12:
			# (the shards strike: a white star of bone on its body)
			var k := since / 0.12
			_ga(1.0 - k)
			_fs(BONES[5])
			var s := 3.0 + 4.0 * k
			_line(hx - s, hy, hx + s, hy, 1)
			_line(hx, hy - s * 0.8, hx, hy + s * 0.8, 1)
			_fs(BONES[4])
			_line(hx - s * 0.6, hy - s * 0.5, hx + s * 0.6, hy + s * 0.5, 1)
			_line(hx - s * 0.6, hy + s * 0.5, hx + s * 0.6, hy - s * 0.5, 1)
			_fs(Color.WHITE)
			_fill(_ri(hx) - 1, _ri(hy) - 1, 3, 3)
		if not h["boss"] and since < THROW + 0.12:
			# (thrown: speed lines smeared after it, back toward the burst)
			var k := _c01(since / (THROW + 0.12))
			var wx := (float(h["dx"]) - float(h["dy"])) * 16.0
			var wy := (float(h["dx"]) + float(h["dy"])) * 8.0
			var wl := maxf(1.0, sqrt(wx * wx + wy * wy))
			wx /= wl
			wy /= wl
			for j in 4:
				var off := (float(j) - 1.5) * 4.0
				var ln := (10.0 + 6.0 * _rh(sd, j + 90)) * (1.0 - k)
				var sx := hx - wx * 5.0 - wy * off
				var sy := hy + 4.0 - wx * off * 0.5
				_ga(0.85 * (1.0 - k))
				_fs(BONES[4] if j % 2 == 0 else DUSTS[4])
				_line(sx, sy, sx - wx * ln, sy - wy * ln, 2 if j == 1 or j == 2 else 1)


## A bone: a splinter with its knuckle, a curved rib, or a chip; turning as it flies, lit from the upper left.
func _piece(p: Dictionary) -> void:
	var u: float = float(p["t"]) / float(p["life"])
	var al := 1.0 if u < 0.7 else (1.0 - u) / 0.3
	var sx := _wx(p["x"], p["y"])
	var sy := _wy(p["x"], p["y"]) - float(p["z"])
	var tone: int = p["tone"]
	_ga(al)
	match str(p["kind"]):
		"splinter":
			var a: float = p["a"]
			var hl: float = float(p["len"]) * 0.5
			var dx := cos(a) * hl
			var dy := sin(a) * hl * 0.7
			_fs(BONES[tone - 2])
			_line(sx - dx, sy - dy + 1.0, sx + dx, sy + dy + 1.0, 1)
			_fs(BONES[tone])
			_line(sx - dx, sy - dy, sx + dx, sy + dy, 1)
			# (its knuckle, the light on it)
			_fs(BONES[mini(5, tone + 1)])
			_fill(_ri(sx + dx) - 1, _ri(sy + dy) - 1, 2, 2)
			_fs(BONES[tone - 1])
			_fill(_ri(sx + dx), _ri(sy + dy), 1, 1)
		"long":
			# (a long bone: its shaft, a knuckle at each end, lit on its upper side)
			var a: float = p["a"]
			var hl: float = float(p["len"]) * 0.5
			var dx := cos(a) * hl
			var dy := sin(a) * hl * 0.7
			_fs(BONES[tone - 2])
			_line(sx - dx, sy - dy + 1.0, sx + dx, sy + dy + 1.0, 1)
			_fs(BONES[tone])
			_line(sx - dx, sy - dy, sx + dx, sy + dy, 1)
			for e: float in [-1.0, 1.0]:
				var kx := sx + dx * e
				var ky := sy + dy * e
				var nx := -sin(a) * 1.0
				var ny := cos(a) * 0.7
				_fs(BONES[tone - 1])
				_fill(_ri(kx + nx), _ri(ky + ny), 1, 1)
				_fs(BONES[mini(5, tone + 1)])
				_fill(_ri(kx - nx), _ri(ky - ny), 1, 1)
				_fill(_ri(kx), _ri(ky), 1, 1)
		"rib":
			var a: float = p["a"]
			var hl: float = float(p["len"]) * 0.5
			for i in 5:
				var v := float(i) / 4.0
				var bend := sin(v * PI) * hl * 0.45
				var px := sx + cos(a) * hl * (v * 2.0 - 1.0) - sin(a) * bend
				var py := sy + sin(a) * hl * 0.7 * (v * 2.0 - 1.0) + cos(a) * bend * 0.7
				_fs(BONES[tone - 2])
				_fill(_ri(px), _ri(py) + 1, 1, 1)
				_fs(BONES[tone] if i < 3 else BONES[tone - 1])
				_fill(_ri(px), _ri(py), 1, 1)
		_:
			_fs(BONES[tone])
			_fill(_ri(sx), _ri(sy), 2, 1)
			_fs(BONES[tone - 2])
			_fill(_ri(sx) + 1, _ri(sy) + 1, 1, 1)


func _shadow(p: Dictionary) -> void:
	var z: float = p["z"]
	if z <= 0.0:
		return
	var u: float = float(p["t"]) / float(p["life"])
	_ga(0.35 * (1.0 - u) * clampf(1.0 - z / 40.0, 0.2, 1.0))
	_fs(Color("#0a0808"))
	_fill(_ri(_wx(p["x"], p["y"])) - 1, _ri(_wy(p["x"], p["y"])), 3, 1)


## Dust: a billow rolling out and up, settling as it thins.
func _dust(d: Dictionary) -> void:
	var dt: float = d["t"]
	if dt < 0.0:
		return
	var u: float = dt / float(d["life"])
	var s: float = float(d["s"]) * (0.7 + 0.6 * u)
	_curl(_wx(d["x"], d["y"]), _wy(d["x"], d["y"]) - float(d["z"]), s, [DUSTS[2], DUSTS[3], DUSTS[4]], int(d["seed"]), 0.72 * (1.0 - u) * minf(1.0, dt / 0.05))
