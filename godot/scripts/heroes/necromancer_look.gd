## THE NECROMANCER'S LOOK (six_look.gd). Painted: her dead (necromancer_anew_dead; two thirds as big where she has more of them, _small; the giant,
## _giant) rise, run with her, strike as she strikes, leap and burst; the wheel of bone (_wheel); the ring is in her own pictures.
## Without them a stand-in: her dead, pale and clean with a cyan spark in the skull; the wheel of bone; the halo of five long bones
## behind her head, one lit for each of her dead.
extends "res://scripts/heroes/six_look.gd"


func _dead_set(d := {}):
	if _raven():
		var who: String = COURT[posmod(int(d.get("slot", 1)), COURT.size())]
		var S = Sets.get_set("necromancer_raven_%s%s" % [who, "_small" if kit.h.has("ncmore") else ""])
		return S if S != null else Sets.get_set("necromancer_raven_" + who)
	return Sets.get_set("necromancer_anew_small" if kit.h.has("ncmore") else "necromancer_anew_dead")


# --- (PAINTED LIKE THE REST, six_art.gd RAVEN, off) HER COURT: five who were somebody. Who stands where is told by his place round her (necromancer.gd by_her: 0 at her left side,
# 1 to 3 behind her, 4 at her right), so that two alike never stand beside each other. ---
const COURT := ["digger", "guard", "lady", "cook", "jester"]


func _raven() -> bool:
	return Sets.RAVEN and Sets.drawn("necromancer") != "necromancer"


func _giant_set():
	return Sets.get_set("necromancer_raven_champion" if _raven() else "necromancer_anew_giant")


func _wheel_set():
	return Sets.get_set("necromancer_raven_wheel" if _raven() else "necromancer_anew_wheel")


## (who stood where a moment ago: what is told of one who is gone says only where he was)
var _stood := {}
func _who_was(p: Vector2) -> Dictionary:
	var best := {}
	for k in _stood:
		if best.is_empty() or (_stood[k]["p"] as Vector2).distance_to(p) < (best["p"] as Vector2).distance_to(p):
			best = _stood[k]
	return best


## Who of hers is on his way up out of the ground, nearest to `p` and not too far to be dug out, if `d` is the gravedigger; else nobody.
func _rising(d: Dictionary, p: Vector2, secs: float):
	if COURT[posmod(int(d["slot"]), COURT.size())] != "digger":
		return null
	var best = null
	var far := 3.2
	for e in kit.dead:
		var off := Vector2(e["x"], e["y"]).distance_to(p)
		if int(e["id"]) != int(d["id"]) and float(e["age"]) < secs and e["st"] == "follow" and off < far:
			best = e
			far = off
	return best


## As her blow is wound up, so are theirs: each goes for whom it will strike.
var _wound := false
func stands_now(dt: float) -> void:
	var D = _dead_set()
	var G = _giant_set()
	var court := _raven()
	var wind: bool = not kit.windup.is_empty() and int(kit.windup["skill"]) == 0
	if wind and not _wound:
		for d in kit.dead:
			if d["st"] != "follow":
				continue
			var p := Vector2(d["x"], d["y"])
			var m = kit.near_to(p, float(kit.N["reach"]))
			if m != null:
				d["hit"] = 0.0
				d["way"] = m.world - p
				d["from"] = p
				d["to"] = m.world - (m.world - p).normalized() * (float(m.r) + 0.4)
	_wound = wind
	for d in kit.dead:
		var p := Vector2(d["x"], d["y"])
		var was: Vector2 = d.get("was", p)
		var went := p - was
		d["was"] = p
		d["still"] = 0.0 if went.length() > 0.012 else float(d.get("still", 0.0)) + dt
		if went.length() > 0.012 and went.length() < 1.0 and not d.has("hit"):
			d["way"] = went
		var side := side_of(d.get("way", kit.h.face))
		var giant: bool = kit.h.has("ncgiant") and int(d["n"]) >= 2 and G != null
		if court:
			D = _dead_set(d)
			_stood[int(d["id"])] = {"p": p, "slot": d["slot"], "id": int(d["id"]), "on": true}
		var S = G if giant else D
		if S == null:
			continue
		var pre := "giant_" if giant else "dead_"
		var age: float = d["age"]
		var f := {}
		if d.has("hit"):
			d["hit"] = float(d["hit"]) + dt
			if float(d["hit"]) < 0.267:
				p = (d["from"] as Vector2).lerp(d["to"], clampf(float(d["hit"]) / 0.22, 0.0, 1.0))
			f = S.pic(pre + "strike", d["hit"], side)
			if f.is_empty():
				d.erase("hit")
		if f.is_empty() and d["st"] == "run" and not giant:
			var left: float = p.distance_to(Vector2(d["tx"], d["ty"])) / float(kit.N["run"])
			f = S.pic("dead_leap", 0.367 - left, side) if left < 0.367 else S.pic("dead_run", _t, side)
		if f.is_empty() and age < S.secs(pre + "rise"):
			f = S.pic(pre + "rise", age, side)
		# (painted like the rest: her gravedigger digs the others out as they rise)
		if f.is_empty() and court and not giant and d["st"] == "follow" and float(d["still"]) >= 0.08:
			var up = _rising(d, p, S.secs("dead_rise"))
			if up != null:
				f = S.pic("dead_dig", up["age"], side_of(Vector2(up["x"], up["y"]) - p))
		if f.is_empty():
			f = S.pic(pre + ("run" if float(d["still"]) < 0.08 else "stand"), _t + float(d["id"]) * 0.21, side)
		stand("dead%d" % d["id"], f, p)
	# (one who had to go because another got up, and nothing told of it: he falls to pieces where he stood)
	if court and not kit.dead.is_empty():
		for k in _stood:
			var q: Dictionary = _stood[k]
			if q["on"] and not kit.dead.any(func(d): return int(d["id"]) == k):
				q["on"] = false
				play(_dead_set(q), "dead_crumble", q["p"], 0, {"stands": true})
	if _stood.size() > 24:
		_stood.erase(_stood.keys()[0])
	var W = _wheel_set()
	for i in kit.wheels.size():
		var w: Dictionary = kit.wheels[i]
		if W == null:
			break
		var s := clampi(int(w["step"]), 1, 3)
		var u: Vector2 = w["dir"] if not w["back"] else kit.h.world - Vector2(w["x"], w["y"])
		var n2 := "wheel_from_%d" % s if float(w["t"]) < 0.1 else "wheel_%d" % s
		stand("wheel%d" % i, W.pic(n2, w["t"], side_of(u)), Vector2(w["x"], w["y"]))
	# (the scythe has left her hand and its wheel is not on its way yet, a picture or two: it is seen there all the same; what is shown is told here one picture late, so from the 7th)
	var on := str(kit._shown[0])
	if W != null and kit.wheels.is_empty() and on.begins_with("big_go") and int(kit._shown[1]) in [7, 8, 9, 10]:
		stand("wheel0", W.pic("wheel_from_%d" % clampi(int(kit.last_big["step"]), 1, 3), 0.0, side_of(kit.h.face)), kit.h.world)
	_sweep_goes(not kit.attack.is_empty() and int(kit.attack["skill"]) == 0 and float(kit.attack["age"]) > float(kit.attack["wind"]) - 0.075 and float(kit.attack["age"]) < float(kit.attack["wind"]) + 0.1)


func told(e: Dictionary, fx) -> void:
	if kit.own() and _dead_set() != null:
		var p := Vector2(e.get("x", 0.0), e.get("y", 0.0))
		var was := _who_was(p) if _raven() else {}
		var whose = _dead_set(was)
		if e["t"] in ["ncGone", "ncClimb", "ncBurst"] and not was.is_empty():
			was["on"] = false
		match str(e["t"]):
			"ncGone", "ncClimb":
				play(whose, "dead_crumble", p, 0, {"stands": true})
				if e["t"] == "ncClimb":
					play(_wheel_set(), ["bone_long", "bone_rib", "bone_splinter"].pick_random(), kit.h.world, 0, {"up": 60.0})
			"ncBurst":
				play(whose, "dead_burst", p, side_of(kit.h.face), {"stands": true})
				fx.spray(p.x, p.y, 10, PackedColorArray([BONE[0], BONE[1], BONE[2]]), 3.0, 80.0, 8.0)
			"ncSwap":
				fx.spray(e["x"], e["y"], 8, cols(), 1.4, 50.0, 4.0)
		return
	match str(e["t"]):
		"ncRise", "ncSwap":
			fx.spray(e["x"], e["y"], 8, cols(), 1.4, 50.0, 4.0)
		"ncGone", "ncClimb":
			fx.spray(e["x"], e["y"], 7, PackedColorArray([BONE[0], BONE[1], BONE[2]]), 1.2, 50.0, 6.0)
		"ncStrike":
			flick(Vector2(e["x0"], e["y0"]), Vector2(e["x1"], e["y1"]))
		"ncBurst":
			burst(fx, e, 4)
			fx.spray(e["x"], e["y"], 12, PackedColorArray([BONE[0], BONE[1], BONE[2]]), 3.0, 80.0, 8.0)


func air_things(c: CanvasItem) -> void:
	if kit.own() and _dead_set() != null:
		_sweep_laid(c, false)
		return
	for d in kit.dead:
		var al: float = clampf(float(d["t"]), 0.3, 1.0)
		var up: float = clampf(float(d["age"]) / 0.35, 0.05, 1.0)
		var big: float = 1.0 + 0.22 * (int(d["n"]) - 1)
		c.draw_set_transform(at(Vector2(d["x"], d["y"])), 0.0, Vector2.ONE * big)
		_bones(c, Vector2.ZERO, up, al, 4.0 if d["st"] == "run" else 0.0, sin(_t * 4.0 + float(d["id"])))
		c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	for w in kit.wheels:
		var o := at(Vector2(w["x"], w["y"]), 30.0)
		var r: float = float(w["wide"]) * 44.0
		for i in 6:
			piece(c, o, [[r * 0.15, -3], [r, -r * 0.16], [r * 0.86, r * 0.1], [r * 0.2, 5]], BONE[i % 2] if i % 3 else CYAN[1], _t * 22.0 + i * TAU / 6.0, Vector2(1.0, 0.8))
		c.draw_circle(o, r * 0.2, BONE[2])


func _bones(c: CanvasItem, o: Vector2, up: float, al: float, lean: float, sway: float) -> void:
	var z := Vector2(1.0, up)
	var A := Color(BONE[0], al)
	var B := Color(BONE[1], al)
	var S := Color(BONE[2], al)
	piece(c, o, [[-7, 0], [-4, 0], [-2, -22], [-6, -22]], S, 0.0, z)
	piece(c, o, [[4, 0], [7, 0], [6, -22], [2, -22]], B, 0.0, z)
	piece(c, o, [[-7, -20], [7, -20], [5, -26], [-5, -26]], B, 0.0, z)
	for i in 3:
		piece(c, o + Vector2(lean * 0.5, 0), [[-9 + i, -30 - i * 6], [9 - i, -31 - i * 6], [8 - i, -34 - i * 6], [-8 + i, -33 - i * 6]], A if i != 1 else S, 0.0, z)
	piece(c, o + Vector2(lean + sway, 0), [[-8, -48], [-5, -58], [4, -60], [9, -54], [7, -46], [2, -42], [-4, -43]], A, 0.0, z)
	c.draw_rect(Rect2(o + Vector2(lean + sway - 4, -54 * up), Vector2(4, 4)), Color(CYAN[1], al))
	c.draw_rect(Rect2(o + Vector2(lean + sway + 3, -54 * up), Vector2(4, 4)), Color(CYAN[1], al))
	for i in 3:
		piece(c, o + Vector2(lean + sway - 5 + i * 6, -59 * up), [[-2, 0], [0, -7], [2, 0]], Color(CYAN[2], al))


func worn_on(c: CanvasItem, f: Vector2) -> void:
	for i in of:
		var lit := i < n
		piece(c, f + Vector2(0, -66), [[-2, -16], [2, -16], [3, -44], [0, -50], [-3, -44]], CYAN[1] if lit else Color(BONE[2], 0.8), (i - (of - 1) / 2.0) * 0.42)


# --- WHAT HER BLADE LEAVES IN THE AIR: the sheet its own edge sweeps, from the numbers baked with her pictures (the lists' `sweep`: every quarter of a picture, four places of the edge from
# its root to its point), torn into bands like a feather's vane, white where the blade is, then cyan, then dark, gone in a sixth of a second. What lies beyond her is laid under her. ---
const SWEEP_T := 0.17
const SWEEP := [Color("e8ffff"), Color("8af4f4"), Color("2cb4cc"), Color("14627e")]
const BANDS := 9
var _swept: Array = []
## (which reap, and how far of its path is laid)
var _sweep_of := ["", 0.0]


func _sweep_goes(on: bool) -> void:
	for q in _swept:
		q["t"] = float(q["t"]) + _dt
	_swept = _swept.filter(func(q): return float(q["t"]) < SWEEP_T)
	if not on or not kit.own():
		_sweep_of = ["", 0.0]
		return
	var n: String = str(kit._shown[0])
	var path = kit.h.art.lists.get(n, {}).get("sweep")
	if not path is Dictionary:
		return
	var from: float = path["from"]
	var step: float = path["step"]
	if _sweep_of[0] != n:
		_sweep_of = [n, from]
	var rows: Array = path["at"][kit.h._side]
	var now: float = minf(float(kit._shown[1]), from + step * (rows.size() - 1))
	var was: float = _sweep_of[1]
	var foot := at(kit.h.world, kit.h._lift)
	while float(_sweep_of[1]) <= now + 0.001:
		var k: int = roundi((float(_sweep_of[1]) - from) / step)
		if k >= rows.size():
			break
		var r: Array = rows[k]
		var pts: Array = []
		for i in 4:
			pts.append(foot + Vector2(r[i * 2], r[i * 2 + 1]) * 2.0)
		# (what was swept since the last picture was swept a moment ago)
		var ago: float = _dt * (now - float(_sweep_of[1])) / maxf(0.01, now - was + step)
		_swept.append({"p": pts, "t": ago, "k": k, "n": n, "far": (float(r[3]) + float(r[5])) + 38.0 < 0.0})
		_sweep_of[1] = float(_sweep_of[1]) + step


func floor_things() -> void:
	if kit.own():
		_sweep_laid(self, true)


## A place along the edge (0 its root, 1 its point).
static func _on_edge(p: Array, f: float) -> Vector2:
	var u := clampf(f * 3.0, 0.0, 2.999)
	return (p[int(u)] as Vector2).lerp(p[int(u) + 1], u - int(u))


func _sweep_laid(c: CanvasItem, far: bool) -> void:
	for i in range(1, _swept.size()):
		var p: Dictionary = _swept[i - 1]
		var q: Dictionary = _swept[i]
		if bool(q["far"]) != far or q["n"] != p["n"] or int(q["k"]) != int(p["k"]) + 1:
			continue
		var age: float = float(q["t"]) / SWEEP_T
		for b in BANDS:
			# (each band lets go in its own time, those at its two ends first)
			var torn: float = float((b * 11 + 5) % 16) / 16.0 * 0.4 + 0.45 * absf((b + 0.5) / BANDS - 0.55)
			if age > 1.0 - torn:
				continue
			var col: Color = SWEEP[0 if age < 0.16 else 1 if age < 0.5 else 2 if age < 0.78 else 3]
			var x0 := _on_edge(p["p"], float(b) / BANDS)
			var x1 := _on_edge(p["p"], float(b + 1) / BANDS)
			var y0 := _on_edge(q["p"], float(b) / BANDS)
			var y1 := _on_edge(q["p"], float(b + 1) / BANDS)
			for tri in [[x0, x1, y1], [x0, y1, y0]]:
				if absf((tri[1] - tri[0]).cross(tri[2] - tri[0])) > 0.2:
					c.draw_primitive(PackedVector2Array(tri), PackedColorArray([col, col, col]), PackedVector2Array())
