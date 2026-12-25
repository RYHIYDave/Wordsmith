## WHAT THE STOKER PAINTED ANEW SENDS OUT (STOKER_ANEW: stoker_anew.gd; his rules: stoker_anew_rules.gd): perils.gd marks of kind "sa", `a` which. His
## warnings are the FLOOR GOING HOT from under, cracks of it running through the stones just before his blade, his run, his fire come there; then torn fire, and
## soot. And his fire's light on the floor before him. Pictures: tools/stoker_anew_fx_bake.ts, one sheet. The layers they are drawn on: stoker_anew_hall.gd.
##   sweep  what the shovel's blade will pass       coal  one coal: in the air, and burning where it fell       lane  his run's two rails of light
##   jet    THE BLOWOUT's way                       shovel  his shovel standing in the floor                    ring  the cough's black smoke
##   smoke  his chimney's    shade  the shovel's shadow where THE SLAM will fall    slabs  the stones it breaks
##   sparks, dust, bricks  what they are            blast (st_blast, stoker.gd)  his death's
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const ST := preload("res://scripts/stoker.gd")
const Anew := preload("res://scripts/anew.gd")
const SHEET := "res://assets/monsters/stoker_anew_fx.png"
const Signs := preload("res://scripts/boss_signs.gd")

static var _tex: Texture2D = null
static var _at := {}
static var _add: CanvasItemMaterial = null


static func _ready_up() -> void:
	if _tex == null:
		_tex = load(SHEET)
		_at = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/monsters/stoker_anew_fx.json"))


## (a number of its own for a thing, 0 to 1)
static func _own(a: int, b: int) -> float:
	var v := sin(a * 12.9898 + b * 78.233) * 43758.5453
	return v - floorf(v)


static func _pic(c: CanvasItem, set: String, i: int, p: Vector2, tint := Color.WHITE, flip := false) -> void:
	var q: Array = _at[set][i]
	var r := Rect2(roundf(p.x) - float(q[4]), roundf(p.y) - float(q[5]), q[2], q[3])
	if flip:
		r = Rect2(roundf(p.x) - (float(q[2]) - float(q[4])) + float(q[2]), r.position.y, -float(q[2]), q[3])
	c.draw_texture_rect_region(_tex, r, Rect2(q[0], q[1], q[2], q[3]), tint)


## The floor going hot at `w`: `u` 0 to 1 how near the fire is, `t` its clock (it beats, faster and faster); `own` which it is.
static func _heat(c, w: Vector2, u: float, t: float, own: int, a := 1.0) -> void:
	if u <= 0.0 or a <= 0.0:
		return
	var beat := 0.86 + 0.14 * sin(t * (8.0 + 22.0 * u))
	_pic(c, "heat", (own % 3) * 6 + clampi(int(u * 6.0), 0, 5), Iso.to_screen(w.x, w.y), Color(beat, beat, beat, minf(1.0, 0.55 + u) * a), own % 2 == 1)


## THE FIRES. Patches of them, each [where, how live (0 to 1), its age, its own number, how thick the fire lies there (0 at its torn edge, 1 where it lies
## thickest), the way it was flung on the screen (-1 left .. 1 right)], the farthest from the eye first. Each burns by its own clock, flares and sinks in its own
## time, and is a shape of its own: never the same as the one beside it.
static func _fires(c, patches: Array) -> void:
	patches.sort_custom(func(a, b): return a[0].x + a[0].y < b[0].x + b[0].y)
	var last := -1
	for q in patches:
		var own := int(q[3])
		var age: float = q[2]
		var beat := 0.8 + 0.28 * sin(age * lerpf(2.1, 4.6, _own(own, 21)) + own * 2.4)
		var live: float = float(q[1]) * beat
		if live <= 0.07 or not c._fm_floor(q[0]):
			continue
		var mass: float = (0.12 + 0.95 * float(q[4])) * lerpf(0.5, 1.0, clampf(live * 1.5, 0.0, 1.0)) + 0.24 * (_own(own, 22) - 0.5)
		var kind := 0
		if mass > 0.7:
			kind = 4 if _own(own, 23) < 0.6 else 3
		elif mass > 0.46:
			kind = [3, 2, 1][int(_own(own, 23) * 2.99)]
		elif mass > 0.25:
			kind = 1 if _own(own, 23) < 0.55 else 2
		if kind == last:
			kind = [1, 0, 1, 4, 3][kind] if mass > 0.6 else [1, 2, 1, 1, 2][kind]
		last = kind
		var lean := clampi(roundi(float(q[5]) + 0.9 * (_own(own, 24) - 0.5)), -1, 1)
		var f := (int(age * lerpf(8.0, 15.0, _own(own, 25))) + own * 3) % 8
		_pic(c, "flame", (kind * 3 + lean + 1) * 8 + f, Iso.to_screen(q[0].x, q[0].y) + Vector2(0, 3), Color.WHITE if live > 0.24 else Color(0.8, 0.6, 0.6))


## The way `d` on the floor lies on the screen, left (-1) to right (1).
static func _across(d: Vector2) -> float:
	return clampf(Iso.to_screen(d.x, d.y).normalized().x * 1.3, -1.0, 1.0) if d.length() > 0.01 else 0.0


static func _scorch(c, w: Vector2, left: float, own: int, k := 1.0) -> void:
	if left > 0.03 and (not c.has_method("_fm_floor") or c._fm_floor(w)):
		_pic(c, "scorch", own % 3, Iso.to_screen(w.x, w.y), Color(1, 1, 1, left * k), own % 2 == 1)


## (perils.gd _draw_st, on the floor under the figures: his death's blast, stoker.gd's own)
static func draw(c, p: Dictionary) -> void:
	_ready_up()
	if p["kind"] == "st_blast":
		_blast(c, p["t"], Vector2(p["x"], p["y"]))


static func _blast(c, t: float, o: Vector2) -> void:
	var since := t - ST.DIES_HIT
	if since < 0.0:
		return
	var left := 1.0 - ST.smooth(ST.DIES_LONG, ST.DIES_LONG + 1.3, t)
	for i in 6:
		var a := i * TAU / 5.0
		_scorch(c, o + Vector2(cos(a), sin(a)) * (0.0 if i == 5 else 0.75) * clampf(since / 0.12, 0.0, 1.0), left, i)
	var front := ST.blast_at(since)
	var fires: Array = []
	if not is_nan(front):
		var n := roundi(TAU * front / 0.5)
		for j in n:
			fires.append([o + Vector2.from_angle(j * TAU / n + 0.2 * _own(j, 1)) * (front - 0.4 * _own(j, 2)), 1.0 - 0.6 * front / 3.5, since + _own(j, 5), j, 0.8 * _own(j, 3), _across(Vector2.from_angle(j * TAU / n))])
	# (what is left burning where he stood)
	for j in 7:
		var a2 := j * 2.4
		fires.append([o + Vector2(cos(a2), sin(a2)) * (0.25 + 0.75 * _own(j, 4)), 0.8 * (1.0 - ST.smooth(0.8, 2.2, since - 0.1 * j)), since + _own(j, 6), j + 40, 0.15 + 0.6 * _own(j, 7), 0.0])
	_fires(c, fires)



# --- HIS MARKS ("sa") -------------------------------------------------------------------------------------------------------------------------------

static func hall(m):
	return load("res://scripts/stoker_anew_hall.gd").of(m.mgr.perils) if m.mgr != null and m.mgr.perils != null and is_instance_valid(m.mgr.perils) else null


## A mark of his laid at `at`: {kind, a, x, y, t, dur, src, by} and what `more` says. Handed back, for his rules to keep.
static func lay(m, a: String, at: Vector2, more: Dictionary) -> Dictionary:
	var c = m.mgr.perils
	var p := {"kind": "sa", "a": a, "x": at.x, "y": at.y, "t": 0.0, "dur": 1.0, "src": m, "by": c._by(m)}
	p.merge(more, true)
	c.list.append(p)
	if DisplayServer.get_name() != "headless":
		hall(m).m = m
	return p


static func hurt(m, hero, dmg: float) -> void:
	var c = m.mgr.perils
	hero.kick(2.0)
	c._hurt({"kind": "sa", "x": m.world.x, "y": m.world.y, "src": m, "by": c._by(m)}, dmg)


static func sparks(m, at: Vector2, n: int, z: float) -> void:
	lay(m, "sparks", at, {"n": n, "z": z, "own": randi() % 997, "dur": 0.6})


static func dust(m, at: Vector2, n: int, big: float) -> void:
	lay(m, "dust", at, {"n": n, "big": big, "own": randi() % 997, "dur": 0.9})


## At each foot he throws down, running: sparks to both sides, soot off the floor.
static func wake(m, at: Vector2, f: Vector2) -> void:
	lay(m, "sparks", at + f * 1.6, {"n": 12, "z": 0.05, "own": randi() % 997, "dur": 0.6, "f": f})
	lay(m, "dust", at - f * 0.4, {"n": 2, "big": 0.3, "own": randi() % 997, "dur": 0.7})


## He goes into the wall at `at`: dust, bricks, sparks.
static func wall(m, at: Vector2, f: Vector2) -> void:
	lay(m, "bricks", at, {"f": f, "own": randi() % 997, "dur": 1.6})
	lay(m, "dust", at, {"n": 9, "big": 1.0, "own": randi() % 997, "dur": 1.2})
	lay(m, "sparks", at, {"n": 22, "z": 0.8, "own": randi() % 997, "dur": 0.6})


## HIS CHIMNEY'S SMOKE in a move: each puff hangs where he left it and rises: a flat streamer behind him as he runs, a ring over him as he goes round.
## Overfull (his doors slammed for the run; swelling), steam shrieks out of it, white.
const PUFFS := {"every": 1.0 / 45.0, "lives": 0.8, "runs": 0.5, "most": 44}
static func smokes(m, dt: float) -> void:
	var at: Array = m.h2.flue(m)
	if at.is_empty():
		return
	var p = m.get_meta("smoke") if m.has_meta("smoke") else null
	if p == null or p.get("over", false) or p["src"] != m or not m.mgr.perils.list.has(p):
		p = lay(m, "smoke", m.world, {"puffs": [], "dur": 1e9, "due": 0.0, "was": at, "nth": 0})
		m.set_meta("smoke", p)
	var list := str(m.h2.act["list"])
	# (thin and soon gone while the shovel is up in it: that is to be seen)
	var thin := list in ["slam", "slamB"]
	var every: float = float(PUFFS["every"]) * (2.4 if thin else 1.0)
	p["due"] = float(p["due"]) + dt
	var n := int(float(p["due"]) / every)
	p["due"] = float(p["due"]) - n * every
	for i in mini(n, 6):
		var u := (i + 1.0) / n
		var w: Vector2 = (p["was"][0] as Vector2).lerp(at[0], u)
		p["nth"] = int(p["nth"]) + 1
		var white: bool = (list == "start" and float(m.h2.act["lt"]) > 0.08) or (list == "swell" and float(m.h2.act["lt"]) > 0.5) or (list == "wheel" and i % 2 == 0)
		p["puffs"].append([w, lerpf(p["was"][1], at[1], u), float(p["t"]) - (1.0 - u) * dt, p["nth"], white, PUFFS["runs"] if list == "run" else (0.34 if thin else PUFFS["lives"])])
	p["was"] = at
	while p["puffs"].size() > int(PUFFS["most"]):
		p["puffs"].pop_front()


static func _smoke(n: CanvasItem, p: Dictionary) -> void:
	for q in p["puffs"]:
		var age: float = float(p["t"]) - float(q[2])
		var u := age / float(q[5])
		if u < 0.0 or u >= 1.0:
			continue
		var own: int = q[3]
		var white: bool = q[4]
		var up: float = float(q[1]) * 0.82 + (210.0 if white else 34.0) * pow(age, 0.8)
		var at := Iso.to_screen(q[0].x, q[0].y) - Vector2((_own(own, 3) - 0.5) * 22.0 * u, up)
		var tint := Color(0.96, 0.94, 0.95, 0.8 * (1.0 - u)) if white else Color(0.62, 0.55, 0.64, 0.9 * (1.0 - u * u))
		if u < 0.05 and not white:
			tint = Color(0.86, 0.46, 0.32, 0.9)
		tint.a *= _off_him(n, at)
		_pic(n, "puff", (own % 3) * 6 + clampi(int(u * (4.0 if white else 3.4)), 0, 5), at, tint, own % 2 == 1)


## A step of one (its clock has run on already): false, it is gone.
static func step(c, p: Dictionary, dt: float) -> bool:
	var m = p["src"]
	var there: bool = is_instance_valid(m) and not m.dead
	if p.get("gone", false) or (not there and p["a"] in ["sweep", "lane", "jet", "shade"]):
		p["fades"] = float(p.get("fades", 0.0)) + dt
		return float(p["fades"]) < (0.0 if p["a"] == "shovel" else 0.3)
	if not is_instance_valid(m):
		return false
	var t: float = p["t"]
	match p["a"]:
		"smoke":
			p["over"] = p["puffs"].is_empty() or t - float(p["puffs"][-1][2]) > 0.9
			return not p["over"]
		"sweep":
			# (its clock is his: held up, so is it)
			var act = m.h2.act
			if act == null or not is_same(act["peril"], p):
				p["gone"] = true
			elif act["list"] == "attack":
				p["t"] = act["lt"]
			return float(p["t"]) < float(p["dur"])
		"coal":
			_coal(c, p, t)
			if t > float(p["flight"]) and c.look != null:
				c.look.spot(Iso.to_screen(p["x"], p["y"]) / 2.0, 26.0, 0.85 * live(p))
			return t < float(p["flight"]) + float(p["burns"]) + float(p.get("flare", 0.0)) + 0.9
		"shade":
			var doing = m.h2.act
			if doing == null or not is_same(doing["peril"], p):
				p["gone"] = true
			else:
				p["t"] = doing["lt"]
			return float(p["t"]) < float(p["dur"])
		"jet":
			if p.get("on", false) and c.look != null:
				var f: Vector2 = m.h2.facing(m)
				for k in [1.2, 2.6, 4.0, 5.2]:
					c.look.spot(Iso.to_screen(m.world.x + f.x * k, m.world.y + f.y * k) / 2.0 - Vector2(0, 14), 44.0, 0.95)
	return t < float(p["dur"])


## How live a coal's fire is now, 0 to 1.
static func live(p: Dictionary) -> float:
	var age: float = float(p["t"]) - float(p["flight"])
	var long: float = float(p["burns"]) + float(p.get("flare", 0.0))
	if age < 0.0:
		return 0.0
	return (1.0 if age < 0.2 or p.has("flare") else 0.78) * (1.0 - ST.smooth(long - 0.45, long, age))


static func _coal(c, p: Dictionary, t: float) -> void:
	var hero = c.hero
	if t < float(p["flight"]) or not hero.alive or Anew.fallen(p["src"]):
		return
	var H: Dictionary = load("res://scripts/stoker_anew_rules.gd").HARD
	var near: bool = hero.world.distance_to(Vector2(p["x"], p["y"])) <= 0.5 + ST.HERO_R * 0.4 and c._st_free()
	if not p.has("next"):
		p["next"] = float(p["flight"]) + float(H["every"])
		# (those that come down together strike him once between them)
		if near and float(c._clock) - float(c.get_meta("sa_hit", -9.0)) > 0.4:
			c.set_meta("sa_hit", float(c._clock))
			c._hurt(p, float(p["dmg"]) * float(H["coal"]), Vector2(p["x"], p["y"]), "fire")
		return
	if t >= float(p["next"]) and live(p) > 0.4:
		p["next"] = t + float(H["every"]) if near else t
		if near and float(c._clock) - float(c.get_meta("sa_burn", -9.0)) > 0.4:
			c.set_meta("sa_burn", float(c._clock))
			c._hurt(p, float(p["dmg"]) * float(H["burn"]), Vector2(p["x"], p["y"]), "fire", true)


## On the stones, under everyone (the floor's own layer, cut off where the floor ends).
static func on_floor(n: CanvasItem, _c, p: Dictionary) -> void:
	var t: float = p["t"]
	var o := Vector2(p["x"], p["y"])
	var gone: float = 1.0 - float(p.get("fades", 0.0)) / 0.3
	var R = load("res://scripts/stoker_anew_rules.gd")
	match p["a"]:
		"sweep":
			if not p.has("marks"):
				p["marks"] = _sweep_marks(R, o, p["f"], p)
			for q in p["marks"]:
				var till: float = float(q[1]) - t
				if till < float(R.AHEAD) and till > -0.22:
					var u := 1.0 - till / float(R.AHEAD) if till > 0.0 else 1.0
					_heat(n, q[0], u, t, q[2], gone * (1.0 if till > 0.0 else 1.0 + till / 0.22))
		"shade":
			_shade(n, R, p, t, o, gone)
		"slabs":
			_slabs(n, p, t, o)
		"lane":
			_lane(n, p, t, o, gone)
		"jet":
			_jet_way(n, p, t, o, gone)
		"coal":
			var age := t - float(p["flight"])
			if age < 0.0:
				_heat(n, o, 0.35 + 0.65 * t / float(p["flight"]), t, p["own"], 1.0)
			else:
				var long: float = float(p["burns"]) + float(p.get("flare", 0.0))
				_scorch(n, o, 1.0 - ST.smooth(long, long + 0.9, age), p["own"])
		"shovel":
			# (split stones where it stands)
			_pic(n, "scorch", 1, Iso.to_screen(o.x, o.y), Color(1, 1, 1, 0.7))


## Where the floor goes hot for his three swings: [where, when the blade is there, its own number]: two rows of it, under the blade and just inside.
static func _sweep_marks(R, o: Vector2, f: Vector2, p: Dictionary) -> Array:
	var out: Array = []
	var was: Vector2 = R.root_of("attack", p["o_at"])
	for s in R.SWINGS:
		var t: float = s[1]
		var last := INF
		while t < minf(minf(float(s[2]), 2.04), float(p["last"])):
			if t < float(p["first"]):
				t += 1.0 / 120.0
				continue
			var b: Array = R.blade(t)
			if absf(float(b[0]) - last) > 24.0:
				last = b[0]
				var at: Vector2 = R.spot(o, f, R.root_of("attack", t) - was)
				var w: Vector2 = R.way(f, b[0])
				out.append([at + w * float(b[2]) * 0.86, t, out.size()])
				if out.size() % 2 == 0:
					out.append([at + w * float(b[2]) * 0.46, t, out.size() + 7])
			t += 1.0 / 120.0
	return out


## THE SLAM's shadow: the shovel's own, falling where it will strike: wide and thin while it is high over him, gathering, black as it comes; a dull red along its
## rim at the last. Nothing else marks it.
static func _shade(n: CanvasItem, R, p: Dictionary, t: float, o: Vector2, gone: float) -> void:
	var u := clampf((t - 0.16) / (R.HITS - 0.16), 0.0, 1.0)
	if u <= 0.0:
		return
	var f: Vector2 = p["f"]
	var side := Vector2(f.y, -f.x)
	var act = p["src"].h2.act if is_instance_valid(p["src"]) else null
	var list := str(act["list"]) if act != null and act["list"] in ["slam", "slamB"] else "slam"
	var B: Array = R.table(list)["blade"][21]
	var far: float = R.root_of(list, R.HITS).x
	var heel: float = far + float(B[1])
	var lip: float = far + float(B[2])
	var wide := lerpf(1.55, 1.0, u)
	var half := 0.4 * wide
	if Signs.FAR_SIGNS:
		_shade_hot(n, o, f, side, heel, lip, u, t, gone)
	for q in ([[1.3, Color(0.74, 0.12, 0.2, (0.22 + 0.6 * u) * gone)], [1.0, Color(0.02, 0.01, 0.05, (0.55 + 0.4 * u) * gone)]] as Array):
		var k: float = q[0]
		var g: float = (k - 1.0) * 0.3
		# (the blade, its shoulders sloped to the shaft; the nearer half of the shaft)
		_floor_poly(n, o, f, side, [[heel - 1.05 - g, -0.07 * k], [heel - 0.12, -0.07 * k], [heel - 0.02 - g, -half * 0.86 - g], [lip + g, -half - g], [lip + g, half + g], [heel - 0.02 - g, half * 0.86 + g], [heel - 0.12, 0.07 * k], [heel - 1.05 - g, 0.07 * k]], q[1])


## (seen from far, boss_signs.gd, off: the stones about it are hot already: his own ember, as before his run, breaks out along the shade's edge, torn, brightest at the lip)
static func _shade_hot(n: CanvasItem, o: Vector2, f: Vector2, side: Vector2, heel: float, lip: float, u: float, t: float, gone: float) -> void:
	if Signs.mute:
		return
	# (its shape twice, torn, ember and gold, wider than the shade; it licks, and at the last it stands out far)
	for ring in [[0.36, Color(0.80, 0.16, 0.10)], [0.19, Color(0.98, 0.46, 0.12)], [0.04, Color(1.0, 0.84, 0.42)]]:
		var g: float = float(ring[0]) * (0.55 + 0.75 * u)
		var pts: Array = []
		var out := [[heel - 1.10, -0.30], [heel - 0.55, -0.36], [heel - 0.16, -0.36], [heel - 0.04, -0.50], [heel + 0.2, -0.52], [heel + 0.45, -0.52], [lip - 0.2, -0.52], [lip, -0.52], [lip, -0.16], [lip, 0.16], [lip, 0.52], [lip - 0.2, 0.52], [heel + 0.45, 0.52], [heel + 0.2, 0.52], [heel - 0.04, 0.50], [heel - 0.16, 0.36], [heel - 0.55, 0.36], [heel - 1.10, 0.30]]
		var c := Vector2((heel + lip) / 2.0 - 0.3, 0.0)
		for j in out.size() * 2:
			var a := Vector2(out[j / 2][0], out[j / 2][1])
			var b := Vector2(out[(j / 2 + 1) % out.size()][0], out[(j / 2 + 1) % out.size()][1])
			var p := a if j % 2 == 0 else a.lerp(b, 0.5)
			var n_ := Vector2(signf(p.x - c.x) if absf(p.y) < 0.3 and absf(p.x - c.x) > 0.9 else 0.0, signf(p.y)).normalized()
			var lick := 0.35 + 1.05 * _own(j, 77) * (0.75 + 0.25 * sin(t * 23.0 + j * 2.1))
			pts.append([p.x + n_.x * g * lick, p.y + n_.y * g * (lick if j % 2 else 0.45)])
		if Geometry2D.triangulate_polygon(PackedVector2Array(pts.map(func(e): return Vector2(e[0], e[1])))).size() > 0:
			_floor_poly(n, o, f, side, pts, Color(ring[1], gone * clampf(u * 5.0, 0.0, 1.0)))


static func _floor_poly(n: CanvasItem, o: Vector2, f: Vector2, side: Vector2, at: Array, col: Color) -> void:
	var pts := PackedVector2Array()
	for e in at:
		var w: Vector2 = o + f * float(e[0]) + side * float(e[1])
		pts.append(Iso.to_screen(w.x, w.y))
	n.draw_colored_polygon(pts, col)


## The slabs under it: broken along where it lay, thrown up and fallen back askew; the cracks fade.
static func _slabs(n: CanvasItem, p: Dictionary, t: float, o: Vector2) -> void:
	var f: Vector2 = p["f"]
	var side := Vector2(f.y, -f.x)
	var own: int = p["own"]
	var left := 1.0 - ST.smooth(1.5, 2.4, t)
	for i in 9:
		var h := _own(own, i)
		var h2 := _own(own, i + 20)
		var mid := o + f * ((i % 5) * 0.3 - 0.62 + 0.12 * h) + side * ((-0.36 if i % 2 == 0 else 0.34) + 0.2 * (h2 - 0.5))
		var up := maxf(0.0, (92.0 + 70.0 * h) * t - 560.0 * t * t)
		var turn := (h - 0.5) * 0.9
		var r := 0.17 + 0.09 * h2
		var top := PackedVector2Array()
		var low := PackedVector2Array()
		for q in [[-1.0, -0.8], [0.9, -1.0], [1.0, 0.7], [-0.7, 1.0]]:
			var c: Vector2 = mid + (f * float(q[0]) + side * float(q[1])).rotated(turn) * r
			var s := Iso.to_screen(c.x, c.y)
			low.append(s + Vector2(0, 2))
			top.append(s - Vector2(0, up + 3.0 + 3.0 * h))
		n.draw_colored_polygon(low, Color(0.02, 0.015, 0.05, 0.85 * left))
		n.draw_colored_polygon(top, Color([Color("#3a3646"), Color("#4a4654"), Color("#2c2838")][i % 3], left))
		n.draw_polyline(PackedVector2Array([top[0], top[1], top[2]]), Color(0.5, 0.47, 0.54, 0.8 * left), 1.0)


## HIS RAILS: through the two cracks of his doors light falls before him in two long bars; between them the floor goes hot, from him to the wall.
static func _lane(n: CanvasItem, p: Dictionary, t: float, o: Vector2, gone: float) -> void:
	var f: Vector2 = p["f"]
	var side := Vector2(f.y, -f.x)
	var far: float = p["far"]
	var u := clampf(t / float(p["wind"]), 0.0, 1.0)
	var act = p["src"].h2.act if is_instance_valid(p["src"]) and p["src"].h2 != null else null
	var done: float = float(act.get("gone", 0.0)) if act != null and act.get("list") == "run" and is_same(act["peril"], p) else float(p.get("done", 0.0))
	p["done"] = done
	var grown := far * clampf(u * 2.4, 0.0, 1.0)
	var i := 0
	var r := 0.9
	while r < grown:
		if r > done + 0.4:
			_heat(n, o + f * r + side * (0.34 if i % 2 == 0 else -0.34), clampf(0.25 + u * 0.95 - 0.25 * r / far, 0.05, 1.0), t, i, gone)
		r += 0.62
		i += 1
	# (the bars: each one length of light, brightest by him, dying out along it; they shake as his doors do)
	var a := done + 0.5
	if grown <= a + 0.1:
		return
	var k := gone * clampf(u * 5.0, 0.0, 1.0)
	for s in [-0.4, 0.4]:
		var shake: float = 0.82 + 0.18 * sin(t * 41.0 + s * 9.0)
		for q in [[0.13, Color(0.98, 0.42, 0.1, 0.5 * k * shake)], [0.055, Color(1.0, 0.86, 0.5, 0.85 * k * shake)]]:
			var pts := PackedVector2Array()
			var cols := PackedColorArray()
			for e in [[a, -1.0], [grown, -1.0], [grown, 1.0], [a, 1.0]]:
				var out: float = e[0]
				var w: Vector2 = o + f * out + side * (float(s) * (1.0 + 0.03 * out) + float(e[1]) * float(q[0]) * (1.0 + 0.09 * out))
				pts.append(Iso.to_screen(w.x, w.y))
				var c: Color = q[1]
				c.a *= 1.0 - 0.62 * out / far
				cols.append(c)
			n.draw_polygon(pts, cols)


## THE BLOWOUT's way: hot where it will come first, all the while he swells; then before its edge as it goes round to his right.
static func _jet_way(n: CanvasItem, p: Dictionary, t: float, o: Vector2, gone: float) -> void:
	if Signs.FAR_SIGNS:
		_jet_round(n, p, t, o, gone)
		return
	var on: bool = p.get("on", false)
	var now: float = p.get("now", 0.0)
	var f: Vector2 = p["f"]
	var at: Vector2 = p.get("o", o)
	var nth := 0
	for k in 16:
		var deg := k * 22.5
		for row in 4:
			nth += 1
			if (k + row) % 2 == 1 and row != 3:
				continue
			var r: float = [1.35, 2.5, 3.6, 4.6][row]
			var w := at + f.rotated(deg_to_rad(deg)) * r
			var ahead := deg - now
			if not on:
				# (its first way, and the way it will go: a little of what comes next)
				if k > 1:
					continue
				var u := clampf((t - 0.25 - 0.07 * row - 0.25 * k) / 0.9, 0.0, 1.0)
				_heat(n, w, u, t, nth, gone)
			elif ahead > 0.0 and ahead < 72.0:
				_heat(n, w, clampf(1.1 - ahead / 72.0, 0.0, 1.0), t, nth, gone)
			elif ahead <= 0.0 and r < float(p.get("reach", 5.0)):
				_scorch(n, w, clampf(1.0 + ahead / 220.0, 0.0, 1.0) * gone, nth, 0.6)
	if not on:
		for row in 3:
			_heat(n, at + f * ([1.9, 3.1, 4.3][row] as float), clampf((t - 0.3 - 0.08 * row) / 0.9, 0.0, 1.0), t, 50 + row, gone)


## (seen from far, boss_signs.gd, off: it goes ALL ROUND him, and so the floor goes hot all round him, from under his feet outward as he swells, in the bright ember of his run; it
## stays so till the fire has been there.)
static func _jet_round(n: CanvasItem, p: Dictionary, t: float, o: Vector2, gone: float) -> void:
	if Signs.mute:
		return
	var on: bool = p.get("on", false)
	var now: float = p.get("now", 0.0)
	var f: Vector2 = p["f"]
	var at: Vector2 = p.get("o", o)
	var m = p["src"]
	if not is_instance_valid(m):
		return
	if not p.has("spots"):
		# (how far the fire reaches that way; the stones that will be hot, none where the next one would be looked for)
		var R = load("res://scripts/stoker_anew_rules.gd")
		var all: Array = []
		for row in 5:
			var r := 1.05 + 0.98 * row
			var many := [5, 9, 13, 17, 21][row] as int
			for k in many:
				var own := row * 40 + k
				var deg := 360.0 * (k + 0.5 * (row % 2) + 0.55 * (_own(own, 61) - 0.5)) / many
				var far: float = r + 0.42 * (_own(own, 62) - 0.5)
				if far < R.reach(m, at, f.rotated(deg_to_rad(deg))) + 0.1:
					all.append([deg, far, own])
		p["spots"] = all
	for q in p["spots"]:
		var w: Vector2 = at + f.rotated(deg_to_rad(q[0])) * float(q[1])
		var ahead := fposmod(float(q[0]), 360.0) - now
		if not on:
			var u := clampf((t - 0.10 - 0.085 * float(q[1])) / 0.75, 0.0, 1.0)
			if u > 0.0:
				_heat(n, w, clampf(0.42 + 0.62 * u, 0.0, 1.0), t, q[2], gone * minf(1.0, u * 4.0))
		elif ahead > 0.0:
			_heat(n, w, 1.0, t, q[2], gone)
		elif float(q[1]) < float(p.get("reach", 5.0)):
			_scorch(n, w, clampf(1.0 + ahead / 220.0, 0.0, 1.0) * gone, q[2], 0.6)


## (perils.gd _draw) The fires, standing on the floor under the figures.
static func draw_sa(c) -> void:
	_ready_up()
	var fires: Array = []
	for p in c.list:
		if p["kind"] != "sa" or p["a"] != "coal":
			continue
		var age: float = float(p["t"]) - float(p["flight"])
		var k := live(p)
		if age < 0.0 or k <= 0.05:
			continue
		var w := Vector2(p["x"], p["y"])
		var on: Vector2 = (w - (p["from"] as Vector2)).normalized()
		var own: int = p["own"]
		var big := 1.25 if p.has("flare") else 1.0
		fires.append([w, k * big, age + 1.7 * _own(own, 40), own, [0.95, 0.62, 0.8, 0.5, 1.0][own % 5] * big, _across(on)])
		for j in 1 + own % 2:
			fires.append([w + on.rotated((_own(own, j + 32) - 0.5) * 3.4) * (0.24 + 0.24 * _own(own, j + 36)), k * 0.75, age + 1.7 * _own(own, j + 41), own + j + 1, 0.12 + 0.2 * _own(own, j + 44), _across(on)])
		if age < 0.3:
			for j in 7:
				var a2 := j * 0.9 + _own(own, j)
				var far := (0.4 + 0.9 * _own(j, own)) * age * 4.0
				var q := Iso.to_screen(w.x + cos(a2) * far, w.y + sin(a2) * far) - Vector2(0, (130.0 + 90.0 * _own(own, j + 9)) * age * (1.0 - age / 0.3) + 1.0)
				c.draw_rect(Rect2(q.round(), Vector2(3, 2)), Color("#ffe07c") if age < 0.14 else Color("#fb7a1c"))
	if not fires.is_empty():
		_fires(c, fires)


## Among the figures: a coal in the air with a rag of its own fire behind it; his shovel standing where he drove it.
static func stand(hall_, _c, p: Dictionary) -> void:
	if p["a"] == "coal":
		var t: float = p["t"]
		var fl: float = p["flight"]
		for j in 3:
			var then := t - j * 0.035
			var s: Sprite2D = hall_.prop(p, j)
			s.visible = t <= fl and then >= 0.0
			if not s.visible:
				continue
			var u := clampf(then / fl, 0.0, 1.0)
			var w: Vector2 = (p["from"] as Vector2).lerp(Vector2(p["x"], p["y"]), u)
			var z: float = float(p["high"]) * (1.0 - u) + 1.5 * u * (1.0 - u) * float(p["high"])
			var P: Array = _at["lump"][(int(t * 22.0) + int(p["own"])) % 8] if j == 0 else _at["rag"][(j - 1) * 4 + (int(t * 24.0) + int(p["own"])) % 4]
			_put(s, P, w, z * ST.TILE3 * 0.82)
	elif p["a"] == "shovel":
		var s2: Sprite2D = hall_.prop(p, 0)
		var m = p["src"]
		s2.visible = not p.get("gone", false)
		var f: Vector2 = p["f"]
		var root: Vector2 = p["root"]
		# (baked from his floor point; it stands before or behind him by where its blade is)
		var P2: Array = _at["shovel"][m.art.side_of(f.x, f.y)[0]]
		var r := Iso.to_screen(root.x, root.y)
		s2.region_rect = Rect2(P2[0], P2[1], P2[2], P2[3])
		s2.position = Vector2(r.x, (float(p["x"]) + float(p["y"])) * 16.0)
		s2.offset = Vector2(-float(P2[4]), -float(P2[5]) + r.y - s2.position.y)


static func _put(s: Sprite2D, P: Array, w: Vector2, up: float) -> void:
	var scr := Iso.to_screen(w.x, w.y)
	s.region_rect = Rect2(P[0], P[1], P[2], P[3])
	s.position = Vector2(scr.x, (w.x + w.y) * 16.0)
	s.offset = Vector2(-float(P[4]), -float(P[5]) + scr.y - s.position.y - up)


## How much of what is laid over everyone is let be at `at`: none of it on the hero, so that he is never lost in it.
static func _off_him(n: CanvasItem, at: Vector2) -> float:
	var hero = n.get_parent().c.hero
	if hero == null or not hero.alive:
		return 1.0
	return smoothstep(26.0, 74.0, ((at - Iso.to_screen(hero.world.x, hero.world.y) + Vector2(0, 30)) * Vector2(1.0, 0.8)).length())


static func _puff(n: CanvasItem, own: int, u: float, at: Vector2, tint: Color) -> void:
	tint.a *= _off_him(n, at)
	if u >= 0.0 and u < 1.0:
		_pic(n, "puff", (own % 3) * 6 + clampi(int(u * 6.0), 0, 5), at, tint, own % 2 == 1)


## Over everyone: dust, bricks, the black ring he coughs.
static func over(n: CanvasItem, _c, p: Dictionary) -> void:
	var t: float = p["t"]
	var o := Vector2(p["x"], p["y"])
	var at := Iso.to_screen(o.x, o.y)
	match p["a"]:
		"smoke":
			_smoke(n, p)
		"dust":
			var own: int = p["own"]
			for i in int(p["n"]):
				var a := TAU * _own(own, i)
				var u := t / (float(p["dur"]) * (0.7 + 0.3 * _own(own, i + 9)))
				var far: float = (0.25 + 0.9 * _own(own, i + 20)) * float(p["big"]) * (1.0 - pow(1.0 - minf(u, 1.0), 2.0))
				var q := at + Iso.to_screen(cos(a) * far, sin(a) * far) - Vector2(0, 6.0 + (20.0 + 46.0 * _own(own, i + 30)) * float(p["big"]) * minf(u, 1.0))
				_puff(n, own + i, u, q, Color(0.62, 0.5, 0.47, 0.9))
		"bricks":
			var f: Vector2 = p["f"]
			for i in 16:
				var h := _own(int(p["own"]), i)
				var h2 := _own(int(p["own"]), i + 40)
				var w := o - f * (0.3 + 2.4 * h * minf(t * 1.6, 1.0)) + f.orthogonal() * (h2 - 0.5) * (1.2 + 3.0 * minf(t * 1.6, 1.0))
				var z := maxf(0.0, 70.0 * (0.5 + h2) + 120.0 * h * t - 420.0 * t * t)
				var q2 := Iso.to_screen(w.x, w.y) - Vector2(0, z)
				var big := Vector2(5 + 4 * int(h * 3.0), 4 + 2 * int(h2 * 3.0))
				var col: Color = [Color("#6e3a38"), Color("#87504a"), Color("#4a2a32")][i % 3]
				col.a = 1.0 - ST.smooth(1.1, 1.6, t)
				n.draw_rect(Rect2(q2.round(), big), col)
				n.draw_rect(Rect2(q2.round(), Vector2(big.x, 1)), Color(0.72, 0.5, 0.46, col.a))
		"ring":
			# (one black ring of smoke out of his mouth, rolling away before him, widening, rising)
			var f2: Vector2 = p["f"]
			var u2 := t / float(p["dur"])
			var mid := at + Iso.to_screen(f2.x, f2.y) * (0.9 + 1.7 * (1.0 - pow(1.0 - u2, 2.0))) - Vector2(0, 44.0 + 30.0 * u2)
			var ax := Iso.to_screen(-f2.y, f2.x) / 32.0
			for i in 22:
				var a2 := TAU * i / 22.0 + t * 0.8
				var r := 16.0 + 44.0 * sqrt(u2)
				_puff(n, i, 0.02 + u2 * 0.42, mid + ax * cos(a2) * r * 0.75 + Vector2(0, -sin(a2) * r), Color(0.17, 0.14, 0.2, 0.95 * (1.0 - ST.smooth(0.65, 1.0, u2))))


## Over the dark: sparks.
static func sparkle(n: CanvasItem, _c, p: Dictionary) -> void:
	if p["a"] != "sparks":
		return
	var t: float = p["t"]
	var own: int = p["own"]
	for i in int(p["n"]):
		var h := _own(own, i)
		var h2 := _own(own, i + 50)
		var long := 0.22 + 0.34 * _own(own, i + 90)
		if t >= long:
			continue
		var d := Vector2.from_angle(TAU * h)
		if p.has("f"):
			# (ploughed up: to both sides and back)
			var f: Vector2 = p["f"]
			d = f.orthogonal() * (1.0 if i % 2 == 0 else -1.0) * (0.6 + h) - f * 0.7 * h2
		var w := Vector2(p["x"], p["y"]) + d * (0.15 + (1.2 + 2.6 * h2) * t)
		var z := maxf(0.0, float(p["z"]) * 32.0 + (90.0 + 130.0 * h2) * t - 420.0 * t * t)
		var q := (Iso.to_screen(w.x, w.y) - Vector2(0, z)).round()
		var u := t / long
		var col := Color("#fffbe4") if u < 0.25 else (Color("#ffb236") if u < 0.55 else (Color("#fb7a1c") if u < 0.8 else Color("#8c1a1a")))
		n.draw_rect(Rect2(q, Vector2(3, 3) if i % 3 == 0 else Vector2(2, 2)), col)


# --- A BLOW ON HIM: one short jerk of all that iron, away from the hero, and its plates rattling. Never a stop. -------------------------------------

static func jerk(m, k: float) -> void:
	var hero = m.mgr.hero
	var d := Iso.to_screen(m.world.x - hero.world.x, m.world.y - hero.world.y).normalized() if hero != null else Vector2.RIGHT
	m.set_meta("jerk", [Time.get_ticks_msec(), d, k])


static func jerked(m) -> Vector2:
	if not m.has_meta("jerk"):
		return Vector2.ZERO
	var q: Array = m.get_meta("jerk")
	var t := (Time.get_ticks_msec() - int(q[0])) / 1000.0
	if t > 0.22:
		return Vector2.ZERO
	var k: float = q[2]
	var out: float = 7.0 * k * (1.0 - t / 0.22) ** 2
	var shake := 2.0 * k if int(t * 30.0) % 2 == 0 else -2.0 * k
	return ((q[1] as Vector2) * out + Vector2(0, shake * (1.0 - t / 0.22))).round()


## HIS FIRE'S LIGHT ON THE FLOOR, with his bars' shadow in it; it turns as he turns, breathes as he breathes, and roars as he winds up. A picture on the floor
## under everyone, laid once a frame he is shown.
static func gleam(m, list: String, _i: int) -> void:
	_ready_up()
	var s = m.get_node_or_null("StokerGleam")
	if s == null:
		s = Gleam.new()
		s.name = "StokerGleam"
		s.of = m
		if _add == null:
			_add = CanvasItemMaterial.new()
			_add.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
		s.material = _add if hall(m) == null else hall(m).bars
		m.add_child(s)
		m.move_child(s, 0)
	s.list = list
	s.asked = Engine.get_process_frames()


class Gleam extends Node2D:
	var of
	var list := ""
	var asked := 0

	func _process(_dt: float) -> void:
		var m = of
		visible = is_instance_valid(m) and m._sprite != null and m._sprite.visible and Engine.get_process_frames() - asked < 3 and not (m.dead and m._anim_t > ST.DIES_HIT)
		if not visible:
			return
		position = m._sprite.position
		var lk = m.mgr.perils.look if m.mgr != null and m.mgr.perils != null else null
		var t: float = m._anim_t
		var k := 0.62 + 0.1 * sin(t / 2.4 * TAU)
		if list == "die":
			k = 0.6 + 0.9 * ST.smooth(0.3, 1.45, t)
		elif m.h2 != null and m.h2.has_method("door") and m.h2.act != null:
			# (his doors shut: only what falls through the bars; open: the hall's own light, stoker_anew_hall.gd)
			var d: Vector2 = m.h2.door(m)
			k = (0.28 + 0.4 * d.y) * (1.0 - clampf(d.x * 1.5, 0.0, 1.0)) * (0.35 if list in ["start", "run", "wheel", "brake"] else 1.0)
		k *= 1.0 + 0.05 * sin(Time.get_ticks_msec() * 0.021) * sin(Time.get_ticks_msec() * 0.013)
		var col: Color = Color(k, k, k, 1.0) * float(m._sprite.modulate.a)
		modulate = col
		# (and in the dark round him: his fire is his lamp)
		if lk != null and lk.has_method("spot") and m.cine == null:
			var at: Vector2 = m.position / 2.0
			var way: Vector2 = m.h2.facing(m) if m.h2 != null and m.h2.has_method("facing") else m.face
			var f: Vector2 = Iso.to_screen(way.x, way.y).normalized()
			lk.spot(at + Vector2(0, -34), 66.0, clampf(0.8 + 0.2 * k, 0.0, 1.0))
			lk.spot(at + f * 26.0, 44.0, clampf(0.75 * k, 0.0, 0.9))
		queue_redraw()

	func _draw() -> void:
		var way: Vector2 = of.h2.facing(of) if of.h2 != null and of.h2.has_method("facing") and not of.dead else of.face
		StokerFx._pic(self, "gleam", of.art.side_of(way.x, way.y)[0], Vector2.ZERO)

	const StokerFx := preload("res://scripts/stoker_anew_fx.gd")
