## WHAT THE CENSOR'S OWN FIGHT LAYS, THROWS AND CARRIES (act2/censor_fight.gd; CENSOR_ANEW, off): perils.gd's marks of kind "a1" (act1/marks.gd hands them here).
##   cens:stroke   a bar of ink: WHERE IT WILL FALL ink beads out of the stone and creeps together, pink at its edges, gold at the last; struck, it runs out
##                 from the brush; it lies wet, slows, bites after 1.5 s; where the day lies it dries; at its end it soaks into the stone. With a word in
##                 it: Fire burns on it, Frost grows on it, Lightning runs in it, Poison boils in it; any other word gives it its colour.
##   cens:thread   the thread of ink that takes a word, after the hero.
##   cens:sign     a word on its way, to the brush or home, in its own colour.
##   cens:held     the word in his brush: its sign and its light; bright while it can be knocked loose.
##   cens:hall     what there is of light in his hall, and what it falls on (act2/censor_light.gd): the day's shafts as he strikes at them, the faces' eyes and
##                 their beams, the hero's own light in the dark.
##   cens:shaft    his stroke through a shaft, up over the rows.      cens:hush, cens:flood   the wave of each; the flood lies after it.
##   cens:bar      the stroke across his own mask.     cens:burst     where he goes, or is there again.     cens:drawn    all the ink of the hall to him.
##   cens:end      every face's beam in him; he comes off in flakes.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const A1 := preload("res://scripts/act1/act1.gd")
const CE := preload("res://scripts/act2/censor.gd")
const New := preload("res://scripts/act2/censor_anew_marks.gd")
const Anew := preload("res://scripts/censor_anew.gd")
const Word := preload("res://scripts/act2/censor_word.gd")
const Light := preload("res://scripts/act2/censor_light.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const HUD := preload("res://assets/hud/hud.png")
const RUN := 0.13
const DRIES := 0.35
## (a stroke is looked at in cells, so many along it and so many across: where the day lies is told for each)
const SEG := 50
const BAND := 7
const SLOW := 0.35
## (how long the thread takes to be wound in: as long as the word takes to the brush, censor_fight.gd caught)
const REEL := 0.62
const FIRE := [Color("#a82810"), Color("#e05018"), Color("#ff8a2a"), Color("#ffc24a"), Color("#fff0a0")]
const ICE := [Color("#1c3a86"), Color("#2e6cc8"), Color("#58a8f0"), Color("#b0e0ff"), Color("#ffffff")]
const BOLT := [Color("#6a5a10"), Color("#c8b020"), Color("#fff060"), Color("#ffffd0")]
const BANE := [Color("#3a4a08"), Color("#6a8410"), Color("#b4cc24"), Color("#e4f47c")]
static var _bit := -9.0


static func gone(_P, _p: Dictionary) -> void:
	pass


static func _h(i: int, j: int) -> float:
	return fposmod(sin(float(i) * 127.1 + float(j) * 311.7 + 74.7) * 43758.5453, 1.0)


static func _here(p: Dictionary) -> bool:
	var s = p.get("src")
	return s != null and is_instance_valid(s)


## Whether the day lies at `w` (the hall of marble faces': solid_place.gd at_floor; in a hall without it, nowhere).
static func day_at(P, w: Vector2) -> bool:
	var main = P.hero.monsters.main if P.hero.monsters != null else null
	var place = main.get("prison_anew") if main != null else null
	return place != null and is_instance_valid(place) and place.has_method("at_floor") and place.at_floor(w).r > 0.5


## Whether his ink is dry at `w`: the day lies there, or a face looks there.
static func dry_at(P, p: Dictionary, w: Vector2, more := 0.0) -> bool:
	return day_at(P, w) or (_here(p) and p["src"].h2 != null and p["src"].h2.get("light") != null and p["src"].h2.light.lit(w, more))


# --- stepped ---

static func step(P, p: Dictionary, dt: float) -> bool:
	var t: float = p["t"]
	var hero = P.hero
	match str(p["a1"]):
		"cens:stroke":
			return _stroke_step(P, p, t)
		"cens:thread":
			if not _here(p) or p["src"].dead or int(p["done"]) == 1:
				return int(p["done"]) == 1 and t < float(p["end"]) + REEL
			var at := Vector2(p["x"], p["y"])
			var to: Vector2 = hero.world - at
			# (it bends after him, but not without end: a roll at the last moment and it is past)
			var f := Vector2(p["fx"], p["fy"])
			f = f.rotated(clampf(f.angle_to(to), -3.4 * dt, 3.4 * dt)).normalized()
			at += f * 12.0 * dt
			p["fx"] = f.x
			p["fy"] = f.y
			p["x"] = at.x
			p["y"] = at.y
			if to.length() < 0.55:
				if A1.open_to(hero):
					if p["src"].h2.caught(p["src"], hero):
						p["caught"] = 1
				p["done"] = 1
				p["end"] = t
			elif t > 0.75 or not A1.is_open(p["src"], at):
				p["done"] = 1
				p["end"] = t
			return true
		"cens:hall":
			return _here(p) and not p["src"].dead
		"cens:hush":
			return _hush_step(P, p, t)
		"cens:flood":
			return _flood_step(P, p, t)
		"cens:held":
			if not _here(p):
				return false
			return p["src"].h2 != null and p["src"].h2.get("held") != null and not p["src"].dead
	return t < float(p["dur"])


## THE HUSH'S WAVE: as it passes the hero his words go dark; not in the lee of a bust. The grey stays behind it as long as they are dark, and goes.
const HUSH_RUNS := 9.5
static func _hush_step(P, p: Dictionary, t: float) -> bool:
	if not _here(p) or p["src"].dead or p["src"].h2.get("light") == null:
		return false
	var hero = P.hero
	var c := Vector2(p["x"], p["y"])
	var R := minf(float(p["a"]), HUSH_RUNS * t)
	if int(p["done"]) == 0 and (hero.world.distance_to(c) <= R or R >= float(p["a"])):
		p["done"] = 1
		p["lee"] = Light.lee(c, hero.world)
		if hero.alive and not p["lee"]:
			hero.hush()
			p["dark"] = 1
			A1.word(p["src"], hero, "Hushed", Color("#9890b4"))
	if not p.has("ends") and int(p["done"]) == 1 and R >= float(p["a"]) and (not p.has("dark") or hero.hush_t <= 0.0) and t > 3.4:
		p["ends"] = t
	var k := 1.0 - clampf((t - float(p["ends"])) / 0.8, 0.0, 1.0) if p.has("ends") else 1.0
	p["src"].h2.light.grey = {"at": c, "r": R, "k": k} if k > 0.0 else {}
	return k > 0.0


## THE FLOOD: a wave out to every wall; whoever it reaches is struck, but for where a face or the day looks on; then it lies, slows and bites, and drains.
const FLOOD_RUNS := 8.5
const FLOOD_DRAINS := 0.8
static func _flood_step(P, p: Dictionary, t: float) -> bool:
	if not _here(p) or p["src"].dead or p["src"].h2.get("light") == null:
		return false
	var hero = P.hero
	var c := Vector2(p["x"], p["y"])
	var d: float = hero.world.distance_to(c)
	var R := minf(float(p["a"]), 0.6 + FLOOD_RUNS * t)
	var dry := dry_at(P, p, hero.world, 0.25)
	if int(p["done"]) == 0 and (d <= R or R >= float(p["a"])):
		p["done"] = 1
		if not dry and A1.open_to(hero):
			P._hurt(p, p["dmg"], c)
			hero.kick(4.0)
	var k := clampf((float(p["dur"]) - t) / FLOOD_DRAINS, 0.0, 1.0)
	p["src"].h2.light.flood = {"at": c, "r": R, "k": k}
	if t >= float(p["dur"]):
		p["src"].h2.light.flood = {}
		return false
	if d < R and k > 0.6 and not dry:
		hero.chill_k = maxf(hero.chill_k if hero.chill_t > 0.0 else 0.0, SLOW)
		hero.chill_t = maxf(hero.chill_t, 0.25)
		p["in"] = float(p.get("in", 0.0)) + 1.0 / 60.0
		if _bit > P._clock:
			_bit = -9.0
		if t - d / FLOOD_RUNS >= CE.BITES and hero.alive and P._clock - _bit >= 0.6:
			_bit = P._clock
			P._hurt(p, p["tick"], hero.world, "", true)
	return true


static func _stroke_step(P, p: Dictionary, t: float) -> bool:
	var hero = P.hero
	var dur: float = p["dur"]
	if dur < 0.0:
		return false
	if t < 0.0:
		return _here(p) and not p["src"].dead
	var o := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	var long: float = p["a"]
	var r := A1.from_figure(o, f, 1, hero.world)
	if int(p["done"]) == 0:
		p["done"] = 1
		p["day"] = []
		var side := Vector2(f.y, -f.x) * float(p["w"])
		for i in SEG * BAND:
			p["day"].append(dry_at(P, p, o + f * long * (i % SEG + 0.5) / SEG + side * (1.0 - 2.0 * (i / SEG + 0.5) / BAND)))
		if r.x > -0.5 and r.x < long + 0.2 and absf(r.y) < float(p["w"]) + A1.HERO_R * 0.5 and A1.open_to(hero):
			P._hurt(p, p["dmg"], o)
	# (a face that opens its eyes, or turns them, dries more of it: looked at three times a second)
	elif _here(p) and p["src"].h2 != null and p["src"].h2.get("light") != null and not p["src"].h2.light.beams.is_empty() and t > float(p.get("looked", 0.0)) + 0.33:
		p["looked"] = t
		var L = p["src"].h2.light
		var side := Vector2(f.y, -f.x) * float(p["w"])
		for i in SEG * BAND:
			if not p["day"][i] and L.lit(o + f * long * (i % SEG + 0.5) / SEG + side * (1.0 - 2.0 * (i / SEG + 0.5) / BAND)):
				p["day"][i] = true
	if p.has("soak"):
		return t < float(p["soak"]) + New.SOAK
	if t > dur - New.SOAK:
		return t < dur
	# (who stands in it where it is wet)
	if r.x > 0.0 and r.x < long and absf(r.y) < float(p["w"]) and not (t > DRIES and p["day"][clampi(int(r.x / long * SEG), 0, SEG - 1) + SEG * clampi(int((1.0 - r.y / float(p["w"])) * 0.5 * BAND), 0, BAND - 1)]):
		hero.chill_k = maxf(hero.chill_k if hero.chill_t > 0.0 else 0.0, SLOW)
		hero.chill_t = maxf(hero.chill_t, 0.25)
		if _bit > P._clock:
			_bit = -9.0
		if t >= CE.BITES and hero.alive and P._clock - _bit >= 0.5:
			_bit = P._clock
			P._hurt(p, p["tick"], hero.world, "", true)
	return true


static func stands(_P, _p: Dictionary) -> void:
	pass


# --- on the floor ---

static func draw(P, p: Dictionary) -> void:
	match str(p["a1"]):
		"cens:hall":
			var L = p["src"].h2.light
			if L.dark > 0.0 and P.hero.alive:
				# (the brightest thing in the hall is he)
				_glow_at(P, New._at(P.hero.world), 210.0, Color("#2c9cb4"), 0.34 * L.dark, 0.5)
				_glow_at(P, New._at(P.hero.world), 96.0, Color("#7fe6f0"), 0.2 * L.dark, 0.5)
			return
		"cens:drawn":
			_drawn(P, p)
			return
		"cens:burst":
			_pool(P, p)
			return
	if str(p["a1"]) != "cens:stroke":
		return
	var t: float = p["t"]
	var o := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	var long: float = p["a"]
	var half: float = p["w"]
	if t < 0.0:
		var k := clampf(1.0 + t / 0.65, 0.0, 1.0)
		_beads(P, p, o, f, long, half, k)
		if t > -RUN:
			New._stroke(P, p, 0, o, f, long, half, minf(0.99, 1.0 + t / RUN))
		return
	var fade := New._left_of(p, t, float(p["dur"]))
	if fade <= 0.0:
		return
	var day: Array = p.get("day", [])
	if day.has(true) and t > 0.05:
		_dried(P, p, o, f, long, half, t, day, fade)
	else:
		New._stroke(P, p, 0, o, f, long, half, 1.0, fade)
	if t < 0.5 and fade >= 1.0:
		var w := Vector2(f.y, -f.x) * (1.0 if int(p["no"]) % 2 == 0 else -1.0)
		New._thrown(P, o + w * half, o + f * long * 0.45 + w * half, w, t / 0.5, 36.0, int(p["no"]) % 97)
		New._thrown(P, o + f * long * 0.45 + w * half, o + f * long * 0.9 + w * half, w, t / 0.4, 18.0, int(p["no"]) % 89)
	if str(p["word"]) != "" and fade > 0.0:
		_worded(P, p, o, f, long, half, t, fade)


## Where the day lies on it it dries: cell by cell, so that the light's own shape is left in it.
static func _dried(P, p: Dictionary, o: Vector2, f: Vector2, long: float, half: float, t: float, day: Array, fade := 1.0) -> void:
	var row := int(absf(o.x * 3.0 + o.y * 5.0)) % 4
	var k := clampf((t - 0.05) / (DRIES - 0.05), 0.0, 1.0)
	New._straight(P, o, f, long, half * 1.25, 0.0, 1.0, New.DRY + row % 2, Color(1, 1, 1, 0.8 * k * New._e(0.0, 0.6, fade)))
	# (as New._straight lies: the picture's upper side is the one away from us)
	var side := Vector2(f.y, -f.x) * half * New.ROOM
	var flip := side.x + side.y > 0.0
	for b in BAND:
		# (this band's edges across the picture, 0 to 1; its rows with the drops beside the stroke go with the outer ones)
		var v0 := 0.0 if b == 0 else 0.5 + (float(b) / BAND - 0.5) / New.ROOM
		var v1 := 1.0 if b == BAND - 1 else 0.5 + (float(b + 1) / BAND - 0.5) / New.ROOM
		var i := 0
		while i < SEG:
			var j := i
			while j < SEG and day[j + SEG * b] == day[i + SEG * b]:
				j += 1
			var lit: bool = day[i + SEG * b]
			if not lit or k < 1.0:
				var u0 := float(i) / SEG
				var u1 := float(j) / SEG
				var a := o + f * long * u0
				var c := o + f * long * u1
				# (cells are numbered from his left across: -side to side)
				var s0 := side * (1.0 - 2.0 * v0)
				var s1 := side * (1.0 - 2.0 * v1)
				for w in ([New.WET + row] if lit else [New.WET + row, New.LIGHT + row]):
					_cell(P, a + s0, c + s0, c + s1, a + s1, u0, u1, 1.0 - v0 if flip else v0, 1.0 - v1 if flip else v1, w, Color(1, 1, 1, (1.0 - k if lit else 1.0) * New._e(0.35, 1.0, fade)))
			i = j
	# (it goes off as steam)
	if t < 1.4:
		for n in 34:
			var c0 := int(_h(n, int(p["no"]) % 61) * SEG * BAND) % (SEG * BAND)
			if not day[c0]:
				continue
			var life := fposmod(t * 1.3 + _h(n, 7), 1.0)
			var q := New._at(o + f * long * (c0 % SEG + 0.5) / SEG + side / New.ROOM * (1.0 - 2.0 * (c0 / SEG + 0.5) / BAND), 4.0 + 30.0 * life)
			P.draw_line(q, q + Vector2(3.0 * sin(life * 7.0 + n), -9.0), Color(0.93, 0.93, 0.9, 0.4 * (1.0 - life) * (1.4 - t)), 2.0)


static func _cell(P, a: Vector2, b: Vector2, c: Vector2, d: Vector2, u0: float, u1: float, v0: float, v1: float, row: int, col: Color) -> void:
	var y0 := (row + 0.01 + 0.98 * v0) / New.ROWS
	var y1 := (row + 0.01 + 0.98 * v1) / New.ROWS
	var A := New._at(a)
	var B := New._at(b)
	var C := New._at(c)
	var D := New._at(d)
	P.draw_primitive(PackedVector2Array([A, B, C]), PackedColorArray([col, col, col]), PackedVector2Array([Vector2(u0, y0), Vector2(u1, y0), Vector2(u1, y1)]), New.INK)
	P.draw_primitive(PackedVector2Array([A, C, D]), PackedColorArray([col, col, col]), PackedVector2Array([Vector2(u0, y0), Vector2(u1, y1), Vector2(u0, y1)]), New.INK)


## Ink out of the stone: beads, few and small, then more, then running together; those at the edge burn.
static func _beads(P, p: Dictionary, o: Vector2, f: Vector2, long: float, half: float, k: float) -> void:
	var side := Vector2(f.y, -f.x)
	New._straight(P, o, f, long, half * 0.95, 0.0, 1.0, New.DRY, Color(1, 1, 1, 0.55 * k))
	var c := New.PINK.lerp(New.GOLD, smoothstep(0.65, 1.0, k))
	if str(p["word"]) != "":
		c = c.lerp(Word.colour(p["word"]), 0.35)
	var s := int(p["no"]) % 211
	var n := int(15.0 * long)
	for pass_no in 2:
		for i in n:
			var comes := 0.7 * _h(i, s)
			if k < comes:
				continue
			var g := clampf((k - comes) / 0.3, 0.0, 1.0)
			var v := _h(i, s + 1) * 2.0 - 1.0
			# (at the edges more of them, in a row: so that its breadth is read)
			if i % 3 == 0:
				v = signf(v) * (0.9 + 0.1 * absf(v))
			var r := (1.6 + 5.0 * pow(_h(i, s + 2), 2.0) * (0.5 + 0.7 * k)) * (0.3 + 0.7 * g)
			var q := New._at(o + f * long * (0.01 + 0.98 * _h(i, s + 3)) + side * half * v)
			var edge := absf(v) > 0.82
			P.draw_set_transform(q.round(), 0.0, Vector2(1.7, 0.85))
			if pass_no == 0:
				if edge:
					P.draw_circle(Vector2.ZERO, r + 1.3, c)
			else:
				P.draw_circle(Vector2.ZERO, r, New.DEEP)
				if r > 3.4:
					P.draw_rect(Rect2(-r * 0.5, -r * 0.6, r * 0.6, 1.4), New.LIT)
	P.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


# --- a word in it ---

static func _glow_at(c: CanvasItem, q: Vector2, r: float, col: Color, a: float, flat := 0.6) -> void:
	c.draw_texture_rect(Glow.tex(), Rect2(q - Vector2(r, r * flat), Vector2(r * 2.0, r * 2.0 * flat)), false, Color(col, a))


static func _worded(P, p: Dictionary, o: Vector2, f: Vector2, long: float, half: float, t: float, fade: float) -> void:
	var side := Vector2(f.y, -f.x)
	var s := int(p["no"]) % 199
	# (the whole of it for as long as it is hot, then lower)
	var hot := fade * (1.0 if t < 1.6 else lerpf(1.0, 0.45, clampf((t - 1.6) / 2.0, 0.0, 1.0))) * smoothstep(-0.02, 0.12, t)
	var col := Word.colour(p["word"])
	var L := 5
	for i in L:
		_glow_at(P, New._at(o + f * long * (i + 0.5) / L), 58.0, col, 0.24 * hot)
	var flick := floori(t * 15.0)
	match str(p["el"]):
		"fire":
			var n := int(long * 9.0)
			for i in n:
				# (back to front, so that the near ones stand before the far)
				var v := 1.0 - 2.0 * (i + 0.5) / n
				var u := _h(i, s)
				var lean := 1.0 if side.x + side.y > 0.0 else -1.0
				var q := New._at(o + f * long * (0.03 + 0.92 * u) + side * half * -v * lean * 0.85)
				var h := (9.0 + 24.0 * _h(i, s + 4)) * hot * (0.7 + 0.5 * _h(i, flick + s))
				var w := 3.0 + 4.0 * _h(i, s + 5)
				var sway := 6.0 * (_h(i, flick + 31) - 0.5)
				for q2 in [[1, 1.0], [2, 0.74], [3, 0.48], [4, 0.24]]:
					var m: float = q2[1]
					New._tri(P, q - Vector2(w * m, 0), q + Vector2(w * m, 0), q + Vector2(sway * m, -h * m), FIRE[q2[0]])
		"frost":
			New._straight(P, o, f, long, half * 0.95, 0.0, 1.0, New.DRY + 1, Color(3.6, 4.6, 5.4, 0.85 * hot))
			var n := int(long * 8.0)
			for i in n:
				var v := 1.0 - 2.0 * (i + 0.5) / n
				var lean := 1.0 if side.x + side.y > 0.0 else -1.0
				var q := New._at(o + f * long * (0.03 + 0.92 * _h(i, s)) + side * half * -v * lean * 0.95)
				var grow := clampf((t - 0.25 * _h(i, s + 1)) / 0.16, 0.0, 1.0)
				var h := (10.0 + 30.0 * pow(_h(i, s + 4), 2.0)) * grow * (0.5 + 0.5 * hot)
				var w := 3.0 + 4.5 * _h(i, s + 5)
				var tip := q + Vector2(12.0 * (_h(i, s + 6) - 0.5), -h)
				New._tri(P, q - Vector2(w, 0), q + Vector2(w * 0.2, 1), tip, ICE[3])
				New._tri(P, q + Vector2(w * 0.2, 1), q + Vector2(w, 0), tip, ICE[1])
				if i % 3 == 0:
					P.draw_line(q - Vector2(w * 0.5, 0), tip, Color(ICE[4], fade), 1.0)
		"lightning":
			for b in 3:
				if _h(b, flick + s) < 0.3:
					continue
				var was := New._at(o + side * half * (_h(b, flick) - 0.5))
				for i in range(1, 13):
					var q := New._at(o + f * long * i / 12.0 + side * half * 1.5 * (_h(i + b * 17, flick + s) - 0.5), 5.0 * _h(i, flick + b))
					P.draw_line(was, q, Color(BOLT[2], 0.9 * hot), 4.0 if b == 0 else 2.0)
					if b == 0:
						P.draw_line(was, q, Color(BOLT[3], hot), 2.0)
					was = q
		"poison":
			for i in int(long * 7.0):
				var life := fposmod(t * (0.6 + 0.5 * _h(i, s + 2)) + _h(i, s + 3), 1.0)
				var q := New._at(o + f * long * _h(i, s) + side * half * 1.7 * (_h(i, s + 1) - 0.5))
				var r := (2.0 + 4.0 * _h(i, s + 4)) * sin(life * PI) * (0.5 + 0.5 * hot)
				if life < 0.8:
					P.draw_circle(q, r + 1.0, BANE[1])
					P.draw_circle(q - Vector2(0, 1), r * 0.8, BANE[2])
					P.draw_rect(Rect2(q - Vector2(r * 0.4, r * 0.6), Vector2(2, 2)), BANE[3])
				if i % 3 == 0:
					_glow_at(P, q - Vector2(0, 26.0 * life), 16.0, BANE[2], 0.16 * (1.0 - life) * hot, 1.0)
		_:
			# (its own colour runs in its edges, and goes up off it)
			for sd in [-1.0, 1.0]:
				for i in 11:
					var a := New._at(o + f * long * (0.03 + 0.085 * i) + side * half * sd * (0.86 + 0.1 * _h(i, s)))
					var b := New._at(o + f * long * (0.03 + 0.085 * (i + 0.7)) + side * half * sd * (0.86 + 0.1 * _h(i + 1, s)))
					P.draw_line(a, b, Color(col, (0.5 + 0.5 * sin(t * 6.0 + i)) * hot), 2.0)
			for i in 14:
				var life := fposmod(t * 0.8 + _h(i, s + 3), 1.0)
				var q := New._at(o + f * long * _h(i, s) + side * half * (_h(i, s + 1) * 2.0 - 1.0), 40.0 * life).round()
				P.draw_rect(Rect2(q, Vector2(2, 2 + 2 * int(life < 0.5))), Color(col, (1.0 - life) * hot))


# --- in the air ---

static func _sign(c: CanvasItem, w: String, q: Vector2, big: float, lit := 1.0) -> void:
	var col := Word.colour(w)
	_glow_at(c, q, 34.0 * big, col, 0.55 * lit, 1.0)
	_glow_at(c, q, 17.0 * big, Color.WHITE.lerp(col, 0.5), 0.5 * lit, 1.0)
	var r := Word.sign_of(w)
	if r.size.x > 0.0:
		var sz := r.size * big
		c.draw_texture_rect_region(HUD, Rect2((q - sz / 2.0).round(), sz), r, Color(1, 1, 1, 0.55 + 0.45 * lit))
	else:
		c.draw_rect(Rect2((q - Vector2(5, 5) * big).round(), Vector2(10, 10) * big), col)


static func air(P, c: CanvasItem, p: Dictionary) -> void:
	var t: float = p["t"]
	match str(p["a1"]):
		"cens:hall":
			_hall_air(P, c, p)
		"cens:shaft":
			_shaft_cut(c, p, t)
		"cens:bar":
			if _here(p):
				var at := New._at(p["src"].world) + Vector2(0, -124.0)
				var k := clampf((t) / 0.16, 0.0, 1.0)
				var gone := clampf((t - 0.35) / 0.4, 0.0, 1.0)
				_brushed(c, at + Vector2(-58, 9 + 60.0 * gone * gone), at + Vector2(58, -7 + 60.0 * gone * gone), 11.0 * (1.0 - 0.5 * gone), k, 0.02, Color(1, 1, 1, 1.0 - gone), 1)
		"cens:burst":
			_burst(c, New._at(Vector2(p["x"], p["y"])), t)
		"cens:hush":
			_crest(P, c, p, minf(float(p["a"]), HUSH_RUNS * t), 24.0, 1.0 - clampf((HUSH_RUNS * t - float(p["a"])) / 3.0, 0.0, 1.0), true)
		"cens:flood":
			_crest(P, c, p, minf(float(p["a"]), 0.6 + FLOOD_RUNS * t), 78.0, 1.0 - clampf((0.6 + FLOOD_RUNS * t - float(p["a"])) / 3.0, 0.0, 1.0), false)
		"cens:end":
			_end_air(P, c, p, t)
		"cens:thread":
			# (from the point of his brush to its own head; it has him, and it is wound in again, the word at the end of it)
			if not _here(p):
				return
			var from := New._at(p["src"].world) + Anew.brush(p["src"])
			var head := New._at(Vector2(p["x"], p["y"]), 44.0)
			var tight := 0.0
			if int(p["done"]) == 1:
				var k := clampf((t - float(p["end"])) / REEL, 0.0, 1.0)
				k = k * k * (3.0 - 2.0 * k)
				head = head.lerp(from, k) - Vector2(0, 54.0 * sin(k * PI) * (1.0 if p.has("caught") else 0.0))
				tight = 1.0
			var n := 16
			var pts := PackedVector2Array()
			var off := (head - from).orthogonal().normalized()
			for i in n + 1:
				var u := float(i) / n
				pts.append(from.lerp(head, u) + off * (1.0 - 0.75 * tight) * 7.0 * sin(u * 11.0 - t * 34.0) * sin(u * PI) + Vector2(0, 14.0 * sin(u * PI)))
			if int(p["done"]) == 0:
				c.draw_polyline(pts, New.PINK, 9.0)
			c.draw_polyline(pts, New.DEEP, 6.0)
			c.draw_circle(head, 7.0, New.DEEP)
			for i in range(2, n, 3):
				c.draw_rect(Rect2((pts[i] + Vector2(0, 4.0 + 26.0 * pow(fposmod(t * 1.9 + i * 0.37, 1.0), 2.0))).round(), Vector2(2, 6)), New.DEEP)
				c.draw_rect(Rect2((pts[i] - Vector2(2, 2)).round(), Vector2(4, 1)), New.LIT)
		"cens:sign":
			var k := clampf(t / float(p["dur"]), 0.0, 1.0)
			var e := k * k * (3.0 - 2.0 * k)
			var h := New._at(P.hero.world, 44.0)
			var there := New._at(Vector2(p["x"], p["y"])) + Vector2(p.get("sx", 0.0), p.get("sy", -110.0))
			if str(p["to"]) == "brush":
				if _here(p):
					there = New._at(p["src"].world) + Anew.brush(p["src"])
				h = New._at(Vector2(p["x"], p["y"]), 44.0)
			var a := h if str(p["to"]) == "brush" else there
			var b := there if str(p["to"]) == "brush" else h
			var col := Word.colour(p["word"])
			var at := func(u: float) -> Vector2: return a.lerp(b, u) - Vector2(0, 54.0 * sin(u * PI))
			# (it tears loose: it shakes where it was, then goes; its colour behind it)
			for i in 12:
				var u := e - 0.035 * (i + 1)
				if u > 0.0:
					_glow_at(c, at.call(u), 15.0 - i, col, 0.5 * (1.0 - i / 12.0), 1.0)
			_sign(c, p["word"], at.call(e), 2.0 if k < 0.8 else 1.0)
		"cens:held":
			if not _here(p) or p["src"].h2 == null or p["src"].h2.get("held") == null:
				return
			var m = p["src"]
			var H: Dictionary = m.h2.held
			if float(H["in"]) > 0.0:
				return
			var q := New._at(m.world) + Anew.brush(m)
			var shake := 0.0
			if H.has("shake"):
				var since: float = float(m.h2.clock) - float(H["shake"])
				if since < 0.25:
					shake = (0.25 - since) * 40.0 * sin(since * 70.0)
			var lit := 1.0 if float(H["glow"]) > 0.0 else 0.25
			if float(H["glow"]) > 0.0:
				# (it can be knocked loose now: it beats, and stands out of the hair by as much as it has been struck)
				lit = 0.85 + 0.25 * sin(t * 16.0)
			q += Vector2(shake, -16.0 - 7.0 * float(H["n"]))
			_sign(c, H["w"], q, 1.0, lit)
			_dripping(c, H, New._at(m.world) + Anew.brush(m), t)


## What drips and flies off the hair of a brush with a word in it.
static func _dripping(c: CanvasItem, H: Dictionary, q: Vector2, t: float) -> void:
	var col := Word.colour(H["w"])
	for i in 7:
		var life := fposmod(t * 1.7 + i * 0.143, 1.0)
		var up := -1.0 if str(H["el"]) in ["fire", "lightning"] else 1.0
		var at := (q + Vector2(14.0 * (_h(i, 3) - 0.5) + 5.0 * sin(life * 5.0 + i), up * 34.0 * life * life)).round()
		c.draw_rect(Rect2(at, Vector2(2, 4) if life < 0.6 else Vector2(2, 2)), Color(col, 1.0 - life))


static func glow(_P, _c: CanvasItem, _p: Dictionary) -> void:
	pass


# --- their lights in the dark ---

static func spots(P, p: Dictionary) -> void:
	if P.look != null and str(p["a1"]) == "cens:stroke" and str(p["word"]) != "" and float(p["t"]) > 0.0 and float(p["t"]) < 2.0:
		var s: Vector2 = P._px(Vector2(p["x"], p["y"]) + Vector2(p["fx"], p["fy"]) * float(p["a"]) * 0.5)
		P.look.spot(s, 60.0, 0.5)


# --- the light, and the great waves ---

## His ground, corner to corner (floor 15's round hall: monsters.json `censor` ground): nothing of a wave is drawn past its walls.
const HALL := Rect2(20, 19, 26, 25)


static func _in_hall(m: Vector2, f: Vector2, r: float) -> float:
	for ax in 2:
		if f[ax] > 0.001:
			r = minf(r, (HALL.end[ax] - m[ax]) / f[ax])
		elif f[ax] < -0.001:
			r = minf(r, (HALL.position[ax] - m[ax]) / f[ax])
	return maxf(0.0, r)


## THE FRONT OF A WAVE, `R` out: one stroke of the brush all the way round; and out of it torn tongues, in clumps, no two alike, thrown forward. `thin`: the
## Hush's, that hardly stands up.
static func _crest(P, c: CanvasItem, p: Dictionary, R: float, high: float, k: float, thin: bool) -> void:
	if k <= 0.0 or R < 0.3:
		return
	var m := Vector2(p["x"], p["y"])
	var t: float = p["t"]
	var see: Rect2 = Rect2(P.get_viewport().get_canvas_transform().affine_inverse() * Vector2.ZERO, P.get_viewport_rect().size).grow(90.0)
	var half := (0.42 if thin else 0.8) * minf(1.0, R)
	var n := clampi(int(R * 9.0), 24, 120)
	var from := Vector2.INF
	var to := Vector2.INF
	for i in n + 1:
		var f := Vector2.from_angle(2.2 + TAU * i / n)
		var q0 := New._at(m + f * (R + half * New.ROOM))
		var q1 := New._at(m + f * maxf(0.0, R - half * New.ROOM))
		var here := _in_hall(m, f, R) >= R - 0.05 and (see.has_point(q0) or see.has_point(q1))
		if from != Vector2.INF and here:
			# (the picture of a stroke, laid end to end twice round)
			var u := fposmod(2.0 * (i - 1) / n, 1.0) * 0.8 + 0.06
			New._piece(c, from, q0, q1, to, u, u + 1.6 / n, New.WET + (1 if i * 2 < n else 2), Color(1, 1, 1, k))
			New._piece(c, from, q0, q1, to, u, u + 1.6 / n, New.LIGHT + (1 if i * 2 < n else 2), Color(1, 1, 1, k))
		from = q0 if here else Vector2.INF
		to = q1
	var many := clampi(int(R * (7.0 if thin else 13.0)), 20, 210)
	for i in many:
		var clump := _h(i / 5, 17)
		if clump < (0.5 if thin else 0.22):
			continue
		var f := Vector2.from_angle(TAU * (i + _h(i, 3)) / many)
		if _in_hall(m, f, R) < R - 0.05:
			continue
		var foot := New._at(m + f * (R + half * 0.4))
		if not see.has_point(foot):
			continue
		var r := _h(i, 7)
		var up := 0.75 + 0.25 * sin(t * 13.0 + i)
		var h := high * k * up * (0.18 + 0.5 * clump + 0.6 * r * r)
		var wd := (3.0 + 7.0 * _h(i, 9)) * (0.7 if thin else 2.2)
		var tip := foot + New._at(f * (0.25 + 0.6 * r)) + Vector2(8.0 * (_h(i, 12) - 0.5), -h)
		var mid := foot.lerp(tip, 0.5) + Vector2(0, -h * 0.16)
		New._tri(c, foot - Vector2(wd, 0), foot + Vector2(wd, 0), mid + Vector2(wd * 0.4, 0), New.BLACK)
		New._tri(c, foot - Vector2(wd, 0), mid + Vector2(wd * 0.4, 0), tip, New.DEEP)
		if r > 0.55:
			c.draw_line(foot + Vector2(-wd * 0.6, -2), mid, New.LIT, 1.0 if thin else 2.0)
		if r > 0.72:
			c.draw_rect(Rect2((tip - Vector2(2, 5.0 + 14.0 * _h(i, floori(t * 9.0)))).round(), Vector2(3, 5)), New.DEEP)
	if not thin:
		# (what is about to strike is told as all of his is: pink at its foot)
		for i in n:
			var f := Vector2.from_angle(TAU * i / n)
			var g := Vector2.from_angle(TAU * (i + 0.7) / n)
			var r1 := R + half * 1.15
			if _in_hall(m, f, r1) >= r1 - 0.05 and i % 3 != 0:
				c.draw_line(New._at(m + f * r1), New._at(m + g * r1), Color(New.PINK, k), 2.0)


## ALL THE INK OF THE HALL TO HIM: curved arms of it, from far out, running in under his hem.
static func _drawn(P, p: Dictionary) -> void:
	var u := clampf(float(p["t"]) / float(p["dur"]), 0.0, 1.0)
	var m := Vector2(p["x"], p["y"])
	for i in 8:
		var a0 := TAU * i / 8.0 + 0.4 * _h(i, 3)
		var far := 7.5 + 3.0 * _h(i, 5)
		# (each comes in from its outer end; its tail follows)
		var head := lerpf(0.0, 1.0, New._e(0.02 + 0.1 * _h(i, 1), 0.62 + 0.1 * _h(i, 2), u))
		var tail := New._e(0.55, 1.0, u)
		if head <= tail:
			continue
		var was := Vector2.INF
		for j in 15:
			var s := lerpf(tail, head, j / 14.0)
			var r := lerpf(far, 0.3, s)
			var q := m + Vector2.from_angle(a0 + 1.7 * s * s) * r
			if not HALL.has_point(q):
				was = Vector2.INF
				continue
			if was != Vector2.INF:
				var w := 0.5 * sin(PI * clampf(0.12 + 0.8 * j / 14.0, 0.0, 1.0)) * (0.7 + 0.5 * s)
				var d := (q - was).normalized().orthogonal() * w
				var on := (q - was) * 0.25
				New._tri(P, New._at(was - d), New._at(was + d), New._at(q + on + d), New.DEEP)
				New._tri(P, New._at(was - d), New._at(q + on + d), New._at(q + on - d), New.DEEP)
				if j % 4 == 2:
					var e := -d if d.x + d.y > 0.0 else d
					P.draw_line(New._at(was + e * 0.7), New._at(q + e * 0.7), New.LIT, 2.0)
			was = q
	_glow_at(P, New._at(m), 90.0 * (0.4 + u), New.PINK, 0.3 * u, 0.5)


## Where he went, or came: ink let go, a pool of it that soaks in; and up in the air what falls into it.
static func _pool(P, p: Dictionary) -> void:
	var t: float = p["t"]
	var k := 1.0 - clampf((t - 0.25) / 0.35, 0.0, 1.0)
	var at := PackedVector2Array()
	for i in 16:
		at.append(New._at(Vector2(p["x"], p["y"]) + Vector2.from_angle(TAU * i / 16.0) * 0.95 * maxf(0.1, New._e(0.0, 0.12, t)) * (0.75 + 0.4 * _h(i, 9))))
	P.draw_colored_polygon(at, Color(New.DEEP, k))


static func _burst(c: CanvasItem, q: Vector2, t: float) -> void:
	for i in 30:
		var r := _h(i, 41)
		var v := Vector2(150.0 * (_h(i, 42) - 0.5), -40.0 - 130.0 * r)
		var at := q + Vector2(46.0 * (_h(i, 43) - 0.5), -110.0 * _h(i, 44)) + v * t + Vector2(0, 460.0 * t * t)
		if at.y > q.y + 12.0:
			continue
		var s := 2.0 + roundf(8.0 * r * r * (1.0 - t))
		c.draw_rect(Rect2((at - Vector2(s, s) / 2.0).round(), Vector2(s, s + 3.0)), New.DEEP)
		if s > 6.0:
			c.draw_rect(Rect2((at - Vector2(s, s) / 2.0).round(), Vector2(3, 2)), New.LIT)


## A brush's stroke on the air itself, from `a` to `b` (screen), its half breadth `h`; `run` of it there.
static func _brushed(c: CanvasItem, a: Vector2, b: Vector2, h: float, run: float, from: float, col: Color, row: int) -> void:
	var w := (b - a).orthogonal().normalized() * h * New.ROOM
	if w.y > 0.0:
		w = -w
	for r in [New.WET + row, New.LIGHT + row]:
		New._piece(c, a.lerp(b, from) + w, a.lerp(b, run) + w, a.lerp(b, run) - w, a.lerp(b, from) - w, from, run, r, col)


## A shaft of the day in the air: from its strip on the floor up along the light to the height `z` over it. [bottom left, bottom right, top right, top left]
const SHAFT_X := 27.0
const SHAFT_Z := 9.5
static func _shaft(i: int, sun: Vector2, z0: float, z1: float) -> Array:
	var out: Array = []
	for q in [[0.42, z0], [-0.42, z0], [-0.42, z1], [0.42, z1]]:
		var x: float = SHAFT_X - Light.FALL.x * float(q[1])
		out.append(New._at(Vector2(x, Light.shaft_y(i, x, sun) + Light.BROAD * float(q[0])), float(q[1]) * 39.2))
	return out


## Light with four corners, each its own strength.
static func _quad(c: CanvasItem, q: Array, col: Array) -> void:
	c.draw_primitive(PackedVector2Array([q[0], q[1], q[2]]), PackedColorArray([col[0], col[1], col[2]]), PackedVector2Array())
	c.draw_primitive(PackedVector2Array([q[0], q[2], q[3]]), PackedColorArray([col[0], col[2], col[3]]), PackedVector2Array())


static func _hall_air(P, c: CanvasItem, p: Dictionary) -> void:
	var h2 = p["src"].h2
	var L = h2.light
	var t: float = p["t"]
	if L.shown > 0.0:
		var S: Vector2 = h2.sun(p["src"])
		for i in Light.SHAFTS:
			# (struck out, it goes from where the stroke is, down)
			var left: float = L.shafts[i]
			if left <= 0.0:
				continue
			var q := _shaft(i, S, 0.0, SHAFT_Z)
			var a := Color(1.0, 0.98, 0.9, 0.2 * L.shown)
			_quad(c, q, [Color(a, a.a * 0.5), Color(a, a.a * 0.5), Color(a, a.a), Color(a, a.a)])
	for b in L.beams:
		_beam(P, c, L, b, t)


static func _heads(g: int) -> Array:
	return Light.GROUPS[g][1].map(func(f): return New._at(Vector2(f[0], f[1]), float(f[2]) * 39.2))


## Two eyes in each face struck out: ink runs from them, they open, they are light.
static func _eyes(c: CanvasItem, g: int, k: float, t: float) -> void:
	for q in _heads(g):
		if t < 0.9:
			for i in 5:
				var u := clampf(t * 1.8 - 0.1 * i, 0.0, 1.0)
				if u > 0.0 and u < 1.0:
					c.draw_rect(Rect2((q + Vector2(-7.0 + 3.4 * i, -6.0 + 50.0 * u * u)).round(), Vector2(3, 9)), New.DEEP)
		if k > 0.0:
			_glow_at(c, q, 30.0, Color("#ffd678"), 0.55 * k, 1.0)
			for sd in [-1, 1]:
				var wide := 2.0 + 2.0 * k
				c.draw_rect(Rect2((q + Vector2(sd * 4.0 - 2.0, -2.0 - wide / 2.0)).round(), Vector2(4, roundf(wide))), Color("#fffbe8"))


static func _beam(P, c: CanvasItem, L, b: Dictionary, _t: float) -> void:
	var g := int(b["g"])
	var k := Light.opened(b)
	_eyes(c, g, k, float(b["t"]))
	if k <= 0.0:
		return
	var o: Vector2 = Light.GROUPS[g][0]
	var f: Vector2 = b["dir"]
	var side := f.orthogonal()
	var long := _in_hall(o, f, float(Light.BEAM["long"]))
	var from := New._at(o, 1.3 * 39.2)
	var far := lerpf(float(Light.BEAM["near"]), float(Light.BEAM["far"]), long / float(Light.BEAM["long"])) * k
	# (light in the air: from the eyes to the strip it lies on; strongest at the eyes)
	var hot := Color(1.0, 0.9, 0.62, 0.42 * k)
	var a := New._at(o + f * long + side * far)
	var d := New._at(o + f * long - side * far)
	_quad(c, [from - Vector2(0, 7), from + Vector2(0, 7), a if a.y > d.y else d, d if a.y > d.y else a], [hot, hot, Color(hot, 0.0), Color(hot, 0.0)])
	# (in today's hall, that has no light of its own to change, the strip itself)
	if P.hero.monsters.main.get("prison_anew") == null:
		var n0 := float(Light.BEAM["near"]) * k
		var pale := Color(1.0, 0.92, 0.7, 0.3 * k)
		_quad(c, [New._at(o + f * 0.3 + side * n0), New._at(o + f * 0.3 - side * n0), d, a], [pale, pale, pale, pale])


## THE STROKE THROUGH A SHAFT: across it up there, from him over the rows; it hangs, and runs down.
static func _shaft_cut(c: CanvasItem, p: Dictionary, t: float) -> void:
	var z := float(p["z"]) / 39.2 + 2.2
	var q := _shaft(int(p["a"]), Vector2(p["sx"], p["sy"]), z - 0.3, z + 0.3)
	var m: Vector2 = (q[0] + q[1] + q[2] + q[3]) / 4.0
	var gone := New._e(0.7, 1.5, t)
	var run := New._e(0.0, 0.12, t)
	var a := m + Vector2(-34, 13 + 14.0 * gone)
	var b := m + Vector2(158, -16 + 14.0 * gone)
	_brushed(c, a, b, 21.0 * (1.0 - 0.4 * gone), run, 0.0, Color(1, 1, 1, 1.0 - gone), int(p["a"]) % 4)
	for i in 11:
		var u := _h(i, 51 + int(p["a"]))
		var o := a.lerp(b, 0.05 + 0.75 * u)
		var l := 8.0 + 70.0 * _h(i, 52) * New._e(0.1, 1.2, t)
		if t > 0.12:
			c.draw_rect(Rect2((o + Vector2(0, 10)).round(), Vector2(3, l)), Color(New.DEEP, 1.0 - gone))


## THE END: from every group its beam, up to his breast; what is left of him comes off (censor_anew_hall.gd cuts it out of him), blows a little way, and lies.
static func _end_air(P, c: CanvasItem, p: Dictionary, t: float) -> void:
	var m := New._at(Vector2(p["x"], p["y"]))
	var out := 1.0 - New._e(2.3, 3.4, t)
	if out > 0.0:
		for g in Light.GROUPS.size():
			var k := New._e(0.1 + 0.06 * g, 0.4 + 0.06 * g, t) * out
			if k <= 0.0:
				continue
			_eyes(c, g, k, t)
			var from := New._at(Light.GROUPS[g][0], 1.3 * 39.2)
			var to := from.lerp(m - Vector2(0, 84), minf(1.0, k * 1.15))
			var w := (to - from).orthogonal().normalized()
			_quad(c, [from - w * 4.0, from + w * 4.0, to + w * 17.0, to - w * 17.0], [Color(1, 0.93, 0.7, 0.55 * k), Color(1, 0.93, 0.7, 0.55 * k), Color(1, 0.96, 0.84, 0.3 * k), Color(1, 0.96, 0.84, 0.3 * k)])
		_glow_at(c, m - Vector2(0, 84), 130.0, Color("#ffeab0"), 0.5 * New._e(0.5, 1.2, t) * out, 1.0)
	# (flakes: each leaves as the edge comes to it, from the head down)
	var cols := [New.BLACK, Color("#1a2438"), Color("#2c3a56"), Color("#e8dcc0"), Color("#f4f0e4"), New.BLACK, Color("#50607c")]
	for i in 150:
		var high := 142.0 * (0.03 + 0.97 * _h(i, 61))
		var u := t - FLAKES[0] - (FLAKES[1] - FLAKES[0]) * (1.0 - high / 142.0) - 0.2 * _h(i, 62)
		if u < 0.0:
			continue
		var wide := 24.0 + 16.0 * (1.0 - high / 142.0) + (18.0 if high > 100.0 else 0.0)
		var fall := 0.55 + 0.9 * _h(i, 63)
		var v := minf(u, fall)
		var at := m + Vector2((_h(i, 64) * 2.0 - 1.0) * wide + (26.0 + 40.0 * _h(i, 65)) * v + 7.0 * sin(v * 9.0 + i), -high + high * pow(v / fall, 1.6) + 14.0 * (_h(i, 66) - 0.4))
		var lie := 1.0 - clampf((u - 16.0) / 6.0, 0.0, 1.0)
		if lie <= 0.0:
			continue
		var s := 3.0 + 5.0 * _h(i, 67)
		var turn := i + (v * 6.0 if u < fall else fall * 6.0)
		var flat := absf(cos(turn)) * 0.8 + 0.2 if u < fall else 0.4
		var e := Vector2(cos(turn * 0.4), sin(turn * 0.4) * flat) * s
		var col := Color(cols[i % cols.size()], lie)
		New._tri(c, at - e, at + Vector2(e.y, -e.x * flat), at + e * 0.8, col)
		New._tri(c, at - e, at + e * 0.8, at + Vector2(-e.y, e.x * flat) * 0.7, col)
	# (and out of what is left of him the words he took, each in its own colour, up and away, home)
	for i in FREED.size():
		var u := (t - 3.7 - 0.13 * i) / 1.9
		if u <= 0.0 or u >= 1.0:
			continue
		var out_ := Vector2.from_angle(-PI * (0.12 + 0.76 * fposmod(i * 0.618 + 0.2, 1.0)))
		var at := func(v: float) -> Vector2: return m + Vector2(0, -12) + Vector2(out_.x * 420.0, out_.y * 330.0) * v * v + Vector2(30.0 * sin(v * 5.0 + i), -70.0 * sin(v * PI))
		var col := Word.colour(FREED[i])
		for j in 12:
			var v := u - 0.022 * (j + 1)
			if v > 0.0:
				_glow_at(c, at.call(v), 17.0 - j, col, 0.5 * (1.0 - j / 12.0) * (1.0 - u * u), 1.0)
		_sign(c, FREED[i], at.call(u), 1.0 + minf(1.0, u * 5.0), 1.0 - u * u * 0.6)
const FREED := ["fire", "frost", "lightning", "poison", "power", "swift"]


## When he begins to come off in flakes, from the head down, and when the last of him has.
const FLAKES := [2.5, 4.2]
