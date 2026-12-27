## WHAT THE CENSOR'S FIGHT WITH THE SCULPTURES LAYS ON THE FLOOR (act2/censor_sculptures.gd; `--censorbusts=1`, off): perils.gd's marks named "sculp:" (act1/marks.gd hands them here).
##   sculp:lane    where a head is going to fly: a thin stroke of ink run out along it, as before every stroke of his. It strikes nobody: the head does (censor_busts.gd throw).
##   sculp:rolls   where a colossal head is going to roll: nothing is drawn of it here, the head itself tips and throws its shade there (censor_busts.gd _shade_of_roll).
##   sculp:ride    the lane he rides from wall to wall: told as his strokes are; then its front is his brush, it strikes whom he rides down, and the ink STANDS UP behind him (`Wake`) for a
##                 second, leans over and falls; then it lies as a stroke of his (censor_sculptures.gd lies).
##   sculp:floor   the lanes of ink the heads leave where they roll.
##   sculp:puddle  the pool a body stands up out of, or falls into.     sculp:flung  ink off his brush in high arcs over a group.
##   sculp:foot    a stroke that has run against a great one's block: up its side, and round its foot.
##   sculp:cut     his ink across the day's shafts in the air: it hangs there, drips, and is gone, and the shafts with it.     sculp:burnt  a head's look burns a hole into it, and the day comes back through.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const A1 := preload("res://scripts/act1/act1.gd")
const New := preload("res://scripts/act2/censor_anew_marks.gd")
const Marks := preload("res://scripts/act2/censor_fight_marks.gd")
const Busts := preload("res://scripts/act2/censor_busts.gd")
const Anew := preload("res://scripts/censor_anew.gd")
const Boots := preload("res://scripts/act2/censor_boots.gd")
const Word := preload("res://scripts/act2/censor_word.gd")
const Light := preload("res://scripts/act2/censor_light.gd")
const WAKE_STANDS := 0.95
const SOAKS := 0.7
const LANE_GOES := 0.2


static func gone(_P, p: Dictionary) -> void:
	if p.has("wake") and is_instance_valid(p["wake"]):
		p["wake"].queue_free()


static func _h(i: int, j: int) -> float:
	return fposmod(sin(float(i) * 127.1 + float(j) * 311.7 + 74.7) * 43758.5453, 1.0)


static func _here(p: Dictionary) -> bool:
	var s = p.get("src")
	return s != null and is_instance_valid(s)


static func step(P, p: Dictionary, _dt: float) -> bool:
	var t: float = p["t"]
	match str(p["a1"]):
		"sculp:floor":
			if not _here(p):
				return false
			_slows(P)
			return true
		"sculp:rolls":
			# (what is told of a colossal head: it strikes nobody by itself; censor_busts.gd has the head, and its shade)
			if float(p["dur"]) < 0.0 or not _here(p) or not Busts.here() or (t > 0.1 and Busts.live.rolls == null):
				return false
			if Busts.live.rolls != null and t >= 0.0:
				# (where it is, and whither: the line it is on now, told back to where it would have begun)
				var c: Dictionary = Busts.live.rolls
				var f: Vector2 = c["f"]
				if int(c["ph"]) <= 1:
					p["front"] = maxf(1.0, float(p.get("front", 0.0)) + float(c["v"]) * _dt)
					p["x"] = c["at"].x - f.x * float(p["front"])
					p["y"] = c["at"].y - f.y * float(p["front"])
					p["fx"] = f.x
					p["fy"] = f.y
				else:
					p["front"] = 99.0
		"sculp:lane":
			if float(p["dur"]) < 0.0 or (t < 0.0 and (not _here(p) or p["src"].dead)) or (p.has("over") and t > float(p["over"]) + LANE_GOES):
				return false
		"sculp:ride":
			return _ride_step(P, p, t)
	return t < float(p["dur"])


## Who stands in a rolled head's lane is slowed as by all his ink.
static func _slows(P) -> void:
	if not Busts.here():
		return
	var h: Vector2 = P.hero.world
	for L in Busts.live.lanes:
		var d: Vector2 = h - L["o"]
		var u: float = d.dot(L["f"])
		if u > 0.0 and u < float(L["a"]) and absf(d.cross(L["f"])) < float(L["w"]) + 0.06 and float(L["t"]) < Busts.INK_LIES - 0.6:
			P.hero.chill_k = maxf(P.hero.chill_k if P.hero.chill_t > 0.0 else 0.0, Marks.SLOW)
			P.hero.chill_t = maxf(P.hero.chill_t, 0.2)
			Boots.wet(P.hero, P._clock)
			return


static func _ride_step(P, p: Dictionary, t: float) -> bool:
	if float(p["dur"]) < 0.0:
		return false
	if t < 0.0:
		return _here(p) and not p["src"].dead
	var o := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	var long: float = p["a"]
	var front: float = p["front"]
	var was: float = p.get("was", -0.6)
	p["was"] = front
	var hero = P.hero
	if int(p["done"]) == 0 and front > 0.0:
		var r := A1.from_figure(o, f, 1, hero.world)
		if r.x > was - 0.3 and r.x < front + 0.55 and absf(r.y) < float(p["w"]) + A1.HERO_R * 0.6 and A1.finds(hero):
			p["done"] = 1
			P._hurt(p, p["dmg"], o + f * maxf(0.0, r.x - 1.0))
			Marks._hit(p, "cens:cross")
			hero.kick(6.0)
			A1.knock(hero, hero.world - (f.orthogonal() * (1.0 if r.y < 0.0 else -1.0) + f * 0.8), 1.0)
	# (when the front passed each place: the wake's own age there)
	if not p.has("ages"):
		p["ages"] = []
	var A: Array = p["ages"]
	while A.size() * Wake.EACH < front:
		A.append(t)
	if not p.has("wake") and _here(p):
		var w := Wake.new()
		w.p = p
		p["wake"] = w
		p["src"].get_parent().add_child(w)
	# (all of it down: a stroke that lies)
	if (p.has("over") and t > float(p["over"]) + WAKE_STANDS + 0.35) or not _here(p) or (p["src"].dead and t > float(p.get("over", 0.0)) + 2.0):
		gone(P, p)
		if _here(p) and not p["src"].dead:
			p["src"].h2.lies(p["src"], p)
		return false
	void_(long)
	return true


static func void_(_x) -> void:
	pass


static func stands(_P, _p: Dictionary) -> void:
	pass


# --- on the floor ---

static func draw(P, p: Dictionary) -> void:
	var t: float = p["t"]
	var o := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	match str(p["a1"]):
		"sculp:lane", "sculp:ride":
			if t < 0.0:
				if not p.has("told"):
					p["told"] = maxf(0.1, -t)
				# (told as every stroke of his: one flick, and thin ink runs out along the lane; thinner still where a head is going to roll)
				Marks._flicked(P, p, o, f, p["a"], _told_wide(p), t)
			elif p["a1"] == "sculp:lane":
				# (what the head has not come to yet; its head done, the rest soaks in)
				if p.has("over"):
					var q := 1.0 - (t - float(p["over"])) / LANE_GOES
					if q > 0.0:
						New._straight(P, o, f, p["a"], _told_wide(p) * Marks.FLICK_WIDE * q, clampf((float(p["left"]) + 0.5) / float(p["a"]), 0.0, 1.0), 1.0, New.WET + (int(absf(o.x * 3.0 + o.y * 5.0)) % 4), Color(1, 1, 1, q))
				elif float(p.get("front", 0.0)) < float(p["a"]):
					Marks._flicked(P, p, o, f, p["a"], _told_wide(p), -0.6, float(p.get("front", 0.0)) + 0.5)
			elif p["a1"] == "sculp:ride":
				var k := clampf(float(p["front"]) / float(p["a"]), 0.0, 1.0)
				# (what he has not ridden yet is told still)
				if k < 0.98:
					Marks._flicked(P, p, o, f, p["a"], _told_wide(p), -0.05, float(p["front"]))
				New._stroke(P, p, 0, o, f, p["a"], p["w"], minf(1.0, k) if not p.has("over") else 1.0)
		"sculp:floor":
			if Busts.here():
				for L in Busts.live.lanes:
					_lane(P, L)
				for B in Busts.live.blots:
					_blot(P, B)
		"sculp:puddle":
			var k := New._e(0.0, 0.3, t) * (1.0 - 0.4 * New._e(float(p["dur"]) - SOAKS, float(p["dur"]), t))
			pool(P, o, float(p["a"]) * k, int(p["no"]) % 211, 1.0 - New._e(float(p["dur"]) - SOAKS, float(p["dur"]), t))
		"sculp:foot":
			var k := New._e(0.0, 0.18, t)
			var a := 1.0 - New._e(float(p["dur"]) - SOAKS, float(p["dur"]), t)
			var side := f.orthogonal()
			for sd in [-1.0, 1.0]:
				# (round its foot, to either hand, and a little on)
				for i in 4:
					var q: Vector2 = o - f * (0.72 - 0.36 * i * k) + side * sd * (0.3 + 0.46 * minf(1.0, i * 0.7)) * k
					pool(P, q, (0.34 - 0.055 * i) * k * (0.8 + 0.4 * _h(i, int(p["no"]) % 97)), int(p["no"]) % 97 + i * 7 + int(sd * 3.0), a, i == 0)


## How broad the ink is reckoned that tells it: a head's lane is narrower than a stroke of his.
static func _told_wide(p: Dictionary) -> float:
	return float(p["w"]) * (0.86 if p["a1"] == "sculp:lane" else 1.0)


## WHAT A HEAVY WET HEAD LEAVES WHERE IT ROLLS: it strikes, and strikes, and rolls: a black splash each time, broad where it struck and drawn out the way it went, and from one to the next a thin wet
## track that sways, ragged to either hand and further on in pieces. (It was a straight band with a round blot across it: a sword's hilt, and where it ran up the picture the cross on a grave; then a
## thick wedge.)
const BIT := 0.1
static func _lane(P, L: Dictionary) -> void:
	var a := 1.0 - New._e(Busts.INK_LIES - 0.8, Busts.INK_LIES, L["t"])
	var came: Array = L["came"]
	if a <= 0.0 or (came.is_empty() and float(L["a"]) < 0.9):
		return
	if not L.has("i"):
		L.merge({"i": 0, "from": float(came[0][0]) - 0.16 if not came.is_empty() else 0.0, "pts": PackedVector2Array(), "dim": PackedVector2Array(), "lit": PackedVector2Array()})
		# (its side that is turned to the window)
		var g: Vector2 = (L["f"] as Vector2).orthogonal()
		var q := New._at(g)
		L["g"] = g if q.x * 0.5 + q.y < 0.0 else -g
	# (it grows with the head that rolls; what is there stays as it is)
	var o: Vector2 = L["o"]
	var f: Vector2 = L["f"]
	var g: Vector2 = L["g"]
	var n := int((float(L["a"]) - float(L["from"])) / BIT)
	var no: int = int(L["no"])
	while int(L["i"]) < n:
		var i: int = L["i"]
		var s: float = float(L["from"]) + i * BIT
		var A := _wide(L, s, i)
		var B := _wide(L, s + BIT, i + 1)
		if A.x + A.y > 0.012 or B.x + B.y > 0.012:
			var a0 := o + f * s + g * _sway(L, s)
			var b0 := o + f * (s + BIT) + g * _sway(L, s + BIT)
			var at := [New._at(a0 + g * A.x), New._at(a0 - g * A.y), New._at(b0 + g * B.x), New._at(b0 - g * B.y)]
			L["pts"].append_array(PackedVector2Array([at[0], at[1], at[2], at[1], at[3], at[2]]))
			# (light on its wet rim, here and there; brighter where most of it lies)
			if A.x > 0.07 and B.x > 0.07 and _n(s * 2.6, no + 41) > 0.52:
				(L["lit"] if s < float(L["from"]) + 1.6 and _h(i, no + 43) > 0.4 else L["dim"]).append_array(PackedVector2Array([(at[0] as Vector2).lerp(at[1], 0.12), (at[2] as Vector2).lerp(at[3], 0.12)]))
		L["i"] = i + 1
	# (the head is off the floor again, or broken: torn off there, in tongues of unequal length)
	if L.has("shut") and not L.has("torn") and int(L["i"]) > 0:
		L["torn"] = true
		var s: float = float(L["from"]) + int(L["i"]) * BIT
		var W := _wide(L, s, int(L["i"]))
		var all := W.x + W.y
		for j in (5 if all > 0.16 else 2) if all > 0.03 else 0:
			var c: float = -W.y + all * (j + 0.5) / (5.0 if all > 0.16 else 2.0)
			var half: float = all * (0.15 if all > 0.16 else 0.3)
			var at: Vector2 = o + f * (s - 0.04) + g * (c + _sway(L, s))
			L["pts"].append_array(PackedVector2Array([New._at(at + g * half), New._at(at - g * half), New._at(at + f * (0.08 + 0.62 * pow(_h(j, no + 71), 1.5)) + g * (_h(j, no + 73) - 0.5) * 0.1)]))
	if (L["pts"] as PackedVector2Array).is_empty():
		return
	var C := PackedColorArray()
	C.resize((L["pts"] as PackedVector2Array).size())
	C.fill(Color(New.DEEP, a))
	RenderingServer.canvas_item_add_triangle_array(P.get_canvas_item(), PackedInt32Array(), L["pts"], C)
	if a >= 1.0:
		if not (L["dim"] as PackedVector2Array).is_empty():
			P.draw_multiline(L["dim"], Color("#40587a"), 1.0)
		if not (L["lit"] as PackedVector2Array).is_empty():
			P.draw_multiline(L["lit"], New.LIT, 1.0)


## (how wide it is `s` tiles on, to either hand)
static func _wide(L: Dictionary, s: float, i: int) -> Vector2:
	var no: int = int(L["no"])
	var on: float = s - float(L["from"])
	var out := [0.0, 0.0]
	for sd in 2:
		var h: float = float(L["w"]) * (0.45 + 0.7 * _n(s * 1.9, no + sd * 31))
		for c in L["came"].size():
			var r: float = L["came"][c][1]
			var x: float = s - float(L["came"][c][0]) + r * 0.42
			if x > 0.0:
				h = maxf(h, r * (0.5 + 0.42 * _n(s * 3.7, no + sd * 57 + c * 11)) * sqrt(minf(1.0, x / (r * 0.5))) * (1.0 if x < r * 0.75 else exp(-(x - r * 0.75) / (r * 0.62))))
		h += 0.05 * (_h(i, no + sd * 13 + 5) - 0.5)
		# (the ink on it gives out: thinner, frayed now to this hand, now to that)
		var thin := clampf((on - 3.4) / 6.0, 0.0, 1.0)
		var torn := smoothstep(0.6 * thin - 0.02, 0.6 * thin + 0.12, _n(s * 2.7, no + 99 + sd * 17)) if thin > 0.0 else 1.0
		out[sd] = maxf(0.0, h) * sqrt(clampf(on / 0.2, 0.0, 1.0)) * (1.0 - 0.5 * thin) * lerpf(0.12, 1.0, torn)
	return Vector2(out[0], out[1])


## (a marble head is no ball: it goes from side to side as it rolls, so far off the line)
static func _sway(L: Dictionary, s: float) -> float:
	var on: float = maxf(0.0, s - float(L["from"]))
	var no: float = float(int(L["no"]) % 61)
	return minf(1.0, on / 1.2) * (0.13 * sin(on * 1.9 + no) + 0.075 * sin(on * 4.3 + no * 1.7))


static func _n(x: float, j: int) -> float:
	var i := floori(x)
	return lerpf(_h(i, j), _h(i + 1, j), smoothstep(0.0, 1.0, x - i))


## THE MARK OF HIS BRUSH, PRINTED: a colossal head wears it at its temple, and lays it on the floor at every turn: the same mark each time, the way it rolls, each time with less ink in it.
static func _print(P, B: Dictionary, a: float, k: float) -> void:
	var n: int = mini(3, int(B["nth"]))
	var f: Vector2 = B["f"]
	var g := f.orthogonal()
	var at: Vector2 = B["at"]
	var no: int = int(B["no"]) % 211
	pool(P, at, [0.5, 0.44, 0.36, 0.26][n] * k, no, a, n < 2)
	# (its three runs, no two as long)
	for i in [3, 3, 2, 1][n]:
		var v: float = [-0.24, 0.05, 0.27][i]
		var long: float = [0.95, 1.5, 0.7][i] * (1.0 - 0.16 * n) * k
		var w: float = [0.075, 0.1, 0.06][i] * (1.0 - 0.15 * n)
		var o := at + g * v
		New._tri(P, New._at(o + g * w), New._at(o - g * w), New._at(o - f * long * 0.92 + g * 0.03), Color(New.DEEP, a))
		P.draw_set_transform(New._at(o - f * long * 0.86).round(), 0.0, Vector2(1.0, 0.5))
		P.draw_circle(Vector2.ZERO, w * 45.25 * 0.62, Color(New.DEEP, a))
	P.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


## WHERE A HEAD STRUCK THE FLOOR: ink thrown out of the smear, on the way it went, in long tongues of unequal length, drops flown on from their tips. Never across.
static func _blot(P, B: Dictionary) -> void:
	var t: float = B["t"]
	var a := 1.0 - New._e(Busts.INK_LIES - 0.8, Busts.INK_LIES, t)
	if a <= 0.0:
		return
	var k := New._e(0.0, 0.07, t)
	if B.has("print"):
		_print(P, B, a, k)
		return
	var no: int = int(B["no"]) % 211
	var f: Vector2 = B["f"]
	var r: float = float(B["r"]) * k
	var g := f.orthogonal()
	for i in [8, 5, 3, 2][int(B.get("nth", 0))]:
		var v := (_h(i, no) - 0.5) * 2.0
		var way := f.rotated(v * 0.42 + (_h(i, no + 3) - 0.5) * 0.24)
		var o: Vector2 = B["at"] + g * v * r * 0.36 + f * r * 0.3 * _h(i, no + 4)
		var long := r * (0.7 + 2.3 * pow(_h(i, no + 5), 1.6)) * (1.0 - 0.4 * absf(v))
		New._tri(P, New._at(o + way.orthogonal() * r * 0.15), New._at(o - way.orthogonal() * r * 0.15), New._at(o + way * long), Color(New.DEEP, a))
		if _h(i, no + 9) > 0.35:
			P.draw_set_transform(New._at(o + way * (long + r * (0.25 + 0.9 * _h(i, no + 10)))).round(), 0.0, Vector2(1.0, 0.5))
			P.draw_circle(Vector2.ZERO, (1.6 + 2.6 * _h(i, no + 11)) * (0.6 + r), Color(New.DEEP, a))
	P.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


## A POOL OF INK, `r` tiles, no circle: lobes, a hard light on the rim that is turned to the window, a few drops beside it.
static func pool(c: CanvasItem, w: Vector2, r: float, no: int, a := 1.0, drops := true) -> void:
	if r <= 0.03 or a <= 0.0:
		return
	var m := New._at(w)
	var n := 26
	var pts := PackedVector2Array()
	for i in n:
		var an := TAU * i / n
		var q := 0.82 + 0.15 * sin(an * 2.0 + no) + 0.11 * sin(an * 3.0 + no * 1.7) + 0.09 * sin(an * 5.0 + no * 0.6)
		pts.append(m + Vector2(cos(an) * q, sin(an) * q * 0.5) * r * 45.25)
	c.draw_colored_polygon(pts, Color(New.DEEP, a))
	if a < 1.0:
		return
	for i in range(13, 21):
		if _h(i, no) > 0.25:
			var p0 := m.lerp(pts[i], 0.9)
			var p1 := m.lerp(pts[(i + 1) % n], 0.9)
			c.draw_line(p0, p0.lerp(p1, 0.5 + 0.5 * _h(i, no + 1)), New.LIT if _h(i, no + 2) > 0.45 else Color("#40587a"), 1.0 if r < 0.4 else 2.0)
	for i in 2:
		var q := m + Vector2((_h(i, no + 5) - 0.6) * r * 40.0, (_h(i, no + 6) - 0.4) * r * 14.0)
		c.draw_line(q, q + Vector2(r * (10.0 + 16.0 * _h(i, no + 7)), 0), Color("#40587a"), 1.0)
	if drops:
		for i in 5:
			var an := TAU * _h(i, no + 11)
			var q := m + Vector2(cos(an), sin(an) * 0.5) * r * 45.25 * (1.15 + 0.5 * _h(i, no + 12))
			c.draw_set_transform(q, 0.0, Vector2(1.0, 0.5))
			c.draw_circle(Vector2.ZERO, 1.5 + 3.5 * _h(i, no + 13), New.DEEP)
		c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


# --- in the air ---

static func air(P, c: CanvasItem, p: Dictionary) -> void:
	var t: float = p["t"]
	match str(p["a1"]):
		"sculp:flung":
			_flung(c, p, t)
		"sculp:foot":
			_up_the_block(c, p, t)
		"sculp:wiped":
			_wiped(P, c, p, t)
		"sculp:home":
			_home(P, c, p, t)
		"sculp:cut":
			_cut(c, p, t)
		"sculp:burnt":
			_burnt(c, p, t)
		"sculp:lane":
			if t >= 0.0 and t < 0.3:
				pass
	void_(P)


## HIS STROKE ACROSS THE SHAFTS, from the outer edge of shaft `a` to that of shaft `b`, `z` up: where it begins (fat), where it ends (torn), on the screen. The drips under it hang straight down (`_across`).
static func _over_shafts(a: int, b: int, S: Vector2, z: float) -> Array:
	var x: float = 27.0 - Light.FALL.x * z
	var sd := 1.0 if a > b else -1.0
	var o := New._at(Vector2(x, Light.shaft_y(a, x, S) + sd * Light.BROAD * 0.9), z * 39.2)
	var e := New._at(Vector2(x, Light.shaft_y(b, x, S) - sd * Light.BROAD * 1.5), z * 39.2)
	return [o, e]


## The painted stroke (assets/fx/censor_shaft_stroke.png, one of its five), laid from `o` to `e`, `fat` of its own breadth, from `u0` to `u1` of its way.
static func _across(c: CanvasItem, o: Vector2, e: Vector2, row: int, fat: float, u0: float, u1: float, col := Color.WHITE) -> void:
	if u1 <= u0:
		return
	var d := e - o
	var turned := d.x < 0.0
	# (its own left to right; from right to left it is the same picture seen in a glass)
	c.draw_set_transform_matrix(Transform2D(d / 480.0, Vector2(0, fat), o))
	c.draw_texture_rect_region(Marks.SHAFT_ART, Rect2(480.0 * u0, -44, 480.0 * (u1 - u0), 112), Rect2(480.0 * u0, 112 * (row % 5), 480.0 * (u1 - u0), 112), col)
	c.draw_set_transform_matrix(Transform2D.IDENTITY)
	void_(turned)


## HIS INK ACROSS THE DAY: there at one swing, it hangs, sags and drips; then it goes from its torn end back.
static func _cut(c: CanvasItem, p: Dictionary, t: float) -> void:
	var q := _over_shafts(int(p["a"]), int(p["b"]), Vector2(p["sx"], p["sy"]), float(p["z"]))
	var gone := New._e(0.85, 1.45, t)
	var sag := Vector2(0, 16.0 * New._e(0.5, 1.45, t))
	_across(c, q[0] + sag, q[1] + sag, int(p["n"]) * 2 + 1, 0.95 - 0.2 * gone, 0.0, minf(clampf(t / 0.11, 0.0, 1.0), 1.0 - gone))
	_rain(c, q[0], q[1], int(p["no"]) % 97, 16, t - 0.12)


## Drops of ink off a stroke in the air, from `o` to `e`, down to the floor.
static func _rain(c: CanvasItem, o: Vector2, e: Vector2, no: int, n: int, t: float, late := 0.7) -> void:
	for i in n:
		var u := t - late * _h(i, no)
		if u <= 0.0 or u > 0.72:
			continue
		var at := o.lerp(e, 0.04 + 0.7 * _h(i, no + 1)) + Vector2(0, 24.0 + 26.0 * u + 330.0 * u * u)
		var big := 2.0 + 2.0 * float(i % 3 == 0)
		var a := 1.0 - New._e(0.55, 0.72, u)
		c.draw_rect(Rect2(at.round(), Vector2(big, big * 2.0 + 14.0 * u)), Color(New.DEEP, a))
		c.draw_rect(Rect2(at.round() + Vector2(0, big), Vector2(1, 2)), Color("#a4bcd4", a))


## THE DAY BURNS THROUGH: in the dark his ink still hangs across it, two strokes of it; a head's look (censor_fight_marks.gd _burns) meets it, a hole opens there, white, its rim aglow, and eats outward along the strokes; what is
## left of them tears in pieces, that fall and drip; and the shafts stand there again.
const BURN := {"seen": 0.2, "eats": [0.2, 0.62], "falls": 0.46}
static func _burnt(c: CanvasItem, p: Dictionary, t: float) -> void:
	var S := Vector2(p["sx"], p["sy"])
	var z: float = p["z"]
	var no: int = int(p["no"]) % 97
	var hole := New._at(Vector2(p["x"], p["y"]), z * 39.2)
	var seen := New._e(0.0, float(BURN["seen"]), t)
	var burns: bool = p["burns"]
	var eats := New._e(BURN["eats"][0], BURN["eats"][1], t) if burns else 0.0
	var u := maxf(0.0, t - float(BURN["falls"]))
	# (a second head's hole is in the strokes the first one's mark has drawn)
	for n in (2 if p["band"] else 0):
		var q := _over_shafts([4, 0][n], [2, 1][n] if n == 0 else 2, S, z)
		# (what stands of it yet: in lengths, each falls by itself; the hole has eaten those next to it first)
		for i in 5:
			var u0 := i / 5.0
			var u1 := (i + 1) / 5.0
			var m: Vector2 = (q[0] as Vector2).lerp(q[1], (u0 + u1) / 2.0)
			var near := m.distance_to(hole)
			if near < 20.0 + 90.0 * eats and eats > 0.0:
				continue
			var v := maxf(0.0, u - 0.0012 * near - 0.1 * _h(i, no + n))
			var off := Vector2((_h(i, no + 7) - 0.5) * 40.0 * v, 30.0 * v + 420.0 * v * v)
			var a := seen * (1.0 - New._e(0.5, 0.72, v))
			if a > 0.0:
				var hangs := Vector2(0, 0.0 if burns else 13.0 * New._e(0.1, 0.5, t) * sin(PI * (0.15 + 0.7 * (u0 + u1) / 2.0)))
				_across(c, (q[0] as Vector2) + off + hangs, (q[1] as Vector2) + off + hangs, n * 2 + 1, 0.95 * (1.0 - 0.5 * v), u0, u1, Color(1, 1, 1, a))
		if not burns:
			# (IT RUNS OFF BY ITSELF: out of each stroke long drips, that grow, let go, and fall in drops)
			for i in 13:
				var late := 0.05 + 0.34 * _h(i, no + n * 7 + 31)
				var g := t - late
				if g <= 0.0:
					continue
				var from: Vector2 = (q[0] as Vector2).lerp(q[1], 0.05 + 0.8 * _h(i, no + n * 7 + 32)) + Vector2(0, 14.0)
				var long: float = (40.0 + 150.0 * _h(i, no + n * 7 + 33)) * New._e(0.0, 0.45, g)
				var top: float = 330.0 * pow(maxf(0.0, g - 0.42), 2.0)
				var wide: float = 2.0 + 3.0 * _h(i, no + n * 7 + 34)
				var a := seen * (1.0 - New._e(0.75, 1.0, g))
				if long - top > 2.0 and a > 0.0:
					c.draw_rect(Rect2((from + Vector2(-wide / 2.0, top)).round(), Vector2(roundf(wide), roundf(long - top))), Color(New.DEEP, a))
					c.draw_rect(Rect2((from + Vector2(-wide / 2.0 - 1.0, long - 5.0)).round(), Vector2(roundf(wide) + 2.0, 6.0)), Color(New.DEEP, a))
					c.draw_rect(Rect2((from + Vector2(-wide / 2.0, top + 3.0)).round(), Vector2(1.0, maxf(1.0, (long - top) * 0.5))), Color(New.LIT, 0.8 * a))
		_rain(c, q[0], q[1], no + n * 13, 15 if burns else 26, u, 0.45)
	var out := 1.0 - New._e(0.64, 0.86, t)
	if eats <= 0.0 or out <= 0.0:
		return
	# (the hole: the day itself in it, a thin rim of fire where it bites, burnt black ink round that; torn like paper, longer along his strokes than across them)
	# (the light is through: it is gone in the light, it does not fade)
	var r := (5.0 + 36.0 * eats) * out
	Marks._glow_at(c, hole, r * 2.0, Color("#ffd078"), 0.4 * out, 1.0)
	if r < 3.0:
		return
	for ring in [[4.0, Color(New.DEEP, seen)], [1.5, Color("#c2461a")], [0.0, Color("#ffb04a")], [-3.0, Color("#e6e6da")]]:
		var pts := PackedVector2Array()
		for i in 64:
			var an := TAU * i / 64.0
			var way := Vector2(cos(an), sin(an))
			var on := way.dot(Vector2(-0.894, 0.447))
			var bite := 0.92 + 0.07 * sin(an * 3.0 + no) + 0.1 * sin(an * 11.0 + no * 1.7 + t * 5.0) + 0.2 * (_h(i, no + 3) - 0.5) + 0.16 * (_h(i / 3, no + 4) - 0.5)
			# (one long tear, no star and no wings)
			pts.append(hole + way * maxf(1.0, r * bite / sqrt(on * on / 2.9 + (1.0 - on * on) / 0.36) + float(ring[0]) * minf(1.0, eats * 3.0) * out))
		c.draw_colored_polygon(pts, ring[1])
	for i in 18:
		var v := (t - float(BURN["eats"][0]) - 0.34 * _h(i, no + 21)) / 0.5
		if v > 0.0 and v < 1.0:
			var way := Vector2.from_angle(TAU * _h(i, no + 22)) * (44.0 + 60.0 * _h(i, no + 23))
			var at := hole + way * v + Vector2(0, 70.0 * v * v - 26.0 * v)
			c.draw_rect(Rect2(at.round(), Vector2(3, 3) if v < 0.5 else Vector2(2, 2)), Color("#ffb648").lerp(Color("#8a2f10"), v))


## THE LIGHT WIPED OFF THE HERO'S WEAPON, like wet paint: his brush draws it off in one smear, thick at the brush, torn into three strands and thinner to the weapon it came from; it lets go there, and is all in
## the brush; drops of it fall on the way.
static func _wiped(P, c: CanvasItem, p: Dictionary, t: float) -> void:
	if not _here(p):
		return
	var col := Word.colour(p["word"])
	var no: int = int(p["no"]) % 97
	var from := New._at(P.hero.world, 34.0)
	var to := New._at(p["src"].world) + Anew.brush(p["src"])
	var a := smoothstep(0.16, 0.34, t)
	var b := smoothstep(0.0, 0.1, t)
	if a >= 1.0:
		return
	var side := (to - from).orthogonal().normalized()
	for s in 3:
		var off: float = [-7.0, 1.0, 8.0][s]
		var n := 9
		for i in n:
			var u0 := lerpf(a, b, float(i) / n)
			var u1 := lerpf(a, b, float(i + 1) / n)
			var at := func(u: float) -> Vector2: return from.lerp(to, u) + side * (off * (1.0 - 0.6 * u) + 5.0 * sin(u * 6.0 + s * 2.0 + no)) + Vector2(0, 16.0 * sin(u * PI))
			var w: float = [3.5, 7.0, 4.0][s] * (0.35 + 0.95 * float(i + 1) / n)
			c.draw_line(at.call(u0), at.call(u1), col.lerp(Color("#66f4ff"), 0.45 * (1.0 - u1)), w)
			if s == 1:
				c.draw_line(at.call(u0) - side * 1.5, at.call(u1) - side * 1.5, Color(1, 1, 1, 0.9), maxf(1.0, w * 0.35))
	for i in 10:
		var u := t / (0.24 + 0.24 * _h(i, no))
		if u < 1.0:
			var q := from.lerp(to, _h(i, no + 1)) + Vector2(26.0 * (_h(i, no + 2) - 0.5) * u, 20.0 * _h(i, no + 3) + 60.0 * u * u)
			c.draw_rect(Rect2(q.round(), Vector2(3, 4 if u < 0.6 else 3)), col.lerp(Color.WHITE, 0.4 * (1.0 - u)))


## AND IT RUNS BACK: one rope of light, five strands twisted round each other, out of the brush, in an arc, into the weapon; and there it flares once.
static func _home(P, c: CanvasItem, p: Dictionary, t: float) -> void:
	var col := Word.colour(p["word"])
	var no: int = int(p["no"]) % 97
	var from := New._at(Vector2(p["x"], p["y"])) + Vector2(float(p["sx"]), float(p["sy"]))
	var to := New._at(P.hero.world, 34.0)
	var long: float = float(p["dur"]) - 0.2
	for s in 5:
		var late := 0.022 * s
		var u := (t - late) / (long - 0.18)
		if u <= 0.0 or u >= 1.4:
			continue
		var out := Vector2(74.0 if int(p["no"]) % 2 == 0 else -74.0, -20.0)
		var at := func(v: float) -> Vector2: return from.lerp(to, v * v * (3.0 - 2.0 * v)) + out * sin(v * PI) + out.orthogonal().normalized().rotated(1.2) * (9.0 * sin(v * 17.0 + s * TAU / 5.0) * sin(v * PI))
		Marks._glow_at(c, at.call(clampf(u, 0.0, 1.0)), 34.0, col, 0.55 * (1.0 - clampf(u - 1.0, 0.0, 0.4) * 2.5), 1.0)
		for i in 12:
			var v1 := clampf(u - 0.034 * i, 0.0, 1.0)
			var v0 := clampf(u - 0.034 * (i + 1), 0.0, 1.0)
			if v1 > v0:
				c.draw_line(at.call(v0), at.call(v1), (Color("#fffbe6") if i < 3 else col.lerp(Color("#66f4ff"), v1 * 0.7)), maxf(1.5, 9.0 - 0.7 * i))
	if t > long - 0.06:
		var k := clampf((t - long + 0.06) / 0.24, 0.0, 1.0)
		Marks._glow_at(c, to, 30.0 + 26.0 * k, Color("#7ff6ff"), 0.8 * (1.0 - k), 1.0)


## INK OFF HIS BRUSH, in one torn fan of long drops, high over the hall, down on their heads.
static func _flung(c: CanvasItem, p: Dictionary, t: float) -> void:
	var o := New._at(Vector2(p["x"], p["y"])) + Vector2(float(p["sx"]), float(p["sy"]))
	var no: int = int(p["no"]) % 97
	var n := 0
	for w: Vector3 in p["to"]:
		var to := New._at(Vector2(w.x, w.y), w.z * 39.2)
		for i in 9:
			n += 1
			var late := 0.1 * _h(n, no)
			var u := (t - late) / 0.24
			if u <= 0.0 or u >= 1.25:
				continue
			var end := to + Vector2(26.0 * (_h(n, no + 1) - 0.5), 14.0 * (_h(n, no + 2) - 0.5))
			var high := 46.0 + 50.0 * _h(n, no + 3)
			var at := func(v: float) -> Vector2: return o.lerp(end, v) - Vector2(0, high * 4.0 * v * (1.0 - v))
			var a: Vector2 = at.call(clampf(u, 0.0, 1.0))
			var b: Vector2 = at.call(clampf(u - 0.1 - 0.16 * _h(n, no + 4), 0.0, 1.0))
			if a.distance_to(b) < 1.0:
				continue
			var s := (a - b).orthogonal().normalized() * (1.2 + 3.4 * _h(n, no + 5) * _h(n, no + 5))
			New._tri(c, a + s, a - s, b, New.DEEP)
			c.draw_circle(a, s.length() * 1.05, New.DEEP)
			if i % 3 == 0:
				c.draw_line(a - s * 0.5, b.lerp(a, 0.4), New.LIT, 1.0)


## Up the side of the block it has run against: fingers of it, that stop, and run down again.
static func _up_the_block(c: CanvasItem, p: Dictionary, t: float) -> void:
	var f := Vector2(p["fx"], p["fy"])
	# (which of its two sides that we see it ran against; else it is behind the block)
	var sides: Array = []
	if f.x < -0.35:
		sides.append(Vector2(1, 0))
	if f.y < -0.35:
		sides.append(Vector2(0, 1))
	var a := 1.0 - New._e(float(p["dur"]) - SOAKS, float(p["dur"]), t)
	var o := Vector2(p["x"], p["y"])
	var no: int = int(p["no"]) % 97
	for sd: Vector2 in sides:
		var on := sd.orthogonal()
		for i in 9:
			var v := (i + 0.5) / 9.0 * 2.0 - 1.0
			var foot := New._at(o + sd * 0.57 + on * v * 0.5)
			var high := (9.0 + 17.0 * _h(i, no) * (1.0 - 0.6 * absf(v))) * sin(PI * 0.5 * minf(1.0, t / 0.12)) * (1.0 - 0.35 * New._e(0.2, 1.4, t))
			var w := 2.0 + 3.0 * _h(i, no + 1)
			New._tri(c, foot - Vector2(w, 0), foot + Vector2(w, 0), foot + Vector2(1.5 * (_h(i, no + 2) - 0.5), -high), Color(New.DEEP, a))
			if i % 3 == 1 and a >= 1.0:
				c.draw_line(foot + Vector2(-w * 0.4, -2), foot + Vector2(0, -high * 0.7), Color("#40587a"), 1.0)
	if t < 0.45:
		for i in 12:
			var u := t / (0.25 + 0.2 * _h(i, no + 20))
			if u >= 1.0:
				continue
			var way := (-f + f.orthogonal() * (_h(i, no + 21) * 2.4 - 1.2)).normalized()
			var q := New._at(o - f * 0.6 + way * 1.1 * u * (0.4 + _h(i, no + 22)), 40.0 * u * (1.0 - u) * (1.0 + 2.0 * _h(i, no + 23)) + 4.0)
			var s := 1.5 + 2.5 * _h(i, no + 24)
			c.draw_rect(Rect2(q.round(), Vector2(s + 1.0, s)), New.DEEP)


static func glow(_P, _c: CanvasItem, _p: Dictionary) -> void:
	pass


static func spots(_P, _p: Dictionary) -> void:
	pass


## THE WAKE: his ink standing up behind him on both sides of the lane, painted (the flood's own wall, assets/fx/censor_flood.png), piece by piece among what stands: each stands up as he
## goes by it, a second long, leans out, and falls.
class Wake:
	extends Node
	const EACH := 0.5
	const INK := "res://assets/fx/censor_flood.png"
	const PW := 1024.0
	const PH := 128.0
	const LONG := 32.0
	var p: Dictionary
	var _parts: Array = []
	var _pic: Texture2D

	func _ready() -> void:
		_pic = load(INK)

	func _exit_tree() -> void:
		for q in _parts:
			if is_instance_valid(q):
				q.queue_free()

	func _process(_dt: float) -> void:
		var t: float = p["t"]
		var A: Array = p.get("ages", [])
		var o := Vector2(p["x"], p["y"])
		var f := Vector2(p["fx"], p["fy"])
		var side := f.orthogonal()
		var pic := int(t * 9.0) % 4
		var stands = get_parent()
		while _parts.size() < A.size() * 2:
			var q := Polygon2D.new()
			q.texture = _pic
			q.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			stands.add_child(q)
			_parts.append(q)
		for i in A.size():
			for n in 2:
				var q: Polygon2D = _parts[i * 2 + n]
				var sd := 1.0 if n == 0 else -1.0
				var h0 := _high(t, A, i, n)
				var h1 := _high(t, A, i + 1, n)
				q.visible = maxf(h0, h1) > 0.03
				if not q.visible:
					continue
				var wide: float = float(p["w"]) * 0.92
				var a: Vector2 = o + f * (i * EACH) + side * sd * wide
				var b: Vector2 = o + f * minf(float(p["a"]), (i + 1) * EACH) + side * sd * wide
				# (it leans out, the further the older)
				var out := side * sd * (0.22 + 0.5 * _old(t, A, i))
				var fa := Iso.to_screen(a.x, a.y)
				var fb := Iso.to_screen(b.x, b.y)
				var la := Iso.to_screen(out.x, out.y) * minf(1.0, h0 * 1.4)
				var lb := Iso.to_screen(out.x, out.y) * minf(1.0, h1 * 1.4)
				var m := ((fa + fb) / 2.0).round()
				q.position = m
				# (the side of it we see: its face where it leans to us, its back where it leans away)
				var back: bool = out.x + out.y < 0.0
				var y := ((4 if back else 0) + pic) * PH
				var u0 := fposmod(i * LONG + (0.0 if n == 0 else 517.0) + float(int(p["no"]) % 700), PW - LONG)
				var ha := PH * h0 * (0.9 + 0.25 * sin(i * 1.7 + n))
				var hb := PH * h1 * (0.9 + 0.25 * sin((i + 1) * 1.7 + n))
				q.polygon = PackedVector2Array([fa - m, fb - m, fb + lb - Vector2(0, hb) - m, fa + la - Vector2(0, ha) - m])
				q.uv = PackedVector2Array([Vector2(u0, y + PH - 0.5), Vector2(u0 + LONG, y + PH - 0.5), Vector2(u0 + LONG, y + 0.5), Vector2(u0, y + 0.5)])

	func _old(t: float, A: Array, i: int) -> float:
		return clampf((t - float(A[mini(i, A.size() - 1)])) / 0.95, 0.0, 1.0)

	## (of the painted wall's height: up at once behind the brush, highest a fifth of a second on, then it comes over)
	func _high(t: float, A: Array, i: int, n: int) -> float:
		if i >= A.size():
			return 0.0
		var k := t - float(A[i])
		var up := smoothstep(0.0, 0.17, k) * (1.0 - smoothstep(0.62, 0.95, k))
		return up * (0.6 + 0.16 * sin(i * 0.9 + n * 2.0) + 0.1 * sin(i * 2.3 + n)) * smoothstep(-0.5, 2.0, float(i))

	const Iso := preload("res://scripts/iso.gd")
