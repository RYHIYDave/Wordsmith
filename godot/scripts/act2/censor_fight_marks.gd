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
const Flood := preload("res://scripts/act2/censor_flood.gd")
const Boots := preload("res://scripts/act2/censor_boots.gd")
const Busts := preload("res://scripts/act2/censor_busts.gd")
const SHAFT_ART := preload("res://assets/fx/censor_shaft_stroke.png")
const HUD := preload("res://assets/hud/hud.png")
## (tools/censor_fire_take.py: five flames of twelve pictures each, in fire's colours; below them the same in greys)
const FLAMES := preload("res://assets/fx/censor_anew_flames.png")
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


static func _hit(p: Dictionary, id: String) -> void:
	if _here(p) and p["src"].h2 != null and p["src"].h2.get("hits") != null:
		p["src"].h2.hits[id] = int(p["src"].h2.hits.get(id, 0)) + 1


static func _here(p: Dictionary) -> bool:
	var s = p.get("src")
	return s != null and is_instance_valid(s)


## Whether the day lies at `w` (the hall of marble faces': solid_place.gd at_floor; in a hall without it, nowhere).
static func day_at(P, w: Vector2) -> bool:
	var main = P.hero.monsters.main if P.hero.monsters != null else null
	var place = main.get("prison_anew") if main != null else null
	if place == null or not is_instance_valid(place) or not place.has_method("at_floor"):
		return false
	# (a bar of the window is no shade to stand in: what lies beside it on both hands is told for it)
	return place.at_floor(w).r > 0.5 or (place.at_floor(w + Vector2(0.06, 0.24)).r > 0.5 and place.at_floor(w - Vector2(0.06, 0.24)).r > 0.5) or (place.at_floor(w + Vector2(0.3, -0.12)).r > 0.5 and place.at_floor(w - Vector2(0.3, -0.12)).r > 0.5)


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
				if A1.finds(hero):
					if p["src"].h2.caught(p["src"], hero):
						p["caught"] = 1
				p["done"] = 1
				p["end"] = t
			elif t > 0.75 or not A1.is_open(p["src"], at):
				p["done"] = 1
				p["end"] = t
			return true
		"cens:hall":
			# (IN THE LIGHT the day's shafts stand in the hall as he is gone)
			return _here(p) and (not p["src"].dead or (Anew.IN_LIGHT and p["src"].h2 != null and float(p["src"].h2.light.over) < 9.5))
		"cens:hem":
			return _here(p) and not p["src"].dead
		"cens:way":
			return t < float(p["pts"][-1][1]) + WAY_DRIES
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
			_hit(p, "cens:hush")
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
	var dry := dry_at(P, p, hero.world)
	if int(p["done"]) == 0 and (d <= R or R >= float(p["a"])):
		p["done"] = 1
		if not dry and A1.finds(hero):
			P._hurt(p, p["dmg"], c)
			_hit(p, "cens:flood")
			hero.kick(4.0)
	var k := clampf((float(p["dur"]) - t) / FLOOD_DRAINS, 0.0, 1.0)
	p["src"].h2.light.flood = {"at": c, "r": R, "k": k}
	if t >= float(p["dur"]):
		if p["src"].has_meta("flood_wall"):
			p["src"].get_meta("flood_wall").queue_free()
			p["src"].remove_meta("flood_wall")
		p["src"].h2.light.flood = {}
		return false
	if d < R and k > 0.6 and not dry:
		hero.chill_k = maxf(hero.chill_k if hero.chill_t > 0.0 else 0.0, SLOW)
		hero.chill_t = maxf(hero.chill_t, 0.25)
		if Anew.IN_LIGHT:
			Boots.wet(hero, P._clock)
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
		if _here(p) and p["src"].h2 != null and p["src"].h2.has_method("landed"):
			p["src"].h2.landed(p)
		p["day"] = []
		var side := Vector2(f.y, -f.x) * float(p["w"])
		for i in SEG * BAND:
			p["day"].append(dry_at(P, p, o + f * long * (i % SEG + 0.5) / SEG + side * (1.0 - 2.0 * (i / SEG + 0.5) / BAND)))
		if Anew.IN_LIGHT:
			# (the light on his floor is torn into many small strokes: dried by each of them a stroke of ink was left in crumbs. It dries where most of what lies about a spot is light)
			var was: Array = p["day"].duplicate()
			for i in SEG:
				for b in BAND:
					var lit := 0
					var all := 0
					for di in range(maxi(0, i - 3), mini(SEG, i + 4)):
						for db in range(maxi(0, b - 2), mini(BAND, b + 3)):
							all += 1
							lit += int(was[di + SEG * db])
					p["day"][i + SEG * b] = lit * 100 >= all * 42
			# (where half of its breadth has dried, all of it has: a rim left wet beside the light lay there as a black wire across the hall)
			for i in SEG:
				var n := 0
				for b in BAND:
					n += int(p["day"][i + SEG * b])
				if n * 2 >= BAND:
					for b in BAND:
						p["day"][i + SEG * b] = true
			# (and no crumb of it is left between two dry places)
			var from := 0
			for i in SEG + 1:
				if i == SEG or range(BAND).all(func(b): return p["day"][i + SEG * b]):
					if i - from < 6:
						for q in range(from, i):
							for b in BAND:
								p["day"][q + SEG * b] = true
					from = i + 1
		if r.x > -0.5 and r.x < long + 0.2 and absf(r.y) < float(p["w"]) + A1.HERO_R * 0.5 and A1.finds(hero):
			# (one stroke split in two strikes once)
			if p.has("twin") and p["twin"].get("struck", false):
				return true
			p["struck"] = true
			P._hurt(p, p["dmg"], o)
			_hit(p, str(p.get("mv", "cens:stroke")))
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
		if Anew.IN_LIGHT:
			Boots.wet(hero, P._clock)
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
			if p["src"].dead:
				return
			if L.dark > 0.0 and P.hero.alive:
				# (the brightest thing in the hall is he)
				_glow_at(P, New._at(P.hero.world), 210.0 if not Anew.IN_LIGHT else 130.0, Color("#2c9cb4"), (0.34 if not Anew.IN_LIGHT else 0.2) * L.dark, 0.5)
				_glow_at(P, New._at(P.hero.world), 96.0, Color("#7fe6f0"), (0.2 if not Anew.IN_LIGHT else 0.12) * L.dark, 0.5)
			var H = p["src"].h2.held
			if H != null and float(H["in"]) <= 0.0 and Busts.here():
				# (no light over the hall: under his brush alone)
				var at: Vector2 = New._at(p["src"].world) + Anew.brush(p["src"]) * Vector2(1.0, 0.0)
				_glow_at(P, at, 84.0, Word.colour(H["w"]), 0.3, 0.5)
			elif H != null and float(H["in"]) <= 0.0:
				# (the word in his brush lights the floor about him)
				var big := 1.35 if float(H["glow"]) > 0.0 else 1.0
				_glow_at(P, New._at(p["src"].world), 190.0 * big, Word.colour(H["w"]), 0.26, 0.5)
				_glow_at(P, New._at(p["src"].world), 96.0 * big, Word.colour(H["w"]), 0.3, 0.5)
			if not Anew.IN_LIGHT:
				_skirt(P, p["src"])
			return
		"cens:hem":
			if _here(p) and not p["src"].dead:
				_hem_pool(P, p["src"])
			return
		"cens:way":
			_way(P, p, p["t"])
			return
		"cens:drawn":
			if Anew.IN_LIGHT:
				_run_home(P, p)
			else:
				_drawn(P, p)
			return
		"cens:burst":
			_pool(P, p)
			return
		"cens:hush":
			if Busts.here():
				var R: float = HUSH_RUNS * float(p["t"])
				_hush_band(P, P, p, R, 1.0 - clampf((R - float(p["a"])) / 3.0, 0.0, 1.0))
			return
		"cens:end":
			if Anew.IN_LIGHT:
				_end_behind(P, p)
			return
	if str(p["a1"]) != "cens:stroke":
		return
	var t: float = p["t"]
	var o := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	var long: float = p["a"]
	var half: float = p["w"]
	if t < 0.0:
		if Anew.IN_LIGHT:
			if not p.has("told"):
				p["told"] = maxf(0.1, -t)
			if Busts.here():
				_flicked(P, p, o, f, long, half, t)
			else:
				_wells_up(P, p, o, f, long, half, clampf(1.0 + t / float(p["told"]), 0.0, 1.0))
		else:
			var k := clampf(1.0 + t / 0.65, 0.0, 1.0)
			_beads(P, p, o, f, long, half, k)
		if t > -RUN:
			New._stroke(P, p, 0, o, f, long, half, minf(0.99, 1.0 + t / RUN))
		return
	var fade := New._left_of(p, t, float(p["dur"]))
	if fade <= 0.0:
		return
	var day: Array = p.get("day", [])
	if Anew.IN_LIGHT and p.has("home") and t >= float(p["home"]) and not (day.has(true) and t > 0.05):
		_runs_home(P, p, o, f, long, half, clampf((t - float(p["home"])) / New.SOAK, 0.0, 1.0))
		return
	if day.has(true) and t > 0.05:
		_dried(P, p, o, f, long, half, t, day, fade)
	else:
		New._stroke(P, p, 0, o, f, long, half, 1.0, fade)
	if t < 0.5 and fade >= 1.0 and not p.has("calm"):
		var w := Vector2(f.y, -f.x) * (1.0 if int(p["no"]) % 2 == 0 else -1.0)
		New._thrown(P, o + w * half, o + f * long * 0.45 + w * half, w, t / 0.5, 36.0, int(p["no"]) % 97)
		New._thrown(P, o + f * long * 0.45 + w * half, o + f * long * 0.9 + w * half, w, t / 0.4, 18.0, int(p["no"]) % 89)
	if str(p["word"]) != "" and fade > 0.0:
		_worded(P, p, o, f, long, half, t, fade)


## Where the day lies on it it dries: cell by cell, so that the light's own shape is left in it.
static func _dried(P, p: Dictionary, o: Vector2, f: Vector2, long: float, half: float, t: float, day: Array, fade := 1.0) -> void:
	var row := int(absf(o.x * 3.0 + o.y * 5.0)) % 4
	var k := clampf((t - 0.05) / (DRIES - 0.05), 0.0, 1.0)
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
			# (where wet and dry meet, the ink ends hair by hair, as a brush leaves it, not along a ruler)
			var hairs := 4 if Anew.IN_LIGHT and (i > 0 or j < SEG) else 1
			for hair in hairs:
				var u0 := float(i) / SEG
				var u1 := float(j) / SEG
				if hairs > 1:
					u0 += _hair(p, b, hair, i) if i > 0 else 0.0
					u1 += _hair(p, b, hair, j) if j < SEG else 0.0
					if u1 <= u0:
						continue
				var a := o + f * long * u0
				var c := o + f * long * u1
				var w0 := lerpf(v0, v1, float(hair) / hairs)
				var w1 := lerpf(v0, v1, float(hair + 1) / hairs)
				# (cells are numbered from his left across: -side to side)
				var s0 := side * (1.0 - 2.0 * w0)
				var s1 := side * (1.0 - 2.0 * w1)
				if lit and k > 0.0:
					# (dry it is a grey crust, no more a danger: nothing black, no light on it)
					_cell(P, a + s0, c + s0, c + s1, a + s1, u0, u1, 1.0 - w0 if flip else w0, 1.0 - w1 if flip else w1, New.WET + row, Color(12.5, 9.2, 4.7, 0.62 * k * New._e(0.0, 0.6, fade)))
				for w in ([New.WET + row] if lit else [New.WET + row, New.LIGHT + row]):
					_cell(P, a + s0, c + s0, c + s1, a + s1, u0, u1, 1.0 - w0 if flip else w0, 1.0 - w1 if flip else w1, w, Color(1, 1, 1, (1.0 - k if lit else 1.0) * New._e(0.35, 1.0, fade)))
			i = j
	# (cracked all over)
	for n in int(long * 5.0):
		var c0 := int(_h(n, int(p["no"]) % 53 + 9) * SEG * BAND) % (SEG * BAND)
		if not day[c0] or k < 1.0:
			continue
		var q := New._at(o + f * long * (c0 % SEG + 0.5) / SEG + side / New.ROOM * (1.0 - 2.0 * (c0 / SEG + 0.5) / BAND))
		var way := 1.0 if _h(n, 13) > 0.5 else -1.0
		var q1 := q + Vector2(9.0, 5.0 * way)
		P.draw_line(q, q1, Color(0.2, 0.2, 0.22, 0.8 * fade), 1.0)
		P.draw_line(q1, q1 + Vector2(7.0, -4.0 * way), Color(0.2, 0.2, 0.22, 0.8 * fade), 1.0)
	# (it goes off as steam)
	if t < 1.4:
		for n in 34:
			var c0 := int(_h(n, int(p["no"]) % 61) * SEG * BAND) % (SEG * BAND)
			if not day[c0]:
				continue
			var life := fposmod(t * 1.3 + _h(n, 7), 1.0)
			var q := New._at(o + f * long * (c0 % SEG + 0.5) / SEG + side / New.ROOM * (1.0 - 2.0 * (c0 / SEG + 0.5) / BAND), 4.0 + 30.0 * life)
			P.draw_line(q, q + Vector2(3.0 * sin(life * 7.0 + n), -9.0), Color(0.93, 0.93, 0.9, 0.4 * (1.0 - life) * (1.4 - t)), 2.0)


## How far this hair of the brush reaches over the place where wet and dry meet, in shares of the stroke's length.
static func _hair(p: Dictionary, b: int, hair: int, at: int) -> float:
	var q := _h(b * 4 + hair, int(p["no"]) % 71 + at)
	return (q * q * 3.4 - 1.1) / SEG


static func _cell(P, a: Vector2, b: Vector2, c: Vector2, d: Vector2, u0: float, u1: float, v0: float, v1: float, row: int, col: Color) -> void:
	var y0 := (row + 0.01 + 0.98 * v0) / New.ROWS
	var y1 := (row + 0.01 + 0.98 * v1) / New.ROWS
	var A := New._at(a)
	var B := New._at(b)
	var C := New._at(c)
	var D := New._at(d)
	P.draw_primitive(PackedVector2Array([A, B, C]), PackedColorArray([col, col, col]), PackedVector2Array([Vector2(u0, y0), Vector2(u1, y0), Vector2(u1, y1)]), New.ink())
	P.draw_primitive(PackedVector2Array([A, C, D]), PackedColorArray([col, col, col]), PackedVector2Array([Vector2(u0, y0), Vector2(u1, y1), Vector2(u0, y1)]), New.ink())


## (a word in his brush burns along the ink that tells its stroke)
static func _burns_along(P, p: Dictionary, o: Vector2, f: Vector2, long: float, half: float, s: float) -> void:
	var col := Word.colour(p["word"])
	var no := int(p["no"]) % 199
	var side := Vector2(f.y, -f.x)
	var fire: bool = str(p["el"]) == "fire"
	var n := int(long * 1.7)
	for i in n:
		var u := (i + 0.2 + 0.6 * _h(i, no)) / n
		# (it catches from his brush outward)
		var k := clampf((s - 0.24 - 0.2 * u) / 0.12, 0.0, 1.0)
		if k > 0.0:
			_flame(P, i + no, s + i * 0.21, New._at(o + f * long * u + side * half * (_h(i, no + 1) - 0.5)), (0.24 + 0.2 * _h(i, no + 2)) * k, null if fire else col)


## WHERE HIS BRUSH IS GOING TO FALL, among the sculptures (`--censorbusts=1`): HE FLICKS IT, and a wet stroke runs out along the lane to its end in a quarter of a second: his own ink, thin, black, its edge of
## light on it, its sides torn; there it lies; and just before the blow it trembles and wells up. No beads, no red. (Rows of black drops with red rims lay there like necklaces.)
const FLICK := 0.25
const WELLS := 0.17
const FLICK_WIDE := 0.44
static func _flicked(P, p: Dictionary, o: Vector2, f: Vector2, long: float, half: float, t: float, from := 0.0) -> void:
	var told: float = p["told"]
	var s := told + t
	# (short warnings: it is out in half their time at the latest)
	var out: float = minf(FLICK, told * 0.5)
	var k := clampf(s / out, 0.0, 1.0)
	k = 1.0 - (1.0 - k) * (1.0 - k)
	var w := clampf(1.0 + t / WELLS, 0.0, 1.0)
	var side := Vector2(f.y, -f.x)
	var no := int(p["no"]) % 211
	# (it trembles: its breadth and it itself, as if it was plucked; and swells)
	var shiver := sin(s * 74.0 + no) * w
	var h := half * (FLICK_WIDE + 0.3 * w * w) * (1.0 + 0.13 * shiver)
	var at := o + side * 0.03 * sin(s * 91.0) * w
	var u0 := clampf(from / maxf(0.1, long), 0.0, 1.0)
	if u0 >= k:
		return
	New._straight(P, at, f, long, h, u0, k, New.WET + (int(absf(o.x * 3.0 + o.y * 5.0)) % 4), Color.WHITE)
	if k >= 1.0:
		New._straight(P, at, f, long, h, u0, 1.0, New.LIGHT + (int(absf(o.x * 3.0 + o.y * 5.0)) % 4), Color.WHITE)
		if str(p.get("word", "")) != "" and p.has("lit"):
			_burns_along(P, p, at, f, long, h, s)
		return
	# (what the flick throws before it: a few long drops, low, each its own way out; and a spatter to its sides)
	for i in 9:
		var r := _h(i, no + 61)
		var lead := long * k + 0.25 + 1.3 * r * (1.0 - k)
		var v := (_h(i, no + 62) - 0.5) * half * 1.5 * (0.4 + k)
		var a := New._at(at + f * lead + side * v, 6.0 * sin(PI * r)).round()
		var b := New._at(at + f * (lead - 0.24 - 0.3 * r) + side * v * 0.8, 3.0).round()
		P.draw_line(b, a, New.DEEP, 2.0 + 3.0 * _h(i, no + 63))
		P.draw_circle(a, 1.5 + 2.0 * _h(i, no + 63), New.DEEP)


## WHERE IT WILL FALL, IN THE LIGHT, AS HIS PAGE HAS IT: INK BEADS OUT OF THE STONE, single drops of all sizes in the shape of the stroke that comes. They swell and run into each other
## here and there; more and more of them have the enemy's pink for a rim, a crescent on the one side, never a whole ring. In the last quarter they have run together into the stroke's own
## shape (_sheet), wet and black, torn at its rim; and the gold is in the ink, as street lamps lie in a wet street: a few long broken gleams from him toward its far end, each quicker.
const RIM_COLD := Color("#a01c58")
const SKIN := Color("#1c2a44")
const GLEAMS := [[0.63, 0.83, -0.3, 0.0], [0.745, 0.89, 0.28, 0.05], [0.85, 0.985, -0.02, 0.3]]
const HAIRS := 13
static func _wells_up(P, p: Dictionary, o: Vector2, f: Vector2, _long: float, _half: float, k: float) -> void:
	var side := Vector2(f.y, -f.x)
	var rim := RIM_COLD.lerp(New.PINK, New._e(0.1, 0.4, k))
	var gold := New.GOLD
	if str(p["word"]) != "":
		rim = rim.lerp(Word.colour(p["word"]), 0.25)
		gold = gold.lerp(Word.colour(p["word"]), 0.25)
	var g := New._e(0.55, 0.72, k)
	if g < 1.0:
		var share := lerpf(0.16, 0.5, New._e(0.1, 0.55, k)) * (1.0 - New._e(0.56, 0.68, k))
		for d in _drops(p, k):
			var q := New._at(o + f * float(d[0]) + side * float(d[1])).round()
			# (a drop on the floor, as we see it: twice as wide as high)
			var r: float = float(d[2]) * 45.25
			if float(d[3]) < share:
				var off := Vector2(-2.4, -1.5) * clampf(r / 13.0, 0.55, 1.25)
				P.draw_set_transform(q + off, 0.0, Vector2(1.0, 0.5))
				P.draw_circle(Vector2.ZERO, r, rim)
			P.draw_set_transform(q, 0.0, Vector2(1.0, 0.5))
			P.draw_circle(Vector2.ZERO, r, New.DEEP)
			if r > 6.0 and float(d[3]) > 0.55:
				P.draw_set_transform(q, 0.0, Vector2.ONE)
				P.draw_line(Vector2(-r * 0.5, -r * 0.2), Vector2(-r * 0.5 + r * (0.2 + 0.4 * float(d[3])), -r * 0.24), New.LIT if float(d[3]) > 0.72 else Color("#40587a"), 1.0 if r < 13.0 else 2.0)
		P.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	if g <= 0.0:
		return
	var S := _sheet(p)
	var a0 := -0.5
	var a1: float = float(p["a"]) + 0.2
	var wide: float = float(p["w"]) + A1.HERO_R * 0.5
	var s := int(p["no"]) % 211
	var T := [PackedVector2Array(), PackedColorArray()]
	for n in S.size():
		var b: Array = S[n]
		if g >= 1.0:
			_slab(T, o, f, side, b[0], b[1], b[2], b[3], New.DEEP)
			continue
		# (they run together: from many places in each hair at once)
		var m := ceili((float(b[1]) - float(b[0])) / 0.5)
		var part := (float(b[1]) - float(b[0])) / m
		for i in m:
			var h := _h(n * 17 + i, s + 21)
			var w := part * 0.51 * New._e(0.5 * h, 0.5 * h + 0.5, g)
			var c := float(b[0]) + (i + 0.5) * part
			if w > 0.02:
				_slab(T, o, f, side, c - w, c + w, b[2], b[3], New.DEEP)
	# (it is wet: a dull light in it here and there, along the hairs)
	if g > 0.6:
		for i in int((a1 - a0) * 1.6):
			var u := lerpf(a0 + 0.2, a1 - 0.9, _h(i, s + 31))
			var v := (_h(i, s + 32) * 1.7 - 0.85) * wide
			_slab(T, o, f, side, u, u + 0.2 + 0.5 * _h(i, s + 33), v, v + 0.035, SKIN if i % 3 > 0 else Color("#40587a"))
	var heads: Array = []
	for n in GLEAMS.size():
		var G: Array = GLEAMS[n]
		var at := (k - float(G[0])) / (float(G[1]) - float(G[0]))
		if at <= 0.0 or at >= 1.0:
			continue
		var head := lerpf(a0 + (a1 - a0) * float(G[3]), a1 + 0.9, at)
		heads.append(head)
		for i in 15:
			# (its head white hot, then gold, then the last of it brown; broken, none beside the other)
			var back := i * 0.17 + 0.2 * _h(i, s + 41 + n)
			var on := 0.16 + 0.5 * _h(i, s + 44 + n)
			var v := (float(G[2]) + 0.42 * (_h(i, s + 47 + n) - 0.5) * (1.0 + 0.06 * i)) * wide
			var th := 0.085 if i < 3 else (0.06 if i < 9 else 0.04)
			var u1 := minf(head - back, a1 - 0.12)
			var u0 := maxf(head - back - on, a0 + 0.12)
			if u1 > u0:
				_slab(T, o, f, side, u0, u1, v, v + th, Color("#fff4cc").lerp(gold, 0.15) if i < 3 else (gold if i < 9 else gold.lerp(Color("#5a3014"), 0.55)))
	# (single hairs of it stand out at its torn edge; where the gold goes by, they catch it)
	for i in 20:
		var u0 := lerpf(a0 + 0.3, a1 - 0.7, _h(i, s + 51))
		var u1 := u0 + 0.22 + 0.42 * _h(i, s + 52)
		var out := 0.05 + 0.1 * _h(i, s + 58)
		var v := (wide - 0.03) * (1.0 if i % 2 == 0 else -1.0)
		if i % 2 == 1:
			out = -out
		if i > 13:
			# (at the far end, long)
			v = (_h(i, s + 54) * 1.8 - 0.9) * wide
			u0 = a1 - 0.5
			out = 0.0
			u1 = a1 + 0.05 + 0.35 * _h(i, s + 55)
		var lit: bool = _h(i, s + 56) > 0.62 and heads.any(func(q): return q > u0 - 0.1 and q < u1 + 0.9)
		if g > 0.35 + 0.6 * _h(i, s + 57):
			# (it leaves the edge aslant, and ends in a point)
			_piece4(T, o + f * u0 + side * (v - 0.024), o + f * u0 + side * (v + 0.024), o + f * u1 + side * (v + out + 0.006), o + f * u1 + side * (v + out - 0.006), gold if lit else New.DEEP)
	if T[0].is_empty():
		return
	RenderingServer.canvas_item_add_triangle_array(P.get_canvas_item(), PackedInt32Array(), T[0], T[1])


static func _slab(T: Array, o: Vector2, f: Vector2, side: Vector2, u0: float, u1: float, v0: float, v1: float, col: Color) -> void:
	var a := New._at(o + f * u0 + side * v0)
	var b := New._at(o + f * u1 + side * v0)
	var c := New._at(o + f * u1 + side * v1)
	var d := New._at(o + f * u0 + side * v1)
	T[0].append_array(PackedVector2Array([a, b, c, a, c, d]))
	T[1].append_array(PackedColorArray([col, col, col, col, col, col]))


## THE SHAPE OF THE STROKE THAT COMES, hair by hair of the brush, over all that is struck (_stroke_step): [from, to, one edge, the other], tiles; round and full where the brush is set down,
## its long edges uneven, torn into ends of every length and split where it will leave the floor. Kept in `p`.
static func _sheet(p: Dictionary) -> Array:
	if p.has("sheet"):
		return p["sheet"]
	var s := int(p["no"]) % 211
	var a0 := -0.5
	var a1: float = float(p["a"]) + 0.2
	var wide: float = float(p["w"]) + A1.HERO_R * 0.5
	var one := 2.0 * wide / HAIRS
	var out: Array = []
	for i in HAIRS:
		var v0 := -wide + one * i
		var m := (i + 0.5) / HAIRS * 2.0 - 1.0
		var u0 := a0 + 0.2 * m * m * m * m - 0.05 * _h(i, s + 61)
		var u1 := a1 + 0.14 - 0.42 * pow(_h(i, s + 62), 2.5)
		var split := a1 - 0.35 - 0.7 * _h(i, s + 63)
		var gap := one * 0.23 * _h(i, s + 64)
		if i == 0 or i == HAIRS - 1:
			# (its long edge: now further out, now less)
			var u := u0
			var n := 0
			while u < u1:
				var to := minf(u1, u + 0.07 + 0.13 * _h(n, s + 65 + i))
				# (it swells and shrinks slowly, and is torn in between)
				var swell := 0.07 * sin(u * 2.3 + s + i) + 0.035 * sin(u * 5.9 + s * 2.0)
				var bite := (0.09 * _h(n, s + 66 + i) if _h(n / 2, s + 67 + i) > 0.62 else 0.03 * _h(n, s + 68 + i)) - swell * 0.6 - 0.025
				out.append([u, to, v0 + (bite if i == 0 else -0.01), v0 + one - (bite if i > 0 else -0.01)])
				u = to
				n += 1
			continue
		out.append([u0, minf(split, u1), v0 - 0.01, v0 + one + 0.01])
		if u1 > split:
			out.append([split, u1, v0 + gap * 0.5, v0 + one - gap * 0.5])
	p["sheet"] = out
	return out


## Whether the sign of `p` covers the place `r` (along it, across it), tiles, as he strikes.
static func told_at(p: Dictionary, r: Vector2) -> bool:
	for b in _sheet(p):
		if r.x >= float(b[0]) and r.x <= float(b[1]) and r.y >= float(b[2]) and r.y <= float(b[3]):
			return true
	return false


## HIS WAY WHILE HE IS NOT TO BE SEEN: a wet brush pulled over the floor in one go. `p.pts`: [where, when], a step apart (censor_fight.gd _trail). Full and shining where it begins, its
## breadth swells and shrinks, on the bends it splits into its strands, and the further he goes the fewer of them still have ink; it dries from the old end toward the new.
const WAY_DRIES := 2.7
const WAY_STEP := 0.17
const STRANDS := 11
static func _way(P, p: Dictionary, t: float) -> void:
	var pts: Array = p["pts"]
	var n := pts.size()
	if n < 3:
		return
	var s := int(p["no"]) % 211
	var q := PackedVector2Array()
	for i in n:
		# (his steps smoothed: the brush drags after him)
		var sum := Vector2.ZERO
		var all := 0
		for d in range(-2, 3):
			if i + absi(d) < n and i - absi(d) >= 0:
				sum += pts[i + d][0]
				all += 1
		q.append(sum / all)
	var T := [PackedVector2Array(), PackedColorArray()]
	var Lt := [PackedVector2Array(), PackedColorArray()]
	# (for each step: each strand's middle, half its breadth, and what it has of ink)
	var was: Array = []
	for i in n:
		var f := (q[mini(n - 1, i + 1)] - q[maxi(0, i - 1)]).normalized()
		var f0 := (q[maxi(1, i)] - q[maxi(0, i - 1)]).normalized() if i > 0 else f
		var bend := 0.0
		if i > 1 and i < n - 2:
			bend = clampf(absf((q[i] - q[i - 2]).angle_to(q[i + 2] - q[i])) / 0.7, 0.0, 1.0)
		var side := (f + f0).normalized().orthogonal()
		var far := i * WAY_STEP
		var w := 0.37 * (1.0 + 0.24 * sin(far * 1.7 + s) + 0.13 * sin(far * 4.3 + s * 2.0)) * (0.62 + 0.38 * New._e(-0.1, 0.4, far)) * (1.0 + 0.4 * bend)
		w *= 0.62 + 0.38 * New._e(0.0, 0.6, (n - 1 - i) * WAY_STEP)
		var old := (t - float(pts[i][1])) / WAY_DRIES
		# (where he is now it is wet for a moment, however far he has come: there one strikes at him)
		var ink := lerpf(1.4, 0.72, clampf(far / 8.0, 0.0, 1.0)) + 0.4 * (1.0 - New._e(0.06, 0.24, old)) - 0.2 * bend - 1.25 * New._e(0.16, 1.0, old)
		var now: Array = []
		for j in STRANDS:
			var m := (j + 0.5) / STRANDS * 2.0 - 1.0
			# (what it needs to leave a mark here: changes slowly along it, so that what is left are long hairs)
			var x := far * 0.62 + j * 5.37
			var e := x - floorf(x)
			var need := lerpf(_h(int(floorf(x)), s + 71), _h(int(floorf(x)) + 1, s + 71), e * e * (3.0 - 2.0 * e)) * 0.86 + 0.14 * absf(m)
			var has := clampf((ink - need) * 4.0, 0.0, 1.0)
			# (its end is no edge: each strand leaves off where it will)
			has *= clampf(((n - 1 - i) * WAY_STEP - 0.6 * _h(j, s + 75)) * 3.5, 0.0, 1.0)
			var at := q[i] + side * (m * w + 0.02 * sin(far * 3.1 + j * 1.9))
			now.append([at, side * (w / STRANDS) * maxf(lerpf(1.45, 1.1, New._e(0.3, 3.0, far)), 1.35 - 2.0 * old) * (0.25 + 0.75 * has) * (1.0 - 0.35 * bend), has])
		if i > 0:
			var col := New.DEEP.lerp(Color("#1b2238"), New._e(0.35, 0.95, old))
			for j in STRANDS:
				var a: Array = was[j]
				var b: Array = now[j]
				if float(a[2]) <= 0.0 and float(b[2]) <= 0.0:
					continue
				_piece4(T, a[0] - a[1] * minf(1.0, float(a[2]) * 9.0), a[0] + a[1] * minf(1.0, float(a[2]) * 9.0), b[0] + b[1] * minf(1.0, float(b[2]) * 9.0), b[0] - b[1] * minf(1.0, float(b[2]) * 9.0), col)
				# (wet: long lights in it, many where it is full, and dull ones as it dries)
				var x2 := far * 0.9 + j * 3.1
				if float(b[2]) > 0.5 and old < 0.5 and _h(int(floorf(x2)), s + 73 + j) > 0.55 + 0.3 * clampf(far / 5.0, 0.0, 1.0) and x2 - floorf(x2) < 0.72:
					_piece4(Lt, a[0] - a[1] * 0.42, a[0] + a[1] * 0.42, b[0] + b[1] * 0.42, b[0] - b[1] * 0.42, New.LIT if old < 0.2 and j < STRANDS / 2 else Color("#40587a"))
		was = now
	for L in [T, Lt]:
		if L[0].size() > 0:
			RenderingServer.canvas_item_add_triangle_array(P.get_canvas_item(), PackedInt32Array(), L[0], L[1])


static func _piece4(T: Array, a: Vector2, b: Vector2, c: Vector2, d: Vector2, col: Color) -> void:
	var A := New._at(a)
	var C := New._at(c)
	T[0].append_array(PackedVector2Array([A, New._at(b), C, A, C, New._at(d)]))
	T[1].append_array(PackedColorArray([col, col, col, col, col, col]))


## The drops of its sign, `k` of its time gone: [along, across, how big (tiles), its own number 0 to 1]. Great ones in uneven rows, each in its own time; between and beside them small
## ones; toward its end they are drawn out along four hairs of the brush.
static func _drops(p: Dictionary, k: float) -> Array:
	var s := int(p["no"]) % 211
	# (what _stroke_step strikes: from half a tile behind its beginning to a fifth past its end; so far to either side)
	var a0 := -0.5
	var a1: float = float(p["a"]) + 0.2
	var wide: float = float(p["w"]) + A1.HERO_R * 0.5
	var big := wide / 0.77
	var n := ceili((a1 - a0) / 0.5)
	var out: Array = []
	for i in n:
		# (the rimmed great ones come first, the next lie half over them)
		for j: int in [0, 3, 1, 2, 4, 5, 6]:
			var id: int = i * 7 + j
			var h := _h(id, s)
			var small: bool = j > 3
			var u := a0 + (a1 - a0) * (i + 0.08 + 0.84 * _h(id, s + 3)) / n
			# (`dry`: how far into the end where the brush leaves the floor)
			var dry := smoothstep(0.76, 0.96, (u - a0) / (a1 - a0))
			# (each comes, and swells, in its own time; the last of them only as he strikes)
			var g := New._e(0.5 * h, 0.5 * h + 0.42, k)
			if g <= 0.0 or (small and dry > 0.5 and h > 0.6):
				continue
			var full := ((0.3 + 0.13 * _h(id, s + 1)) * lerpf(1.0, 0.72, dry) if not small else 0.06 + 0.13 * _h(id, s + 1) * _h(id, s + 2)) * big
			var v := ((j - 1.5) / 1.5 * (wide - full * 0.86) + 0.1 * (_h(id, s + 5) - 0.5)) if not small else (_h(id, s + 5) * 2.0 - 1.0) * (wide - full * 0.4)
			out.append([clampf(u, a0 + full * 0.92, a1 - full * (0.96 - 0.28 * dry)), clampf(v, -(wide - full * 0.92), wide - full * 0.92), full * (0.16 + 0.84 * g), _h(id, s + 13)])
	return out


## IT RUNS HOME, IN THE LIGHT: its far end first, drawn in along itself; and from where it began, a thin run of it on over the stones and under his hem.
static func _runs_home(P, p: Dictionary, o: Vector2, f: Vector2, long: float, half: float, k: float) -> void:
	var row := int(absf(o.x * 3.0 + o.y * 5.0)) % 4
	var far := 1.0 - New._e(0.0, 0.8, k)
	if far > 0.02:
		New._straight(P, o, f, long, half * (1.0 - 0.45 * k), 0.0, far, New.WET + row, Color.WHITE)
		New._straight(P, o, f, long, half * (1.0 - 0.45 * k), 0.0, far, New.LIGHT + row, Color.WHITE)
	if not _here(p) or p["src"].dead or p["src"].h2.get("hid") == true or float(p["src"].h2.high) > 4.0:
		return
	var to: Vector2 = p["src"].world - o
	if to.length() < 0.7:
		return
	# (it leaves along the stroke and bends to him)
	var head := New._e(0.05, 0.5, k)
	var tail := New._e(0.72, 1.0, k)
	var n := 12
	var was: Array = []
	for j in n + 1:
		var u := lerpf(tail, head, float(j) / n)
		var q := o + to * u + to.orthogonal() * 0.2 * sin(PI * u) + to.normalized().orthogonal() * 0.08 * sin(u * 13.0)
		var w := 0.2 * (0.45 + 0.55 * sin(PI * clampf(0.12 + 0.8 * j / n, 0.0, 1.0)))
		var d := to.normalized().orthogonal() * w
		var c := [New._at(q + d), New._at(q - d)]
		if not was.is_empty():
			New._tri(P, was[0], was[1], c[1], New.DEEP)
			New._tri(P, was[0], c[1], c[0], New.DEEP)
			if j % 4 > 1:
				P.draw_line(was[0] if was[0].y < was[1].y else was[1], c[0] if c[0].y < c[1].y else c[1], New.LIT, 1.0)
		was = c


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


## HIS HEM OVER THE STONES: tongues of wet ink out of his robe's foot, two to three tiles from end to end, each coming after him in its own time; thrown up and
## out as he strikes.
static func _skirt(P, m) -> void:
	var h2 = m.h2
	if h2.hid or h2.hem.is_empty():
		return
	var z: float = h2.high * 2.0
	var foot := New._at(m.world, z)
	var body := PackedVector2Array()
	for i in 20:
		var a := TAU * i / 20.0
		body.append(foot + Vector2(cos(a) * 40.0, sin(a) * 20.0) * (0.93 + 0.1 * sin(a * 5.0 + h2.clock)))
	P.draw_colored_polygon(body, New.DEEP)
	# (far ones first)
	for back in [true, false]:
		for i in h2.hem.size():
			var end: Vector2 = h2.hem[i]
			var f: Vector2 = end - m.world
			if (f.x + f.y < 0.0) != back or f.length() < 0.2:
				continue
			var side := f.orthogonal().normalized()
			var up: float = 34.0 * h2.flung * (0.4 + 0.6 * _h(i, 77))
			var bend := side * 0.34 * sin(h2.clock * 1.3 + i * 2.1)
			var w := 0.3 + 0.16 * _h(i, 78)
			# (it runs, as wet ink does: broad where it leaves the robe, drawn thin, and a round drop at its end)
			var was0 := Vector2.ZERO
			var was1 := Vector2.ZERO
			for k in 7:
				var u := k / 6.0
				var at: Vector2 = m.world + f * u + bend * u * u
				var wide := w * (1.0 - 0.82 * smoothstep(0.1, 1.0, u))
				var c0 := New._at(at + side * wide, z + up * u * u)
				var c1 := New._at(at - side * wide, z + up * u * u)
				if k > 0:
					New._tri(P, was0, was1, c1, New.DEEP)
					New._tri(P, was0, c1, c0, New.DEEP)
					if k > 1 and k < 6 and i % 3 != 1:
						P.draw_line((was0 if was0.y < was1.y else was1) + Vector2(0, 1), (c0 if c0.y < c1.y else c1) + Vector2(0, 1), New.LIT, 2.0)
				was0 = c0
				was1 = c1
			var tip := (was0 + was1) / 2.0
			var r := 2.0 + 2.5 * _h(i, 79)
			P.draw_set_transform(tip.round(), 0.0, Vector2(1.7, 0.8))
			P.draw_circle(Vector2.ZERO, r, New.DEEP)
			P.draw_rect(Rect2(-r * 0.5, -r * 0.6, r * 0.7, 1.6), New.LIT)
			P.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


## HIS HEM ON THE STONES, IN THE LIGHT: no legs of ink about him but one wet pool he stands in, that comes after him: round-lobed, longest where he came from, thrown
## wide as he strikes; the light on its upper lips, broken.
static func _hem_pool(P, m) -> void:
	var h2 = m.h2
	if h2.hid or h2.hem.is_empty():
		return
	var n: int = h2.hem.size()
	var z: float = h2.high * 2.0
	var lag := Vector2.ZERO
	for q in h2.hem:
		lag += ((q as Vector2) - m.world) / n
	# (hurrying, it is drawn out behind him as one long tongue, not as many: they were a black star)
	var fast := smoothstep(0.35, 1.0, lag.length())
	lag = lag.limit_length(1.3)
	var pts := PackedVector2Array()
	var ways: Array = []
	for i in n * 4:
		var u := i / 4.0
		var k := int(u)
		var e := u - k
		# (between two lobes it draws in, softly)
		var a: Vector2 = (h2.hem[k] as Vector2) - m.world
		var b: Vector2 = (h2.hem[(k + 1) % n] as Vector2) - m.world
		var way := a.lerp(b, e).normalized().lerp(Vector2.from_angle(TAU * u / n), fast).normalized()
		var big := lerpf(lerpf(a.length(), b.length(), e), 1.2, fast)
		var lobe := 0.5 + 0.5 * cos(TAU * e)
		var r: float = (0.74 + 0.2 * big + 0.14 * lobe * (0.4 + _h(k, 78))) * (1.0 + 0.3 * h2.flung) + maxf(0.0, way.dot(lag)) * lerpf(0.8 + 0.7 * lobe, 1.25 * pow(maxf(0.0, way.dot(lag.normalized())), 2.0) + 0.12 * lobe, fast)
		ways.append([way, r])
		pts.append(New._at(m.world + way * r, z))
	# (a fan from his foot: it may draw in as far as it likes)
	var foot := New._at(m.world, z)
	for i in pts.size():
		New._tri(P, foot, pts[i], pts[(i + 1) % pts.size()], New.DEEP)
	for i in pts.size():
		var w: Vector2 = ways[i][0]
		# (all round, broken, so that he stands off his own ink: strongest on its far side, where the light lies)
		var near: bool = w.x + w.y > 0.25
		if _h(i / 3, 79) < (0.3 if not near else 0.36):
			continue
		var c0 := New._at(m.world + w * (float(ways[i][1]) - 0.1), z)
		var j := (i + 1) % pts.size()
		var c1 := New._at(m.world + (ways[j][0] as Vector2) * (float(ways[j][1]) - 0.1), z)
		P.draw_line(c0.round(), c1.round(), New.LIT if _h(i / 3, 80) > (0.45 if not near else 0.7) else Color("#40587a"), 2.0)
	# (as he strikes it is thrown up off his hem, torn)
	if h2.flung > 0.05:
		for i in n:
			if _h(i, 77) < 0.45:
				continue
			var f: Vector2 = ((h2.hem[i] as Vector2) - m.world).normalized()
			New._thrown(P, m.world + f * 1.0 + f.orthogonal() * 0.3, m.world + f * 1.0 - f.orthogonal() * 0.3, f, 1.0 - 0.75 * h2.flung, 46.0 * _h(i, 81), i * 3 + 5)


## ALL THE INK OF THE HALL TO HIM, IN THE LIGHT: strokes of his own great brush that come loose from the stones and run home, ALL BENT THE SAME WAY ROUND, no two as long
## or as broad, some broken; fat toward him, out in bristles where they come from.
const HOME := [[0.0, 10.2, 0.78, 0.0], [0.6, 6.6, 0.56, 0.0], [1.0, 9.0, 0.86, 0.62], [1.75, 10.6, 0.66, 0.0], [2.3, 5.8, 0.6, 0.0], [2.75, 9.8, 0.84, 0.5], [3.5, 8.2, 0.66, 0.0], [4.0, 11.0, 0.9, 0.0], [4.7, 6.4, 0.54, 0.0], [5.15, 10.0, 0.78, 0.44], [5.8, 7.6, 0.62, 0.0]]
static func _run_home(P, p: Dictionary) -> void:
	var u := clampf(float(p["t"]) / float(p["dur"]), 0.0, 1.0)
	var m := Vector2(p["x"], p["y"])
	for i in HOME.size():
		var H: Array = HOME[i]
		# (`s`: 0 far out, 1 under his hem. Its head sets off, its tail comes after)
		var head := New._e(0.0, 0.34 + 0.12 * _h(i, 2), u)
		var tail := New._e(0.6 + 0.1 * _h(i, 4), 1.0, u)
		if head <= tail + 0.02:
			continue
		var row := i % 4
		var was := []
		for j in 25:
			var s := lerpf(tail, head, j / 24.0)
			var r := lerpf(float(H[1]), 0.35, pow(s, 0.9))
			var a: float = float(H[0]) + 1.95 * pow(s, 1.25) + 0.07 * sin(s * 11.0 + i)
			var q := m + Vector2.from_angle(a) * r
			var w: float = float(H[2]) * (0.22 + 0.78 * sin(PI * clampf(0.16 + 0.8 * s, 0.0, 1.0))) * (0.9 + 0.16 * sin(s * 17.0 + i * 2.0))
			var broken: bool = float(H[3]) > 0.0 and absf(s - float(H[3])) < 0.035
			if not HALL.has_point(q) or broken:
				was = []
				continue
			# (the stroke's picture begins where the brush was set down, that is at him; it ends in hairs where it is torn)
			var at := clampf(1.0 - 0.94 * (s - tail) / maxf(0.05, 1.0 - tail) - 0.03, 0.02, 0.985)
			var out := Vector2.from_angle(a)
			var c := [New._at(q + out * w * New.ROOM), New._at(q - out * w * New.ROOM), at, out]
			if not was.is_empty():
				New._piece(P, was[0], c[0], c[1], was[1], was[2], c[2], New.WET + row, Color.WHITE)
				# (the light on the lip that is turned from us)
				var up: bool = out.x + out.y < 0.0
				if up:
					New._piece(P, was[0], c[0], c[1], was[1], was[2], c[2], New.LIGHT + row, Color.WHITE)
				else:
					New._piece(P, was[1], c[1], c[0], was[0], was[2], c[2], New.LIGHT + row, Color.WHITE)
			was = c
	# (and he stands in the more of it)
	var pool := PackedVector2Array()
	for i in 30:
		pool.append(New._at(m + Vector2.from_angle(TAU * i / 30.0) * (0.62 + 0.42 * New._e(0.3, 1.0, u)) * (0.9 + 0.16 * sin(i * 1.26 + u * 5.0) + 0.08 * _h(i, 12))))
	P.draw_colored_polygon(pool, New.DEEP)


## One of the new fire's flames (`n`), its foot at `q`, so tall; in its own colours, or in `col`.
static func _flame(c: CanvasItem, n: int, t: float, q: Vector2, size: float, col = null, a := 1.0) -> void:
	var f := posmod(floori(t * 16.0) + n * 5, 12)
	var row := n % 5 + (0 if col == null else 5)
	var sz := Vector2(48, 68) * size
	c.draw_texture_rect_region(FLAMES, Rect2((q - Vector2(24.0, 66.0) * size).round(), sz.round()), Rect2(f * 48, row * 68, 48, 68), Color(1, 1, 1, a) if col == null else Color(col, a))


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
			# (ink that burns: tall where the brush was set down, lower and lower along it, the last of it embers; the smoke of it black)
			var n := int(long * 3.4)
			for i in n:
				var v := 1.0 - 2.0 * (i + 0.5) / n
				var u := fposmod(i * 0.618 + 0.1 * _h(i, s), 1.0)
				var lean := 1.0 if side.x + side.y > 0.0 else -1.0
				var q := New._at(o + f * long * (0.03 + 0.92 * u) + side * half * -v * lean * 0.8)
				# (it dies from its far end back to where he stood)
				var life := clampf((3.4 - 2.3 * u - t) / 0.7, 0.0, 1.0) * fade
				var big := lerpf(1.3, 0.42, pow(u, 0.7)) * (0.75 + 0.5 * _h(i, s + 4)) * life * smoothstep(-0.02, 0.1, t - 0.12 * u)
				if big > 0.16:
					_flame(P, i + s, t + i * 0.17, q, big)
				elif t < 7.0 and fade > 0.0:
					P.draw_rect(Rect2(q.round(), Vector2(3, 2)), FIRE[1 + (i + flick / 3) % 2])
			for i in 9:
				var life := fposmod(t * 0.55 + _h(i, s + 21), 1.0)
				var u := 0.75 * _h(i, s + 22)
				if t > 3.6 - 2.0 * u:
					continue
				var q := New._at(o + f * long * u, 34.0 + 74.0 * life) + Vector2(12.0 * sin(life * 5.0 + i), 0)
				var r := 5.0 + 11.0 * life
				P.draw_circle(q.round(), r, Color(0.05, 0.045, 0.07, 0.5 * (1.0 - life) * fade))
				P.draw_circle((q + Vector2(r * 0.7, 3)).round(), r * 0.7, Color(0.05, 0.045, 0.07, 0.42 * (1.0 - life) * fade))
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
			if Busts.here():
				# (among marbles that are things its band lies on the floor, under whatever stands there: `draw`; here only what it throws up against them)
				_against(c, p, HUSH_RUNS * t)
				return
			if Anew.IN_LIGHT:
				_hush_band(P, c, p, HUSH_RUNS * t, 1.0 - clampf((HUSH_RUNS * t - float(p["a"])) / 3.0, 0.0, 1.0))
				return
			_crest(P, c, p, minf(float(p["a"]), HUSH_RUNS * t), 24.0, 1.0 - clampf((HUSH_RUNS * t - float(p["a"])) / 3.0, 0.0, 1.0), true)
		"cens:flood":
			if Anew.IN_LIGHT:
				_stand_up(P, p, t)
				return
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
			var q := New._at(m.world, m.h2.high * 2.0) + Anew.brush(m)
			var shake := 0.0
			if H.has("shake"):
				var since: float = float(m.h2.clock) - float(H["shake"])
				if since < 0.25:
					shake = (0.25 - since) * 40.0 * sin(since * 70.0)
			# (it can be won back now: it flares white-hot, more with each blow)
			var hot := 0.0
			if float(H["glow"]) > 0.0:
				hot = 0.55 + 0.2 * sin(t * 16.0) + 0.12 * float(H["n"])
			q.x += shake
			if Busts.here():
				# (it takes fire: up at once, and then as high as it burns; no sign beside it)
				var since: float = float(m.h2.clock) - float(H.get("from", 0.0)) - 0.26
				_torch(c, H, q, t, 0.35 + 0.9 * maxf(0.0, 1.0 - since / 0.3), 0.55)
				_dripping(c, H, q, t)
				return
			_torch(c, H, q, t, hot)
			_sign(c, H["w"], q + Vector2(30.0, -34.0), 1.0, 0.4 + 0.6 * minf(1.0, hot * 1.4))
			_dripping(c, H, q, t)


## THE WHOLE HEAD OF THE BRUSH BURNS WITH THE WORD, as big as his own head: fire, ice, sparks, rot; any other word a flame of its colour.
static func _torch(c: CanvasItem, H: Dictionary, q: Vector2, t: float, hot: float, wide := 1.0) -> void:
	var col := Word.colour(H["w"])
	var big := 1.0 + 0.3 * hot
	_glow_at(c, q, 92.0 * big * wide, col, 0.5, 1.0)
	_glow_at(c, q, 44.0 * big * (0.4 + 0.6 * wide), col.lerp(Color.WHITE, 0.45 + 0.5 * hot), 0.7, 1.0)
	match str(H["el"]):
		"fire":
			for i in 3:
				_flame(c, i * 2 + 1, t * 1.15 + i * 0.3, q + Vector2([-9.0, 9.0, 0.0][i], [12.0, 13.0, 19.0][i]), [0.8, 0.74, 1.05][i] * big)
			if hot > 0.0:
				_flame(c, 7, t * 1.4, q + Vector2(0, 17), 0.8 * big, Color(1, 1, 0.94), minf(1.0, hot))
		"frost":
			for i in 13:
				var a := TAU * i / 13.0 + 0.2 * sin(i * 7.0)
				var l := (14.0 + 17.0 * _h(i, 5)) * big * (1.0 if a > PI else 0.72)
				var f := Vector2(cos(a), sin(a))
				var w := f.orthogonal() * (3.5 + 3.0 * _h(i, 6))
				New._tri(c, q + w, q - w, q + f * l, (ICE[3] if i % 2 == 0 else ICE[2]).lerp(Color.WHITE, hot))
				New._tri(c, q, q - w, q + f * l, ICE[1].lerp(Color.WHITE, hot))
			for i in 4:
				var life := fposmod(t * 0.9 + i * 0.25, 1.0)
				c.draw_rect(Rect2((q + Vector2(26.0 * (_h(i, 8) - 0.5), 8.0 + 40.0 * life)).round(), Vector2(3, 3)), Color(ICE[3], 1.0 - life))
		"lightning":
			c.draw_circle(q, 10.0 * big, BOLT[2].lerp(Color.WHITE, hot))
			for i in 7:
				var a := TAU * i / 7.0 + floorf(t * 14.0) * 1.7
				var was := q
				for j in 4:
					var to := q + Vector2.from_angle(a + 0.7 * (_h(i + j * 9, floori(t * 14.0)) - 0.5)) * (9.0 * (j + 1)) * big
					c.draw_line(was, to, BOLT[2] if j < 2 else BOLT[1], 4.0 if j < 2 else 2.0)
					c.draw_line(was, to, BOLT[3], 1.0)
					was = to
		"poison":
			for i in 12:
				var life := fposmod(t * (0.7 + 0.5 * _h(i, 3)) + _h(i, 4), 1.0)
				var r := (5.0 + 8.0 * _h(i, 5)) * sin(life * PI) * big
				var at := q + Vector2(34.0 * (_h(i, 6) - 0.5), 14.0 - 34.0 * life)
				if r > 1.0:
					c.draw_circle(at, r + 1.5, BANE[0])
					c.draw_circle(at, r, BANE[1 + i % 2].lerp(Color.WHITE, hot * 0.7))
					c.draw_rect(Rect2((at - Vector2(r * 0.4, r * 0.6)).round(), Vector2(3, 2)), BANE[3])
			for i in 4:
				var life := fposmod(t * 0.8 + i * 0.27, 1.0)
				c.draw_rect(Rect2((q + Vector2(9.0 * i - 14.0, 10.0 + 50.0 * life * life)).round(), Vector2(3, 10)), Color(BANE[2], 1.0 - life))
		_:
			for i in 3:
				_flame(c, i * 2 + 1, t + i * 0.3, q + Vector2([-9.0, 9.0, 0.0][i], [12.0, 13.0, 19.0][i]), [0.8, 0.74, 1.05][i] * big, col.lerp(Color.WHITE, 0.15 + 0.75 * hot))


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


## The flood's wall, among what stands; gone with its mark.
static func _stand_up(P, p: Dictionary, t: float) -> void:
	if not _here(p):
		return
	var m := Vector2(p["x"], p["y"])
	var w = p["src"].get_meta("flood_wall") if p["src"].has_meta("flood_wall") else null
	if w == null or not is_instance_valid(w):
		w = Flood.new(p["src"].get_parent())
		p["src"].set_meta("flood_wall", w)
		p["src"].add_child(w)
	var R := 0.6 + FLOOD_RUNS * t
	w.tell(m, R, t, 1.0 - clampf((R - float(p["a"]) - 2.0) / 2.0, 0.0, 1.0), func(f: Vector2) -> float: return _in_hall(m, f, 40.0))


## THE HUSH ROLLS OUT, AS HIS PAGE HAS IT: one thick band of ink round him, laid with one turn of the great brush: as broad as the hero is tall where it was set down (up the picture, at
## our left), thinner the way round, and it does not quite close; its outer edge a torn crest of teeth, thrown forward. Where a bust stands before it it is broken: behind it, nothing.
const BAND_FROM := 3.35
static func _hush_band(P, c: CanvasItem, p: Dictionary, R: float, k: float) -> void:
	if k <= 0.0 or R < 0.25:
		return
	var m := Vector2(p["x"], p["y"])
	var t: float = p["t"]
	var see: Rect2 = Rect2(P.get_viewport().get_canvas_transform().affine_inverse() * Vector2.ZERO, P.get_viewport_rect().size).grow(120.0)
	var n := clampi(int(R * 26.0), 60, 330)
	var was: Array = []
	for i in n + 1:
		var u := float(i) / n
		var a := BAND_FROM - TAU * 0.965 * u
		var f := Vector2.from_angle(a)
		# (it begins in a point, no straight cut; fat, then ever thinner, at its end run out to a hair; the hand leans on it twice)
		var fat := (1.62 - 0.92 * pow(u, 0.85) + 0.12 * sin(u * 17.0)) * sqrt(minf(1.0, u * 19.0)) * minf(1.0, (1.0 - u) * 14.0) * minf(1.0, R * 0.6) * (0.35 + 0.65 * k)
		var out := R + 0.14 * (_h(i / 3, 5) - 0.5)
		var inn := maxf(0.0, out - fat)
		var foot := m + f * out
		var here: bool = _in_hall(m, f, out) >= out - 0.05 and not Light.lee(m, foot) and see.has_point(New._at(foot))
		if not here:
			was = []
			continue
		var c0 := [New._at(foot), New._at(m + f * inn)]
		if not was.is_empty():
			New._tri(c, was[0], c0[0], c0[1], New.DEEP)
			New._tri(c, was[0], c0[1], was[1], New.DEEP)
			# (its teeth: close, no two alike, all thrown the way it goes and a little round with the turn; on every third the light)
			var d: Vector2 = c0[0] - was[0]
			var tooth := (0.2 + 0.62 * pow(_h(i, 23), 1.6)) * (0.45 + 0.6 * minf(1.0, fat)) * (0.85 + 0.15 * sin(t * 15.0 + i))
			var tip := New._at(m + Vector2.from_angle(a - 0.1 / maxf(1.0, R)) * (out + tooth)) - Vector2(0, 7.0 * fat)
			New._tri(c, was[0] - d * 0.35, c0[0] + d * 0.35, tip, New.DEEP)
			if i % 3 == 0:
				c.draw_line(was[0].lerp(tip, 0.25), tip, New.LIT if _h(i, 24) > 0.5 else Color("#40587a"), 1.0)
			# (and on the band itself, long and broken, the light of a wet stroke)
			if fat > 0.4 and _h(i / 9, 29) > 0.55:
				var q := 0.72 + 0.12 * sin(u * 23.0)
				c.draw_line(was[1].lerp(was[0], q), c0[1].lerp(c0[0], q), Color("#40587a") if _h(i / 9, 30) > 0.4 else New.LIT, 1.0)
		was = c0
	# (what flies off it)
	for i in 34:
		var a := BAND_FROM - TAU * 0.6 * _h(i, 33)
		var life := fposmod(t * 1.7 + _h(i, 34), 1.0)
		var w := m + Vector2.from_angle(a) * (R + 0.4 + 0.9 * life)
		if not HALL.has_point(w) or Light.lee(m, w):
			continue
		var s := 2.0 + floorf(3.0 * _h(i, 35) * (1.0 - life))
		c.draw_rect(Rect2((New._at(w) - Vector2(0, 26.0 * sin(PI * life) + 4.0)).round(), Vector2(s + 1.0, s)), Color(New.DEEP, k))


## WHERE THE HUSH COMES TO A MARBLE IT RUNS UP AGAINST IT: fingers of ink up the side it comes from, no two alike, that stop and run down again, and drops thrown back off it
## (only on the sides we see; on the others it is behind it).
static func _against(c: CanvasItem, p: Dictionary, R: float) -> void:
	var m := Vector2(p["x"], p["y"])
	for b in Busts.live.list:
		if int(b["is"]) == Busts.BROKE:
			continue
		var at: Vector2 = b["at"]
		var from := (m - at).normalized()
		var r: float = float(b["r"]) + 0.04
		var t := (R - at.distance_to(m) + r) / HUSH_RUNS
		if t <= 0.0 or t >= 1.15 or R - at.distance_to(m) + r > float(p["a"]) + 3.0:
			continue
		var great: bool = b["great"]
		var n := 9 if great else 6
		var up := sin(PI * 0.5 * minf(1.0, t / 0.09)) * (1.0 - 0.85 * clampf((t - 0.2) / 0.95, 0.0, 1.0))
		var no: int = int(b["i"]) * 7
		for i in n:
			var v := (i + 0.5) / n * 2.0 - 1.0
			var out := from.rotated(v * 1.25)
			if out.x + out.y < 0.1:
				continue
			# (a great one's block is square)
			var foot := New._at(at + (out * r if not great else out * (r / maxf(absf(out.x), absf(out.y)))))
			var high := (10.0 + 17.0 * _h(i, no)) * (1.0 - 0.55 * absf(v)) * up * (1.3 if great else 1.0)
			var w := (2.0 + 2.5 * _h(i, no + 1)) * (1.2 if great else 1.0)
			New._tri(c, foot - Vector2(w, -1), foot + Vector2(w, 1), foot + Vector2(2.0 * (_h(i, no + 2) - 0.5), -high), New.DEEP)
			if i % 2 == 1 and high > 8.0:
				c.draw_line(foot + Vector2(-w * 0.3, -2), foot + Vector2(0, -high * 0.7), Color("#40587a") if _h(i, no + 3) > 0.4 else New.LIT, 1.0)
		if t < 0.4:
			for i in 7:
				var u := t / (0.2 + 0.2 * _h(i, no + 20))
				if u >= 1.0:
					continue
				var way := from.rotated(_h(i, no + 21) * 2.6 - 1.3)
				var q := New._at(at + from * r + way * 0.95 * u * (0.4 + _h(i, no + 22)), 44.0 * u * (1.0 - u) * (1.0 + 1.8 * _h(i, no + 23)) + 3.0)
				var s := 1.5 + 2.5 * _h(i, no + 24)
				c.draw_rect(Rect2(q.round(), Vector2(s + 1.0, s)), New.DEEP)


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
			# (he is dead: all five are there again)
			if p["src"].dead:
				var q5 := _shaft(i, S, 0.0, SHAFT_Z)
				_quad(c, q5, [Color(1.0, 0.98, 0.9, 0.05 * L.shown), Color(1.0, 0.98, 0.9, 0.05 * L.shown), Color(1.0, 0.98, 0.9, 0.2 * L.shown), Color(1.0, 0.98, 0.9, 0.2 * L.shown)])
				continue
			# (struck out, it goes from where the stroke is, down)
			var left: float = L.shafts[i]
			if left <= 0.0:
				continue
			var q := _shaft(i, S, 0.0, SHAFT_Z)
			var a := Color(1.0, 0.98, 0.9, 0.2 * L.shown)
			if Anew.IN_LIGHT:
				# (a shaft is panes of light with thin dark between, its edges hard)
				for w in [[0.0, 0.3, 0.3], [0.3, 0.36, 0.14], [0.36, 0.78, 0.36], [0.82, 1.0, 0.24]]:
					var hi := Color(a, float(w[2]) * L.shown)
					var lo := Color(a, float(w[2]) * 0.5 * L.shown)
					_quad(c, [q[0].lerp(q[1], w[0]), q[0].lerp(q[1], w[1]), q[3].lerp(q[2], w[1]), q[3].lerp(q[2], w[0])], [lo, lo, hi, hi])
				continue
			_quad(c, q, [Color(a, a.a * 0.5), Color(a, a.a * 0.5), Color(a, a.a), Color(a, a.a)])
	for b in L.beams:
		_beam(P, c, L, b, t)


static func _heads(g: int) -> Array:
	return Light.GROUPS[g][1].map(func(f): return New._at(Vector2(f[0], f[1]), float(f[2]) * 39.2))


## Two eyes in each face struck out: ink runs from them, they open, they are light.
static func _eyes(c: CanvasItem, g: int, k: float, t: float) -> void:
	# (his sculptures as things: their own ink, their own lids; here only their light: act2/censor_busts.gd)
	var things: bool = Light.GROUPS[g].size() > 2
	for q in _heads(g):
		if things:
			if k > 0.0:
				# (a colossal head's is a lamp)
				_glow_at(c, q, 26.0 if float(Light.GROUPS[g][2]) < 0.7 or g < 4 else 52.0, Color("#ffd678"), 0.34 * k, 1.0)
			continue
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
	if k <= 0.0 or not Light.whole(g):
		return
	var o: Vector2 = Light.GROUPS[g][0]
	var f: Vector2 = b["dir"]
	var side := f.orthogonal()
	var long := _in_hall(o, f, float(Light.BEAM["long"]))
	var from := New._at(o, Light.high(g) * 39.2)
	if b.has("burns"):
		_burns(c, b, from, New._at(b["at"] if b.has("at") and b["at"] is Vector2 else o + f * long * 0.7), k, _t)
		return
	var far := lerpf(float(Light.BEAM["near"]), float(Light.BEAM["far"]), long / float(Light.BEAM["long"])) * k
	# (light in the air: from the eyes to the strip it lies on; strongest at the eyes)
	var hot := Color(1.0, 0.9, 0.62, 0.42 * k)
	var a := New._at(o + f * long + side * far)
	var d := New._at(o + f * long - side * far)
	if Anew.IN_LIGHT:
		# (it stops at whom it meets, in the pool that lies about him: censor_anew_hall.gd _stops)
		if b.has("stop"):
			var q: Vector2 = b["at"]
			var broad := lerpf(far, 1.4, float(b.get("pool", 0.0))) * k
			a = New._at(q + side * broad + f * 0.2)
			d = New._at(q - side * broad + f * 0.2)
		_blades(c, from, a, d, k, _t)
		return
	_quad(c, [from - Vector2(0, 7), from + Vector2(0, 7), a if a.y > d.y else d, d if a.y > d.y else a], [hot, hot, Color(hot, 0.0), Color(hot, 0.0)])
	# (in today's hall, that has no light of its own to change, the strip itself)
	if P.hero.monsters.main.get("prison_anew") == null:
		var n0 := float(Light.BEAM["near"]) * k
		var pale := Color(1.0, 0.92, 0.7, 0.3 * k)
		_quad(c, [New._at(o + f * 0.3 + side * n0), New._at(o + f * 0.3 - side * n0), d, a], [pale, pale, pale, pale])


## A LOOK IN THE AIR, IN THE LIGHT: from two eyes a blade of light that is made of blades, with dark between; strong at the eyes, thin where it lands. `a`, `d`: the two corners
## of the strip it lies on, far off.
const BLADES := [[0.0, 0.17, 0.3], [0.17, 0.24, 0.12], [0.24, 0.52, 0.36], [0.52, 0.6, 0.14], [0.6, 0.83, 0.28], [0.88, 1.0, 0.2]]
static func _blades(c: CanvasItem, from: Vector2, a: Vector2, d: Vector2, k: float, t: float) -> void:
	for i in BLADES.size():
		var B: Array = BLADES[i]
		var s := 0.03 * sin(t * 0.7 + i * 2.0)
		var u0 := clampf(float(B[0]) + s, 0.0, 1.0)
		var u1 := clampf(float(B[1]) + s, 0.0, 1.0)
		var e0 := from + Vector2(0, lerpf(-6.0, 6.0, u0))
		var e1 := from + Vector2(0, lerpf(-6.0, 6.0, u1))
		if a.y > d.y:
			e0 = from + Vector2(0, lerpf(6.0, -6.0, u0))
			e1 = from + Vector2(0, lerpf(6.0, -6.0, u1))
		var f0 := a.lerp(d, u0)
		var f1 := a.lerp(d, u1)
		# (in lengths, each a little fainter: steps, no soft fall-off; no two blades step at one place)
		var o := 0.03 * sin(i * 2.4)
		for q in [[0.0, 0.12 + o, 1.6], [0.12 + o, 0.26 + o, 1.3], [0.26 + o, 0.43 + o, 1.05], [0.43 + o, 0.62 + o, 0.82], [0.62 + o, 0.82 + o, 0.64], [0.82 + o, 1.0, 0.5]]:
			var col := Color(1.0, 0.92, 0.68, float(B[2]) * float(q[2]) * k)
			_quad(c, [e0.lerp(f0, q[0]), e1.lerp(f1, q[0]), e1.lerp(f1, q[1]), e0.lerp(f0, q[1])], [col, col, col, col])


## ITS LOOK LEAVES THE FLOOR AND GOES UP to his ink across the day (`hole`: where it meets it), in a fifth of a second, narrow and strong; and burns there (censor_sculpture_marks.gd _burnt) till the light is through.
static func _burns(c: CanvasItem, b: Dictionary, from: Vector2, was: Vector2, k: float, t: float) -> void:
	var u: float = b["burns"]
	var h: Vector3 = b["hole"]
	var to := New._at(Vector2(h.x, h.y), h.z * 39.2)
	var on := New._e(0.0, 0.2, u)
	# (round, not straight across: its way is a turn of the head)
	var at := from + (was - from).normalized().slerp((to - from).normalized(), on) * lerpf(was.distance_to(from), to.distance_to(from), on) if was.distance_to(from) > 1.0 else to
	var out := (1.0 - New._e(0.85, 1.15, u)) * k
	var w := (at - from).orthogonal().normalized() * lerpf(26.0, 13.0, on)
	_blades(c, from, at + w, at - w, minf(1.6, 1.0 + 0.8 * on) * out, t)
	_glow_at(c, from, 34.0 + 16.0 * on, Color("#fff0c0"), 0.5 * out, 1.0)


## THE STROKE THROUGH A SHAFT: across it up there, from him over the rows; it hangs, and runs down.
static func _shaft_cut(c: CanvasItem, p: Dictionary, t: float) -> void:
	if Anew.IN_LIGHT:
		_shaft_struck(c, p, t)
		return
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


## IN THE LIGHT, AS ON HIS PAGE: the stroke begins at the bristles and is drawn by them (tools/censor_shaft_stroke.ts), down through the shaft on the slant the day itself falls
## with, fat where it begins, torn into hairs at its end. Over it the shaft still shines, under it is dark; then the rest of the shaft is gone too; ink drops off it and falls.
const CUT_RUNS := 0.16
const CUT_WAY := Vector2(0.979, 0.203)
static func _shaft_struck(c: CanvasItem, p: Dictionary, t: float) -> void:
	var m = p["src"]
	if not p.has("tip"):
		p["tip"] = New._at(m.world, float(p["z"])) + Anew.brush(m)
	var o: Vector2 = p["tip"]
	var i := int(p["a"])
	var over := 1.0 - New._e(0.5, 0.78, t)
	if over > 0.0:
		var q := _shaft(i, Vector2(p["sx"], p["sy"]), 0.0, SHAFT_Z)
		var cut := func(a: Vector2, b: Vector2) -> Vector2:
			return a.lerp(b, clampf((o + Vector2(0, -3) - a).cross(CUT_WAY) / (b - a).cross(CUT_WAY), 0.0, 1.0))
		for w in [[0.0, 0.3, 0.42], [0.3, 0.36, 0.18], [0.36, 0.78, 0.5], [0.82, 1.0, 0.32]]:
			var lo := Color(1.0, 0.98, 0.9, float(w[2]) * over)
			var l0: Vector2 = q[0].lerp(q[1], w[0])
			var l1: Vector2 = q[0].lerp(q[1], w[1])
			var h0: Vector2 = q[3].lerp(q[2], w[0])
			var h1: Vector2 = q[3].lerp(q[2], w[1])
			_quad(c, [cut.call(l0, h0), cut.call(l1, h1), h1, h0], [lo, lo, lo, lo])
	var run := clampf(t / CUT_RUNS, 0.0, 1.0)
	var left := 1.0 - New._e(0.95, 1.5, t)
	var sag := 10.0 * New._e(0.75, 1.5, t)
	c.draw_set_transform(o + Vector2(0, sag), CUT_WAY.angle())
	# (as it goes, it goes from its torn end back, and thins)
	var long := 480.0 * run
	c.draw_texture_rect_region(SHAFT_ART, Rect2(-20, -44, long, 112), Rect2(0, 112 * (i % 5), long, 112), Color(1, 1, 1, left))
	c.draw_set_transform(Vector2.ZERO)
	for n in 22:
		var u := t - 0.14 - 0.75 * _h(n, 51 + i)
		if u <= 0.0:
			continue
		var at := o + CUT_WAY * (10.0 + 330.0 * _h(n, 52 + i)) + Vector2(0, 26.0 + 30.0 * u + 330.0 * u * u)
		var big := 2.0 + 2.0 * float(n % 3 == 0)
		var a := 1.0 - New._e(0.55, 0.75, u)
		c.draw_rect(Rect2(at.round(), Vector2(big, big * 2.0 + 14.0 * u)), Color(New.DEEP, a))
		c.draw_rect(Rect2(at.round() + Vector2(0, big), Vector2(1, 2)), Color("#a4bcd4", a))


## THE END: from every group its beam, up to his breast; what is left of him comes off (censor_anew_hall.gd cuts it out of him), blows a little way, and lies.
static func _end_air(P, c: CanvasItem, p: Dictionary, t: float) -> void:
	if Anew.IN_LIGHT:
		_end_light(P, c, p, t)
		return
	var m := New._at(Vector2(p["x"], p["y"]))
	var out := 1.0 - New._e(2.3, 3.4, t)
	if out > 0.0:
		for g in Light.GROUPS.size():
			var k := New._e(0.1 + 0.06 * g, 0.4 + 0.06 * g, t) * out
			if k <= 0.0 or not Light.whole(g):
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
## Where his picture's foot is as he dies, on the screen (the last blow has thrown it back a little: monster.gd); where it was, once he is gone.
static func _where(P, p: Dictionary) -> Vector2:
	if _here(p) and p["src"]._sprite != null and p["src"]._sprite.visible:
		p["foot"] = P.to_local(p["src"]._sprite.global_position)
	return p.get("foot", New._at(Vector2(p["x"], p["y"])))


## THE END, IN THE LIGHT, UNDER HIM (the floor's layer; the glow on the stones is censor_anew_hall.gd `cend`): from every face its look, one after another, broad as a third
## of him where it meets him and nearly white there. And the flakes of him that have come down lie here, on the stones.
static func _end_behind(P, p: Dictionary) -> void:
	var t: float = p["t"]
	var m := _where(P, p)
	var out := 1.0 - New._e(2.9, 3.6, t)
	if out > 0.0:
		for g in Light.GROUPS.size():
			var k := New._e(0.05 + 0.09 * g, 0.3 + 0.09 * g, t) * out
			if k > 0.0 and Light.whole(g):
				var from := New._at(Light.GROUPS[g][0], Light.high(g) * 39.2)
				_end_look(P, from, m - Vector2(0, 74.0 + 12.0 * sin(g * 2.3)), k, minf(1.0, k * 1.1), g)
		# (where they meet, a torn light round his breast)
		var hot := New._e(0.6, 1.2, t) * out
		var h := m - Vector2(0, 80)
		for i in 26:
			var a := TAU * (i + 0.5 * _h(i, 95)) / 26.0
			var f := Vector2(cos(a), sin(a) * 0.92)
			var l := (58.0 + 46.0 * _h(i, 96)) * hot * (0.95 + 0.05 * sin(t * 11.0 + i * 2.0))
			var s := f.orthogonal() * (9.0 + 8.0 * _h(i, 97)) * hot
			New._tri(P, h + s, h - s, h + f * l, Color(1, 0.97, 0.86, 0.6 * hot))
	_flakes(P, m, t, true, _wind(P, p, m))


static func _end_look(c: CanvasItem, from: Vector2, to: Vector2, k: float, run: float, g: int) -> void:
	var w := (to - from).orthogonal().normalized()
	for B in [[0.0, 0.1, 0.34], [0.1, 0.4, 0.62], [0.4, 0.47, 0.4], [0.47, 0.86, 0.66], [0.9, 1.0, 0.34]]:
		var u0 := 1.0 - 2.0 * float(B[0])
		var u1 := 1.0 - 2.0 * float(B[1])
		for n in 7:
			var s0 := minf(run, n / 7.0)
			var s1 := minf(run, (n + 1) / 7.0)
			if s1 <= s0:
				break
			var b0 := lerpf(4.0, 24.0, s0)
			var b1 := lerpf(4.0, 24.0, s1)
			var hot := float(n) / 6.0
			var col := Color(1.0, lerpf(0.9, 0.99, hot), lerpf(0.62, 0.93, hot), minf(0.96, float(B[2]) * (0.8 + 0.75 * hot * hot)) * k)
			_quad(c, [from.lerp(to, s0) + w * u0 * b0, from.lerp(to, s0) + w * u1 * b0, from.lerp(to, s1) + w * u1 * b1, from.lerp(to, s1) + w * u0 * b1], [col, col, col, col])


## The side they blow to: away from the hero, so that he does not stand in them. Kept.
static func _wind(P, p: Dictionary, m: Vector2) -> float:
	if not p.has("wind"):
		p["wind"] = -1.0 if P.to_local(P.hero.global_position).x > m.x else 1.0
	return p["wind"]


## HE COMES OFF LIKE OLD PAINT: flakes of him, black, slate and bone, a few dots each, from the fan down as he is eaten (censor_anew_hall.gd EDGE), all in one stream to one side,
## twice his height far; there they come down and lie. `lying`: those that do, else those in the air.
const OFF := [[Color("#17161c"), Color("#07070b")], [Color("#5c6676"), Color("#2a303c")], [Color("#eadfc8"), Color("#a29a8c")], [Color("#24232b"), Color("#0b0b10")], [Color("#7d8896"), Color("#3a4250")]]
static func _flakes(c: CanvasItem, m: Vector2, t: float, lying: bool, to: float) -> void:
	for i in 106:
		var high := 146.0 * (0.03 + 0.97 * (i + _h(i, 61)) / 106.0)
		var u := t - FLAKES[0] - (FLAKES[1] - FLAKES[0]) * (1.0 - high / 146.0) - 0.12 * _h(i, 62)
		var fall := 0.95 + 0.6 * _h(i, 63)
		if u < 0.0 or (u >= fall) != lying:
			continue
		var v := minf(1.0, u / fall)
		var x0 := (_h(i, 64) * 2.0 - 1.0) * (16.0 + 22.0 * float(high > 96.0) + 12.0 * (1.0 - high / 146.0))
		# (thin at him, wide where it ends: the stream; all of it on one wave of the air)
		var far := 70.0 + 214.0 * sqrt(_h(i, 65))
		var x := x0 * (1.0 - v) + far * pow(v, 1.25)
		var low := 40.0 * (_h(i, 66) - 0.42) * (0.4 + 0.6 * far / 284.0)
		var y := -high * (1.0 - pow(v, 1.9)) + low * v - 13.0 * sin(x * 0.028 - t * 3.0) * sin(PI * v)
		var at := (m + Vector2(x * to, y)).round()
		var k := int(_h(i, 69) * 10.0)
		var col: Array = OFF[[0, 0, 0, 1, 1, 2, 2, 2, 3, 4][k]]
		var big := 3.0 + floorf(2.99 * _h(i, 67))
		var spin := i * 1.7 + u * (9.0 + 5.0 * _h(i, 70))
		var flat := maxf(0.34, absf(cos(spin))) if not lying else 0.6
		var side: Color = col[0] if lying or cos(spin) > 0.0 else col[1]
		var e := Vector2(cos(spin * 0.45), sin(spin * 0.45) * flat) * big * 0.72
		var o := Vector2(-e.y * 0.8, e.x * 0.8 * flat) + Vector2(0, 0.8)
		if lying:
			New._tri(c, at - e + Vector2(1, 1.5), at + o + Vector2(1, 1.5), at + e + Vector2(1, 1.5), Color(0.01, 0.01, 0.02, 0.7))
		New._tri(c, at - e, at + o, at + e * 1.15, side)
		New._tri(c, at - e, at + e * 1.15, at - o * 0.9, side)


## THE END, IN THE LIGHT, IN THE AIR: the eyes; the stream of flakes; then out of the heap the words he took, one after another, each straight out its own way, home,
## with its colour behind it, past the edge of the picture.
const HOMEWARD := [-152.0, -28.0, -97.0, 14.0, 171.0, -62.0]
const WORDS_FROM := 4.0
const WORDS_EACH := 0.36
const WORDS_FLY := 1.3
static func _end_light(P, c: CanvasItem, p: Dictionary, t: float) -> void:
	var m := _where(P, p)
	var out := 1.0 - New._e(2.9, 3.6, t)
	if out > 0.0:
		for g in Light.GROUPS.size():
			var k := New._e(0.05 + 0.09 * g, 0.3 + 0.09 * g, t) * out
			if k > 0.0:
				_eyes(c, g, k, t)
	_flakes(c, m, t, false, _wind(P, p, m))
	for i in FREED.size():
		var u := (t - WORDS_FROM - WORDS_EACH * i) / WORDS_FLY
		if u <= 0.0 or u >= 1.25:
			continue
		var to := float(HOMEWARD[i])
		# (none over the hero)
		var off := rad_to_deg(angle_difference((P.to_local(P.hero.global_position) - Vector2(0, 24) - m).angle(), deg_to_rad(to)))
		if absf(off) < 52.0:
			to += (52.0 - absf(off)) * (1.0 if off >= 0.0 else -1.0)
		var way := Vector2.from_angle(deg_to_rad(to))
		var bow := way.orthogonal() * (26.0 if i % 2 == 0 else -26.0)
		var at := func(v: float) -> Vector2:
			var g1 := 0.14 * New._e(0.0, 0.3, v) + 0.86 * pow(clampf((v - 0.12) / 0.88, 0.0, 1.3), 1.9)
			return m + Vector2(0, -12) + way * 720.0 * g1 + bow * sin(minf(1.0, v) * PI)
		var col := Word.colour(FREED[i])
		# (its trail: three hard strips of its colour, one in the other, thin at their end)
		for r in [[11.0, 0.34, 0.0], [7.0, 0.62, 0.15], [3.0, 0.95, 0.55]]:
			var hue := Color(col.lerp(Color.WHITE, float(r[2])), float(r[1]))
			var pa: Vector2 = at.call(u)
			for j in 12:
				var pb: Vector2 = at.call(maxf(0.0, u - 0.034 * (j + 1)))
				var d := pa - pb
				if d.length() > 0.5:
					var s := d.normalized().orthogonal() * float(r[0]) * minf(1.0, u * 4.0)
					_quad(c, [pa + s * (1.0 - j / 12.0), pa - s * (1.0 - j / 12.0), pb - s * (1.0 - (j + 1) / 12.0), pb + s * (1.0 - (j + 1) / 12.0)], [hue, hue, hue, hue])
				pa = pb
		_sign(c, FREED[i], at.call(u), 0.7 + 1.3 * New._e(0.0, 0.25, u), 1.0)


const FREED := ["fire", "frost", "lightning", "poison", "power", "swift"]


## When he begins to come off in flakes, from the head down, and when the last of him has.
const FLAKES := [2.5, 4.2]
