## THE OSSUARY GOLEM'S SECOND BLOW, THE SKELETON HURL (docs/mockups/action_f4, his yes of 1 Nov 2026; the browser game's game/action_f4.ts, in his new
## pictures: src/art/golem_picked.ts, hauled.ts). GOLEM_HURL, OFF till the yes; `--golemhurl=1` for a run. Off, or with his old pictures on
## (act1/dead2.gd DEAD_ANEW off), he is as today: his one swing. On, his swing is still the same swing, as strong, as quick; beside it:
##   HE HAULS a whole skeleton up out of the floor by its neck (his fist closes on it at 0.44 s), swings it up and holds it out at his side from 1.08 s. THERE
##     HE TAKES HIS AIM, where the hero stands, or where his run is bringing him: the reach of the burst marked round it, filling in till it lands. He falls or is stopped: the mark goes.
##   LOOSED at 1.433 s, from his fist, cartwheeling, 0.34 s and 0.045 s a tile in the air, its shadow growing under it.
##   IT BURSTS: a hero within 2.25 tiles as it lands is struck, x1.25 of his blow. Its bones fly out all round. FIVE OF THEM FLY ON past the mark's edge
##     (to 3.4 tiles, spent at a wall): each strikes a hero it meets on its way, once, a share of the blow; one the burst has struck they leave alone.
##   HE STANDS WINDED, bent over, 1.07 s; the next one 5 s after at the soonest.
## Its marks are perils.gd's of kind "a1" named "golem:hurl" (marks.gd OWN), stepped and drawn here. `done`: 0 held, 1 in the air, 2 burst.
extends RefCounted

static var GOLEM_HURL := false

const MM := preload("res://scripts/monster_moves.gd")
const Dead2 := preload("res://scripts/act1/dead2.gd")
const Ink := preload("res://scripts/ink.gd")
const Iso := preload("res://scripts/iso.gd")
## (action_f4_fx.ts HURL, HURL_FROM: where it leaves his fist, tiles before him, tiles to his left, dots up; how high its middle is as it bursts)
const GRIP := 0.44
const AIM := 1.08
const FROM := [1.3059, -0.5364, 57.75]
const LAND := 16.0
const R := 2.25
const LONG := 1.8
const SPIN := 1.6
## (the fastest a hero runs, for the aim: a dash is not a run; how far off it may come down)
const MOST := 5.5
const FAR := 10.5
## THE BONES THAT FLY ON: how many, how far, how long on their way, how near one must come, their share of the blow, how high they still meet him (dots).
const ON := {"n": 5, "far": 3.4, "fly": 0.5, "near": 0.42, "dmg": 0.35, "high": 34.0}
## (hauled.ts PIECES, TURNS, LAID)
const PIECES := ["skull", "jaw", "chest", "pelvis", "armR", "foreL", "thighR", "thighL", "shinR", "footL", "rib", "joint"]
const TURNS := 8
const EACH := 12
## What he bursts into, and how large each is on the floor (its shadow, dots).
const BONES := [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 10, 11, 11, 4, 9]
const WIDE := [6, 4, 7, 6, 5, 6, 6, 6, 6, 4, 4, 2]
## (kit.ts PINK, BONE, INK; mkit.ts FLAME; new_mobs3.ts OSSUARY)
const PINKS := [Color("#7a1058"), Color("#e0287a"), Color("#ff7aa8")]
const DUST := [Color("#655a80"), Color("#9c92a6"), Color("#d6c9c0"), Color("#fff6e4")]
const DARK := Color("#0b0a11")
const FIRE := [Color("#ff4f8a"), Color("#ff8a5c"), Color("#ffe08a")]


## Made with his new pictures, the switch on: he has the two moves (monster.gd setup).
static func given(m) -> void:
	if GOLEM_HURL and str(m.kind) == "golem" and m.art != null and m.art.has("flung"):
		m._moves = MM.MOVES["golemHurl"]


## His wind-up run on from `t0` to `t1` (seconds into it): his fist closes on it; he takes his aim.
static func winding(m, hero, t0: float, t1: float) -> void:
	if t0 < GRIP and t1 >= GRIP:
		m.mgr.sfx.play("warden_bonesdeath", -4.0)
		m.mgr.sfx.play("marble_heave", -5.0)
	# (how the hero runs, over the last fifth of a second before the aim)
	if t0 < AIM - 0.2 and t1 >= AIM - 0.2:
		m.set_meta("hurl_was", [t1, hero.world])
	if t0 < AIM and t1 >= AIM and hero.alive:
		var P = m.mgr.perils
		var to := _ahead(P, m, hero, t1)
		var d: float = to.distance_to(m.world)
		P.list.append({"kind": "a1", "a1": "golem:hurl", "x": to.x, "y": to.y, "fx": m.face.x, "fy": m.face.y, "t": -9.0, "hit": 0.0, "dur": LONG,
			"dmg": m._roll() * float(m._moves[m._move]["dmg"]), "done": 0, "a": m.world.x, "b": m.world.y, "c": FROM[2], "d": d, "r": R * P.wide(m), "src": m, "by": m.blow(), "fig": m.art, "n": randi() % 1000})


## Where it will come down: on a hero who stands, where he stands; on one who runs, where his run will have brought him by then if he runs straight on (never
## through a wall, nor past the hurl's own reach): whoever sees the mark before him stops or turns.
static func _ahead(P, m, hero, now: float) -> Vector2:
	var was: Array = m.get_meta("hurl_was", [now, hero.world])
	var secs: float = now - float(was[0])
	var pace: Vector2 = ((hero.world - was[1]) / secs).limit_length(MOST) if secs > 0.02 else Vector2.ZERO
	var at: Vector2 = hero.world
	if pace.length() < 0.5:
		return at
	var goes := 0.0
	var step := 0.1 / pace.length()
	while goes < float(m._moves[m._move]["windup"]) - now + fly_of(at.distance_to(m.world)):
		var next := at + pace * step
		if not P._kb_open(next) or next.distance_to(m.world) > FAR:
			break
		at = next
		goes += step
	return at


static func fly_of(d: float) -> float:
	return 0.34 + 0.045 * d


static func arc_of(d: float) -> float:
	return 10.0 + 3.2 * d


## He lets go (his wind-up's end).
static func loose(m) -> void:
	for p in m.mgr.perils.list:
		if p["kind"] == "a1" and p["a1"] == "golem:hurl" and int(p["done"]) == 0 and p["src"] == m:
			# (from his fist as his picture holds it: one of four true sides, his left up the screen of it)
			var a: Vector2 = MM.picture_ahead(m.face)
			var from: Vector2 = m.world + a * FROM[0] + Vector2(a.y, -a.x) * FROM[1]
			p["done"] = 1
			p["a"] = from.x
			p["b"] = from.y
			p["fx"] = float(p["x"]) - from.x
			p["fy"] = float(p["y"]) - from.y
			p["t"] = -fly_of(p["d"])
	m.mgr.sfx.play("chief_throws", -4.0)


## Where it is in the air: over the floor (tiles), how high (dots), how far on its way.
static func at_of(p: Dictionary) -> Array:
	var fly := fly_of(p["d"])
	var u := clampf((float(p["t"]) + fly) / fly, 0.0, 1.0)
	return [Vector2(lerpf(p["a"], p["x"], u), lerpf(p["b"], p["y"], u)), lerpf(float(p["c"]), LAND, u) + 4.0 * arc_of(p["d"]) * u * (1.0 - u), u]


static func _h(a: float, b: float, s := 0.0) -> float:
	var v := sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453
	return v - floorf(v)


static func step(P, p: Dictionary, _dt: float) -> bool:
	var hero = P.hero
	var at := Vector2(p["x"], p["y"])
	match int(p["done"]):
		0:
			var m = p["src"]
			if m == null or not is_instance_valid(m) or m.dead or m.state != "windup" or m._move < 0 or m._move >= m._moves.size() or m._moves[m._move]["id"] != "hurl":
				return false
			p["t"] = -(maxf(0.0, m._t) + fly_of(p["d"])) - 0.0001
		1:
			if float(p["t"]) >= 0.0:
				p["done"] = 2
				P.sfx.play("nc_dead_burst", -2.0)
				P.sfx.play("bones_death", -5.0)
				hero.kick(4.0)
				var struck: bool = hero.alive and hero.world.distance_to(at) <= float(p["r"])
				_burst(P, p, at, struck)
				p["met"] = 1 if struck else 0
				if struck:
					P._hurt(p, p["dmg"], at)
		2:
			var t: float = p["t"]
			for b in p["bones"]:
				if not b["live"] or t > float(b["fly"]):
					continue
				var q := _bone_at(b, at, t)
				if hero.alive and float(q[1]) < float(ON["high"]) and hero.world.distance_to(q[0]) <= float(ON["near"]):
					b["live"] = false
					b["met"] = true
					P._hurt(p, float(p["dmg"]) * float(ON["dmg"]), q[0])
	return float(p["t"]) < float(p["dur"])


## Its bones: which way each flies, how far, how high, how it turns, when it crumbles.
static func _burst(P, p: Dictionary, at: Vector2, struck: bool) -> void:
	var s: float = p["n"]
	var out: Array = []
	var n := BONES.size()
	var grow: float = float(p["r"]) / R
	for i in n:
		var kind: int = BONES[i]
		var heavy: bool = kind in [0, 2, 3]
		# (every third a long bone that flies on; a ragged ring of them, another each time)
		var on: bool = i in [4, 11, 6, 15, 8].slice(0, int(ON["n"]))
		var a := (float(i * 7 % n) + 0.7 * _h(i, 1, s)) / n * TAU + s
		var far: float = (float(ON["far"]) * (0.88 + 0.12 * _h(i, 2, s)) if on else R * (0.4 + 0.18 * _h(i, 2, s) if heavy else 0.45 + 0.5 * _h(i, 2, s))) * grow
		var way := Vector2(cos(a), sin(a))
		# (spent at a wall)
		var got := 0.0
		while got < far and P._kb_open(at + way * (got + 0.25)):
			got += 0.1
		far = minf(far, got)
		out.append({"kind": kind, "way": way, "far": far, "fly": float(ON["fly"]) if on else 0.26 + 0.2 * _h(i, 4, s), "high": 5.0 + 5.0 * _h(i, 3, s) if on else 12.0 + 24.0 * _h(i, 3, s),
			"turn": (10.0 + 14.0 * _h(i, 5, s)) * (1.0 if _h(i, 6, s) > 0.5 else -1.0), "lay": int(_h(i, 7, s) * 4.0), "gone": 1.0 + 0.6 * _h(i, 8, s), "live": on and not struck})
	p["bones"] = out


## Where a bone is `t` seconds after the burst: over the floor, and how high its middle is (dots).
static func _bone_at(b: Dictionary, at: Vector2, t: float) -> Array:
	var u := clampf(t / float(b["fly"]), 0.0, 1.0)
	return [at + b["way"] * float(b["far"]) * (1.0 - 0.7 * (1.0 - u) * (1.0 - u) - 0.3 * (1.0 - u)), 14.0 * (1.0 - u) + 4.0 * float(b["high"]) * u * (1.0 - u)]


static func gone(_P, _p: Dictionary) -> void:
	pass


# --- its pictures ---

static func _own(P, p: Dictionary, key: String, list: String, i: int, at: Vector2, high: float, over := false) -> Sprite2D:
	var s = p.get(key)
	if s == null or not is_instance_valid(s):
		s = Sprite2D.new()
		s.centered = false
		s.material = Dead2.ink()
		if over:
			s.z_index = 1
		P.stands.add_child(s)
		p[key] = s
	var f: Dictionary = p["fig"].frame(1.0, 0.0, list, i)
	s.visible = true
	Ink.wear(s, f["tex"])
	s.scale = Vector2.ONE * float(f["scale"])
	s.position = Iso.to_screen(at.x, at.y)
	s.offset = f["offset"] - Vector2(0.0, high / float(f["scale"]))
	return s


static func stands(P, p: Dictionary) -> void:
	if P.stands == null:
		return
	var t: float = p["t"]
	if int(p["done"]) == 1:
		# (over whatever it flies over; to the left it turns the other way)
		var w := at_of(p)
		var n: int = p["fig"].count(0, "flung")
		var i := int((t + fly_of(p["d"])) * SPIN * n)
		if float(p["fx"]) - float(p["fy"]) < 0.0:
			i = -i
		_own(P, p, "fx_flung", "flung", posmod(i, n), w[0], w[1], true)
	elif int(p["done"]) == 2:
		var f = p.get("fx_flung")
		if f != null and is_instance_valid(f):
			f.visible = false
		var at := Vector2(p["x"], p["y"])
		for i in p["bones"].size():
			var b: Dictionary = p["bones"][i]
			var q := _bone_at(b, at, t)
			var down: bool = t >= float(b["fly"])
			var k: int = TURNS + int(b["lay"]) if down else posmod(int(t * float(b["turn"])) + i, TURNS)
			var s := _own(P, p, "fx_b%d" % i, "pieces", int(b["kind"]) * EACH + k, q[0], q[1])
			# (lying, each crumbles in its turn)
			s.modulate.a = 1.0 - clampf((t - float(b["gone"])) / 0.16, 0.0, 1.0)


static var _made := {}


## A picture made dot by dot when first wanted, and kept: its middle on the floor's point.
static func _made_of(key: String, half: Vector2i, paint: Callable) -> Texture2D:
	if not _made.has(key):
		var img := Image.create(half.x * 2, half.y * 2, false, Image.FORMAT_RGBA8)
		paint.call(func(x: float, y: float, c: Color):
			var X := roundi(x) + half.x
			var Y := roundi(y) + half.y
			if X >= 0 and Y >= 0 and X < half.x * 2 and Y < half.y * 2:
				img.set_pixel(X, Y, c))
		_made[key] = ImageTexture.create_from_image(img)
	return _made[key]


static func _lay(c: CanvasItem, tex: Texture2D, at: Vector2) -> void:
	c.draw_texture(tex, (Iso.to_screen(at.x, at.y) - tex.get_size() * 0.5).round())


static func _round(r: float, a: float) -> Vector2:
	return Iso.to_screen(cos(a) * r, sin(a) * r)


## THE MARK (action_f4_fx.ts burstPainted): dashes of the enemy's pink round the burst's reach, filling in as it comes; a fainter ring inside.
static func _mark(r: float, k: int) -> Texture2D:
	return _made_of("mark %.2f %d" % [r, k], Vector2i(ceili(r * 46.0) + 3, ceili(r * 23.0) + 3), func(dot: Callable):
		var u := k / 10.0
		var n := roundi(r * 120.0)
		for i in n:
			var dash := i % 6
			if dash >= 2 + roundi(3.0 * u):
				continue
			var a := float(i) / n * TAU + u * 0.4
			var q := _round(r, a)
			# (two dots strong and a dark one under them, so that it is seen on a lit floor on a phone)
			dot.call(q.x, q.y + 2, PINKS[0])
			dot.call(q.x, q.y + 1, PINKS[1])
			dot.call(q.x + 1, q.y + 1, PINKS[1])
			dot.call(q.x, q.y, PINKS[2] if u > 0.4 or dash == 1 else PINKS[1])
			if i % 3 == 0 and u > 0.3:
				var w := _round(r * 0.94, a)
				dot.call(w.x, w.y, PINKS[0]))


## ITS SHADOW: small and thin as it leaves his fist, broad and dark as it comes down.
static func _shadow(k: int) -> Texture2D:
	return _made_of("shadow %d" % k, Vector2i(42, 22), func(dot: Callable):
		const B := [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
		var u := k / 12.0
		var rx := 9.0 + 26.0 * u
		var ry := rx * 0.45
		for y in range(-ceili(ry), ceili(ry) + 1):
			for x in range(-ceili(rx), ceili(rx) + 1):
				var e := (x / rx) * (x / rx) + (y / ry) * (y / ry)
				if e <= 1.0 and B[(y & 3) * 4 + (x & 3)] / 16.0 < (0.3 + 0.62 * u) * (0.6 if e > 0.7 else 1.0):
					dot.call(x, y, DARK))


## THE BURST'S DUST ON THE FLOOR, `f` thirtieths of a second in: out to the reach in a fifth of a second, the enemy's pink on its edge; the scuff.
static func _dust(r: float, f: int) -> Texture2D:
	return _made_of("dust %.2f %d" % [r, f], Vector2i(ceili(r * 46.0) + 3, ceili(r * 23.0) + 3), func(dot: Callable):
		var t := f / 30.0
		var fade := 1.0 - clampf((t - 0.8) / 0.6, 0.0, 1.0)
		for y in range(-5, 6):
			for x in range(-11, 12):
				if (x / 11.0) * (x / 11.0) + (y / 5.0) * (y / 5.0) < 0.6 and _h(x, y, 919) < fade * 0.7:
					dot.call(x, y, DARK)
		var reach := r * (1.0 - pow(1.0 - clampf(t / 0.2, 0.0, 1.0), 3.0))
		var left := 1.0 - clampf((t - 0.2) / 0.3, 0.0, 1.0)
		if left <= 0.0:
			return
		var n := roundi(r * 90.0)
		for i in n:
			var a := float(i) / n * TAU
			for b in [3, 2, 1, 0]:
				var w: float = reach - 0.34 * r * (b / 4.0) * (0.6 + 0.4 * _h(i, b, 921))
				if w >= 0.2 and _h(i, b + f * 7, 923) <= left * (1.0 - b * 0.2):
					var q := _round(w, a)
					dot.call(q.x, q.y, DUST[2] if b == 0 else DUST[1])
					if b < 2:
						dot.call(q.x, q.y + 1, DUST[0])
			if t <= 0.28 and i % 2 == 0:
				var e := _round(reach, a)
				dot.call(e.x, e.y, PINKS[2]))


## WHAT STANDS OVER IT: the flash; the cloud of bone dust, settling; chips; the golem's own pink embers going up.
static func _cloud(f: int) -> Texture2D:
	return _made_of("cloud %d" % f, Vector2i(110, 80), func(dot: Callable):
		var t := f / 30.0
		var settle := 1.0 - clampf((t - 0.1) / 0.8, 0.0, 1.0)
		# (puffs of it, whole at first, coming apart as they settle; the furthest off laid first)
		var puffs := range(40)
		puffs.sort_custom(func(x, y): return sin(_h(x, 1, 927) * TAU) + cos(_h(x, 1, 927) * TAU) < sin(_h(y, 1, 927) * TAU) + cos(_h(y, 1, 927) * TAU))
		for i in puffs:
			var a := _h(i, 1, 927) * TAU
			var q := _round((0.05 + 0.62 * _h(i, 2, 927)) * R * minf(1.0, 0.35 + t / 0.22), a) - Vector2(0, 4.0 + 16.0 * _h(i, 3, 927) * minf(1.0, 0.3 + t * 2.5))
			var big := (3.0 + 6.0 * _h(i, 4, 927) * (1.15 - 0.75 * _h(i, 2, 927))) * minf(1.0, 0.55 + t / 0.12) * (0.45 + 0.55 * settle)
			for y in range(-ceili(big), ceili(big) + 1):
				for x in range(-ceili(big), ceili(big) + 1):
					if x * x + y * y <= big * big + 0.3 and _h(x + i * 13, y, 5) < 1.25 * settle:
						dot.call(q.x + x, q.y + y, DUST[2] if y < -big * 0.3 else (DUST[1] if y < big * 0.4 else DUST[0]))
		for i in 30:
			var life := 0.3 + 0.25 * _h(i, 1, 925)
			if t < life:
				var u := t / life
				var q := _round(R * (0.3 + 0.7 * _h(i, 3, 925)) * u, float(i) / 30.0 * TAU + _h(i, 2, 925)) - Vector2(0, (18.0 + 26.0 * _h(i, 4, 925)) * 4.0 * u * (1.0 - u) + 4.0 * (1.0 - u))
				dot.call(q.x, q.y, DUST[3])
				dot.call(q.x + 1, q.y, DUST[2])
		for i in 14:
			var life := 0.4 + 0.35 * _h(i, 1, 929)
			if t < life:
				var u := t / life
				var x := (_h(i, 2, 929) - 0.5) * 34.0
				dot.call(x, -6.0 - u * (16.0 + 22.0 * _h(i, 3, 929)), FIRE[1] if u < 0.5 else FIRE[0])
		if t < 0.1:
			var k := 1.0 - t / 0.1
			var L := 14.0 + 20.0 * k
			for d in [Vector2(1, 0), Vector2(-1, 0), Vector2(0.5, -1), Vector2(-0.5, -1), Vector2(0.85, -0.5), Vector2(-0.85, -0.5), Vector2(0, -1), Vector2(0.8, 0.4), Vector2(-0.8, 0.4)]:
				for i in int(L):
					var c: Color = DUST[3] if i < L * 0.35 else (FIRE[2] if i < L * 0.7 else PINKS[2])
					dot.call(d.x * i, -8.0 + d.y * i * 0.9, c)
					if i < L * 0.5:
						dot.call(d.x * i, -7.0 + d.y * i * 0.9, c)
			var w := 4.0 + 4.0 * k
			for y in range(-int(w), int(w) + 1):
				for x in range(-int(w), int(w) + 1):
					if x * x + y * y <= w * w:
						dot.call(x, y - 8, DUST[3]))


static func draw(P, p: Dictionary) -> void:
	var t: float = p["t"]
	var at := Vector2(p["x"], p["y"])
	if int(p["done"]) < 2:
		var whole := 1.433 - AIM + fly_of(p["d"])
		_lay(P, _mark(p["r"], clampi(int((1.0 + t / whole) * 10.0), 0, 10)), at)
		if int(p["done"]) == 1:
			var w := at_of(p)
			_lay(P, _shadow(roundi(float(w[2]) * 12.0)), w[0])
		return
	var f := int(t * 30.0)
	if f < 42:
		_lay(P, _dust(p["r"], f if f < 15 else (15 if f < 24 else f / 3 * 3)), at)
	for b in p["bones"]:
		if t < float(b["fly"]):
			var q := _bone_at(b, at, t)
			var o := Iso.to_screen(q[0].x, q[0].y).round()
			var w: int = WIDE[int(b["kind"])]
			P.draw_rect(Rect2(o.x - w, o.y - 1, w * 2, 2), Color(DARK, 0.5))
			P.draw_rect(Rect2(o.x - w + 2, o.y - 2, w * 2 - 4, 4), Color(DARK, 0.4))


static func air(_P, c: CanvasItem, p: Dictionary) -> void:
	if int(p["done"]) == 2 and float(p["t"]) < 0.9:
		_lay(c, _cloud(int(float(p["t"]) * 30.0)), Vector2(p["x"], p["y"]))


static func spots(P, p: Dictionary) -> void:
	var at := Vector2(p["x"], p["y"])
	if int(p["done"]) == 1:
		var w := at_of(p)
		P.look.spot(P._px(w[0]) + Vector2(0, -float(w[1]) * 0.5), 26.0, 0.5)
	if int(p["done"]) < 2:
		P.look.spot(P._px(at), 40.0, 0.3)
	elif float(p["t"]) < 0.5:
		P.look.spot(P._px(at) + Vector2(0, -8), 60.0, 0.7 * (1.0 - float(p["t"]) / 0.5))
