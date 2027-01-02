## THE NECROMANCER'S LOOK (six_look.gd). Painted: her dead (necromancer_anew_dead; two thirds as big where she has more of them, _small; the giant,
## _giant) rise, run with her, strike as she strikes, leap and burst; the wheel of bone (_wheel); the ring is in her own pictures.
## Without them a stand-in: her dead, pale and clean with a cyan spark in the skull; the wheel of bone; the halo of five long bones
## behind her head, one lit for each of her dead.
extends "res://scripts/heroes/six_look.gd"


func _dead_set():
	if Sets.NECRO_NEW:
		return Sets.get_set("necromancer_anew_blade")
	return Sets.get_set("necromancer_anew_small" if kit.h.has("ncmore") else "necromancer_anew_dead")


## DESIGNED NEW (six_art.gd NECRO_NEW): how her dead are seen, a script of its own.
const NewDead := preload("res://scripts/heroes/necromancer_new_dead.gd")
const Shadows := preload("res://scripts/shadows.gd")
var _new_dead = null


## Those of hers whom the place's light falls on (solid_place.gd).
func in_light() -> Array:
	return _new_dead.in_light() if _new_dead != null else []


## Standing, their skulls are turned to her: the list `n` with his head to his left (`_l`) or his right (`_r`), where his pictures have them.
func _turned(S, n: String, way: Vector2, p: Vector2) -> String:
	if not S.lists.has(n + "_l"):
		return n
	var a := rad_to_deg(way.angle_to(kit.h.world - p))
	return n if absf(a) < 24.0 else n + ("_l" if a < 0.0 else "_r")


## DESIGNED NEW, WHAT IS HEARD WITH HER PICTURES: her backbone when it lashes (she is struck; her third blow), her fall; the whole wheel as it smacks into her hand; of her dead each kind with a blow of
## its own, at most three sounds of theirs in a second; several of a kind who strike at one moment make one sound. The numbers: how long into the sound its blow is, how loud. ("giant2": his mowing cut,
## which does not go into the ground. Claws, spear and guard rest: necromancer_new_dead.gd KINDS.)
const BLOWS := {"blade": ["nc_sword", 0.2, 0.0], "claws": ["nc_claw", 0.2, 0.0], "spear": ["nc_spear", 0.13, 0.0], "guard": ["atkShield", 0.0, -5.0], "giant": ["nc_giant_blade", 0.29, 0.0], "giant2": ["nc_giant_blow", 0.1, -3.0]}
var _on_was := ["", 0]
var _rang: Array = []
func _aloud() -> void:
	var on := str(kit._shown[0])
	var i := int(kit._shown[1])
	if on.begins_with("struck") and (_on_was[0] != on or i < int(_on_was[1])):
		kit.snd("nc_spine", "", 0.0)
	elif on == "tap3" and i >= 8 and (_on_was[0] != on or int(_on_was[1]) < 8):
		kit.snd("nc_spine", "", 0.0)
	elif on == "fall" and _on_was[0] != on:
		kit.snd("nc_falls", "", 0.0)
	_on_was = [on, i]
	for w in kit.wheels:
		if w["back"] and int(w["step"]) >= 3 and not w.has("rang") and Vector2(w["x"], w["y"]).distance_to(kit.h.world) < float(kit.N["speed"]) * 0.17 + 0.4:
			w["rang"] = true
			kit.snd("nc_wheel_back", "", 0.0)


## (at most three of theirs in a second)
func _may_ring() -> bool:
	_rang = _rang.filter(func(t): return kit._clock - float(t) < 1.0)
	if _rang.size() >= 3:
		return false
	_rang.append(kit._clock)
	return true


## One of them comes out of the ground; the giant's great hand comes down on the floor.
func rises(kind: String, _at: Vector2) -> void:
	if kind == "giant":
		kit.snd("nc_giant_up", "", 0.0)
	elif _may_ring():
		# (the ground breaks, and his bones find one another)
		kit.snd("nc_dead_rise", "", linear_to_db(0.4), "own")
		kit.snd("nc_dead_up", "", linear_to_db(0.8), "own")


func steps(s: Dictionary, half: int) -> void:
	if int(s.get("half", half)) != half and _may_ring():
		kit.snd("nc_giant_step", "", 0.0)
	s["half"] = half


## (his helmet drops on his neck; several of them at one moment make one sound)
var _helmed := -9.0
func helm_on(kind: String) -> void:
	if kit._clock - _helmed > 0.15:
		_helmed = kit._clock
		kit.snd("nc_helm", "", 3.0 if kind == "giant" else 0.0)


## (`who`: [how far from her, his kind, which blow] of each that strikes now; `lands`: in how many seconds the first of them does)
func _blows_aloud(who: Array, lands: float) -> void:
	var rung := {}
	for q in who:
		var kind: String = "giant2" if q[1] == "giant" and q[2] == "strike2" else q[1]
		if rung.has(kind):
			continue
		rung[kind] = true
		if not _may_ring():
			return
		var b: Array = BLOWS[kind]
		kit._after(maxf(0.0, lands - float(b[1])), func() -> void: kit.snd(b[0], "", b[2]))


## As her blow is wound up, so are theirs: each goes for whom it will strike.
var _wound := false
func _dead_go(dt: float) -> void:
	var D = _dead_set()
	var G = Sets.get_set("necromancer_anew_giant")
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
		if f.is_empty():
			f = S.pic(pre + ("run" if float(d["still"]) < 0.08 else "stand"), _t + float(d["id"]) * 0.21, side)
		stand("dead%d" % d["id"], f, p)


## Whether she is drawn new, the Raven Queen.
func _raven() -> bool:
	return kit.h.first != null and kit.h.first.has_method("flies") and kit.h.First.on(kit.h.cls)


func stands_now(dt: float) -> void:
	if Sets.NECRO_NEW:
		_aloud()
		if _new_dead == null:
			_new_dead = NewDead.new(self)
		_new_dead.go(dt)
	else:
		_dead_go(dt)
	# (drawn new: her scythe itself flies, and her ravens with it: first/necromancer.gd)
	if _raven():
		for q in kit.h.first.flies():
			stand(q["key"], q["f"], q["at"], q["up"], Color.WHITE, q["big"])
		return
	var W = Sets.get_set("necromancer_anew_wheel" + ("" if _found() == "" else "-" + _found()))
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
	_swath_drawn()


func told(e: Dictionary, fx) -> void:
	if kit.own() and _dead_set() != null:
		var p := Vector2(e.get("x", 0.0), e.get("y", 0.0))
		if Sets.NECRO_NEW and str(e["t"]) in ["ncGone", "ncClimb", "ncBurst"]:
			var whole: bool = e["t"] != "ncClimb" or not kit.dead.any(func(d): return Vector2(d["x"], d["y"]).distance_to(p) < 0.01)
			if whole and _new_dead != null:
				_new_dead.comes_apart(p, {"ncBurst": "burst", "ncClimb": "climb"}.get(str(e["t"]), "crumble"))
			if e["t"] == "ncClimb":
				play(Sets.get_set("necromancer_anew_wheel"), ["bone_long", "bone_rib", "bone_splinter"].pick_random(), kit.h.world, 0, {"up": 60.0})
			return
		match str(e["t"]):
			"ncGone", "ncClimb":
				play(_dead_set(), "dead_crumble", p, 0, {"stands": true})
				if e["t"] == "ncClimb":
					play(Sets.get_set("necromancer_anew_wheel"), ["bone_long", "bone_rib", "bone_splinter"].pick_random(), kit.h.world, 0, {"up": 60.0})
			"ncBurst" when _raven():
				# (drawn new: his bones, and raw light where he goes off: first/necromancer.gd)
				play(_dead_set(), "dead_crumble", p, 0, {"stands": true})
				kit.h.first.goes_off(p, float(e.get("r", 1.6)))
				fx.spray(p.x, p.y, 10, PackedColorArray([BONE[0], BONE[1], BONE[2]]), 3.0, 80.0, 8.0)
			"ncBurst":
				play(_dead_set(), "dead_burst", p, side_of(kit.h.face), {"stands": true})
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


## Which of the scythes she finds is in her hands ("" her own), designed new.
func _found() -> String:
	var o = kit.h.art.over if Sets.NECRO_NEW and kit.own() else null
	return o.what if o != null else ""


func _sweep_goes(on: bool) -> void:
	for q in _swept:
		q["t"] = float(q["t"]) + _dt
	_swept = _swept.filter(func(q): return float(q["t"]) < SWEEP_T)
	if not on or not kit.own():
		_sweep_of = ["", 0.0]
		return
	var n: String = str(kit._shown[0])
	var path = kit.h.art.lists.get(n, {}).get("sweep")
	# (the edge of the scythe she carries)
	if _found() != "":
		path = kit.h.art.over.lists.get(n, {}).get("sweep", path)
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
		if Sets.NECRO_NEW:
			# (each stands on the floor: the same soft dark under his feet as under everybody's, shadows.gd; the long shade is the place's, by its own light)
			for d in kit.dead if not Shadows.own_shades else []:
				var up: float = _new_dead.out_of(d) if _new_dead != null else 1.0
				var r: float = (0.6 if kit.h.has("ncgiant") and int(d["n"]) >= 2 else 0.33) * 67.8
				var on: Vector2 = _new_dead.seen_at(d) if _new_dead != null else Vector2(d["x"], d["y"])
				var p: Vector2 = at(on, _new_dead.raised(on) if _new_dead != null else 0.0)
				draw_texture_rect_region(Shadows.sheet(), Rect2(p.x - r, p.y - r * 0.5, r * 2.0, r), Shadows.BLOT, Color(1, 1, 1, Shadows.SHADOW * up))
		_sweep_laid(self, true)


## A place along the edge (0 its root, 1 its point).
static func _on_edge(p: Array, f: float) -> Vector2:
	var u := clampf(f * 3.0, 0.0, 2.999)
	return (p[int(u)] as Vector2).lerp(p[int(u) + 1], u - int(u))


## IT IS DRAWN IN HER OWN DOTS, however near the camera is, so that its edge is stepped as everything painted is (one little surface of two halves, what lies beyond her and what is before her:
## 608 by 260 dots, 0.6 MB, there from her first blow on, drawn only while a trail is in the air). As far as the longest of her scythes sweeps.
const SWATH := Rect2(-152.0, -180.0, 304.0, 260.0)
var _swath: SubViewport = null
var _swath_from := Vector2.ZERO


class _Strokes extends Node2D:
	var look

	func _draw() -> void:
		look._strokes(self)


func _swath_drawn() -> void:
	if _swept.is_empty():
		return
	if _swath == null:
		_swath = SubViewport.new()
		_swath.size = Vector2i(int(SWATH.size.x) * 2, int(SWATH.size.y))
		_swath.transparent_bg = true
		_swath.disable_3d = true
		var s := _Strokes.new()
		s.look = self
		_swath.add_child(s)
		add_child(_swath)
	_swath_from = at(kit.h.world, kit.h._lift)
	_swath.render_target_update_mode = SubViewport.UPDATE_ONCE
	_swath.get_child(0).queue_redraw()


func _sweep_laid(c: CanvasItem, far: bool) -> void:
	if _swath != null and not _swept.is_empty():
		c.draw_texture_rect_region(_swath.get_texture(), Rect2(_swath_from + SWATH.position, SWATH.size), Rect2(0.0 if far else SWATH.size.x, 0.0, SWATH.size.x, SWATH.size.y))


func _strokes(c: CanvasItem) -> void:
	for i in range(1, _swept.size()):
		var p: Dictionary = _swept[i - 1]
		var q: Dictionary = _swept[i]
		if q["n"] != p["n"] or int(q["k"]) != int(p["k"]) + 1:
			continue
		var a: Array = []
		var out := false
		for w in [p["p"], q["p"]]:
			var o: Array = []
			for x in w:
				var v: Vector2 = (x as Vector2) - _swath_from - SWATH.position
				out = out or v.x < 0.0 or v.y < 0.0 or v.x > SWATH.size.x or v.y > SWATH.size.y
				o.append(v if q["far"] else v + Vector2(SWATH.size.x, 0.0))
			a.append(o)
		# (she is far from where she struck: nothing of it falls into the other half)
		if out:
			continue
		var age: float = float(q["t"]) / SWEEP_T
		var col: Color = SWEEP[0 if age < 0.16 else 1 if age < 0.5 else 2 if age < 0.78 else 3]
		for b in BANDS:
			# (each band lets go in its own time, those at its two ends first)
			var torn: float = float((b * 11 + 5) % 16) / 16.0 * 0.4 + 0.45 * absf((b + 0.5) / BANDS - 0.55)
			if age > 1.0 - torn:
				continue
			var x0 := _on_edge(a[0], float(b) / BANDS)
			var x1 := _on_edge(a[0], float(b + 1) / BANDS)
			var y0 := _on_edge(a[1], float(b) / BANDS)
			var y1 := _on_edge(a[1], float(b + 1) / BANDS)
			for tri in [[x0, x1, y1], [x0, y1, y0]]:
				if absf((tri[1] - tri[0]).cross(tri[2] - tri[0])) > 0.05:
					c.draw_primitive(PackedVector2Array(tri), PackedColorArray([col, col, col]), PackedVector2Array())
