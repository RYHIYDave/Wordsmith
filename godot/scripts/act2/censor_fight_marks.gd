## WHAT THE CENSOR'S OWN FIGHT LAYS, THROWS AND CARRIES (act2/censor_fight.gd; CENSOR_ANEW, off): perils.gd's marks of kind "a1" (act1/marks.gd hands them here).
##   cens:stroke   a bar of ink: WHERE IT WILL FALL ink beads out of the stone and creeps together, pink at its edges, gold at the last; struck, it runs out
##                 from the brush; it lies wet, slows, bites after 1.5 s; where the day lies it dries; at its end it soaks into the stone. With a word in
##                 it: Fire burns on it, Frost grows on it, Lightning runs in it, Poison boils in it; any other word gives it its colour.
##   cens:thread   the thread of ink that takes a word, after the hero.
##   cens:sign     a word on its way, to the brush or home, in its own colour.
##   cens:held     the word in his brush: its sign and its light; bright while it can be knocked loose.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const A1 := preload("res://scripts/act1/act1.gd")
const CE := preload("res://scripts/act2/censor.gd")
const New := preload("res://scripts/act2/censor_anew_marks.gd")
const Anew := preload("res://scripts/censor_anew.gd")
const Word := preload("res://scripts/act2/censor_word.gd")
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
		"cens:held":
			if not _here(p):
				return false
			return p["src"].h2 != null and p["src"].h2.get("held") != null and not p["src"].dead
	return t < float(p["dur"])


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
			p["day"].append(day_at(P, o + f * long * (i % SEG + 0.5) / SEG + side * (1.0 - 2.0 * (i / SEG + 0.5) / BAND)))
		if r.x > -0.5 and r.x < long + 0.2 and absf(r.y) < float(p["w"]) + A1.HERO_R * 0.5 and A1.open_to(hero):
			P._hurt(p, p["dmg"], o)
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
