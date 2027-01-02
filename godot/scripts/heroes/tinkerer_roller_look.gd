## THE ROLLER AND HER THREE NEW TURRETS, HOW THEY LOOK (the rules: tinkerer_roller.gd). Their pictures are painted ahead from eight true sides, none turned
## over: tools/tinkerer_roller_bake.ts; assets/heroes_anew/tinkerer_roller*.png and .json. tinkerer_look.gd keeps one of these while they are on, and asks it first.
##   The wheel goes round as far as the floor goes by under it, and leans into a bend. A turret turns to whom it shoots, its feet staying where they were put.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")
const TK := preload("res://scripts/heroes/tinkerer_turrets.gd")
const Rigs := preload("res://scripts/heroes/tinkerer_rigs.gd")
const Roller := preload("res://scripts/heroes/tinkerer_roller.gd")
const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/heroes_anew/"
## Leaning: from so many degrees still to turn; how a wheel is seen to turn (degrees a second).
const LEAN := 14.0
## A storey of a totem; where a turret sits on him, open and as a wheel (dots over his foot; by the picture, whichever way he faces).
const STOREY := 25.0
const SEATS := {"open": [Vector2(-13, -50), Vector2(13, -50)], "wheel": [Vector2(-9, -58), Vector2(9, -58)]}
## Fire as the attacks have it, the hottest first, and its smoke (swipe_true.gd TONES blaze); her cyan.
const FIRE := [Color("#fffbe6"), Color("#ffe98a"), Color("#ffc23a"), Color("#ff8a1e"), Color("#e84a14"), Color("#96221a"), Color("#2c1a26")]
const CY := [Color("#ffffff"), Color("#d8fffc"), Color("#7af4ff"), Color("#22d0e0"), Color("#0c6a80")]

var look
var kit:
	get:
		return look.kit
var his := {}
var cons := {}
var _sheet := {}
## Marks that go again: {what, x, y, t, life, ...}
var _marks: Array = []
var _t := 0.0


func _init(l) -> void:
	look = l
	his = JSON.parse_string(Ink.words(DIR + "tinkerer_roller.json"))
	cons = JSON.parse_string(Ink.words(DIR + "tinkerer_roller_turrets.json"))


static func pics_of(json: String) -> Dictionary:
	return JSON.parse_string(Ink.words(DIR + json + ".json"))


func _tex(of: String, n: int) -> Texture2D:
	var k := "%s-%d" % [of, n]
	if not _sheet.has(k):
		_sheet[k] = load(Ink.path(DIR + k + ".png"))
	return _sheet[k]


func _pic(c: CanvasItem, turret: bool, key: String, at: Vector2, a := 1.0) -> void:
	var p = (cons if turret else his)["pics"].get(key)
	if p == null:
		return
	var tex := _tex("tinkerer_roller_turrets" if turret else "tinkerer_roller", int(p[6]))
	Ink.among(c, tex, &"golem")
	c.draw_texture_rect_region(tex, Rect2(at.round() - Vector2(p[4], p[5]), Vector2(p[2], p[3])), Rect2(p[0], p[1], p[2], p[3]), Color(1, 1, 1, a))


static func side_of(fx: float, fy: float) -> String:
	return ["front", "toward", "frontL", "sideL", "backL", "away", "back", "side"][posmod(roundi(rad_to_deg(atan2(fy, fx)) / 45.0), 8)]


# -------------------------------------------------------------------------------------------------------------------------- him

func _wheel(g: Dictionary) -> bool:
	return g["act"] in ["roll", "home", "arrive", "jump"]


func drop(g: Dictionary) -> float:
	if g["act"] != "arrive":
		return 0.0
	var k := minf(1.0, float(g["act_t"]) / float(Roller.N["fall"]))
	return (1.0 - k * k) * float(Roller.N["high"])


func _frame(list: String, t: float, loops := false) -> int:
	var n: int = his["lists"][list]
	var f := floori(t * float(his["fps"][list]) + 1e-6)
	return f % n if loops else clampi(f, 0, n - 1)


func key_of(g: Dictionary) -> String:
	var side: String = look._side8(g)
	var t: float = g["act_t"]
	match str(g["act"]):
		"punch":
			return "%s:punch:%d" % [side, _frame("punch", t)]
		"open":
			return "%s:%s:%d" % [side, "openr" if g.get("turned", false) else "open", _frame("open", t)]
		"fold":
			return "%s:fold:%d" % [side, _frame("fold", t)]
		"down":
			return "%s:down:%d" % [side, _frame("down", t)]
		"stand":
			return "%s:stand:%d" % [side, _frame("stand", t, true)]
	# (a wheel: round by the floor it has covered; leaning the way it still has to turn)
	var want := rad_to_deg(atan2(float(g["fy"]), float(g["fx"])))
	var off := wrapf(want - float(g.get("show_a", want)), -180.0, 180.0)
	var lean := 0 if absf(off) < LEAN else (2 if off > 0.0 else 1)
	var n: int = his["lists"]["roll"]
	var gone: float = float(g["walked"]) + (float(g["act_t"]) * 6.0 if g["act"] == "jump" else 0.0)
	return "%s:roll%d:%d" % [side, lean, posmod(floori(gone / Roller.ROUND * n), n)]


func draw_golem(c: CanvasItem, g: Dictionary) -> void:
	var y: float = -look._drop(g) * 2.0 - look._lift(float(g["x"]), float(g["y"])) - 0.32
	var a := 1.0
	if g["act"] == "down":
		a = clampf((float(look.GT_DOWN) - float(g["act_t"])) / 0.35, 0.0, 1.0)
	_pic(c, false, key_of(g), Vector2(0, y), a)


# ------------------------------------------------------------------------------------------------------------------ the turrets

## Where turret `c`'s foot is drawn over its place on the floor, in dots.
func off(c: Dictionary) -> Vector2:
	if kit == null or kit.rigs == null:
		return Vector2.ZERO
	var come := clampf(float(c["t"]) / 0.4, 0.0, 1.0)
	var out := Vector2.ZERO
	if c.has("ride"):
		var g: Dictionary = c["ride"]
		out = (SEATS["wheel" if _wheel(g) or g["act"] == "fold" else "open"][int(c["seat"])] as Vector2) * kit.golem_grow(g)
		out.y -= look._drop(g) * 2.0 + (absf(sin(float(g["walked"]) * 5.0)) * 2.0 if _wheel(g) else 0.0)
		if g["act"] == "punch":
			out += Vector2(float(g["fx"]) - float(g["fy"]), (float(g["fx"]) + float(g["fy"])) * 0.5) * 3.0 * sin(float(g["act_t"]) * 30.0 / 4.0 * PI)
		return (out + look.rl.shake(g)) * come
	var lvl := int(c.get("lvl", 0))
	if lvl > 0:
		out = Vector2(look.rl.sway(c) * lvl, -STOREY * lvl)
	if c.has("fell") and float(c["fell"]) < 0.34:
		var f: float = c["fell"]
		out.y += -float(c["fell_by"]) * STOREY * (1.0 - pow(f / 0.2, 2.0)) if f < 0.2 else 4.0 * sin((f - 0.2) / 0.14 * PI)
	if c.get("march", false) or float(c.get("aside", 0.0)) > 0.0:
		# (it goes in hops, off all its springs at once)
		out.y -= absf(sin(float(c.get("walked", 0.0)) * 3.4)) * 11.0
	return out * come


func _kind() -> String:
	return {"energy": "bolts", "flames": "flames"}.get(kit.ammo(), "bombs")


## Its picture for what it is doing, and how far over the floor it is (thrown).
func con_key(c: Dictionary) -> Array:
	var kind := _kind()
	var side := side_of(float(c["fx"]), float(c["fy"]))
	var t: float = c["t"]
	const LAND := 0.4
	const UNFOLD := 0.3
	if float(c["broke"]) >= 0.0:
		return ["%s:%s:broke:%d" % [kind, side, clampi(floori(float(c["broke"]) * 24.0), 0, 9)], 0.0]
	if t < LAND:
		var u := t / LAND
		return ["%s:side:tumble:%d" % [kind, floori(t * 24.0) % 8], float(c.get("h0", 40.0)) * (1.0 - u) + 66.0 * 4.0 * u * (1.0 - u) * 0.6 * float(c.get("arc", 1.0))]
	# (unfolding: 0.3 s, whatever the rules' own waiting is)
	if t < LAND + UNFOLD:
		return ["%s:%s:open:%d" % [kind, side, clampi(floori((t - LAND) / UNFOLD * 8.0), 0, 7)], 0.0]
	if c.has("flame") and float(c["flame"]) < 0.34:
		# (breathing: dug in for as long as it breathes)
		return ["%s:%s:shot:%d" % [kind, side, 1 + floori(_t * 15.0) % 5], 0.0]
	if c.has("flame") and float(c["flame"]) < 0.5:
		return ["%s:%s:shot:%d" % [kind, side, 7 + clampi(floori((float(c["flame"]) - 0.34) * 30.0), 0, 4)], 0.0]
	if float(c["shot_age"]) < 0.4 and kind != "flames":
		return ["%s:%s:shot:%d" % [kind, side, clampi(floori(float(c["shot_age"]) * 30.0), 0, 11)], 0.0]
	return ["%s:%s:stand:0" % [kind, side], 0.0]


func draw_con(node: CanvasItem, c: Dictionary) -> void:
	var at: Vector2 = look._con_at(c)
	var k := con_key(c)
	var o := off(c) + Vector2(0, -float(k[1]) - look._lift(at.x, at.y) - 0.16)
	var a := 1.0
	if float(c["broke"]) >= 0.0:
		a = clampf((0.75 - float(c["broke"])) / 0.25, 0.0, 1.0)
	_pic(node, true, k[0], o, a)
	c["top"] = [k[0], o]
	# (a spark jumps between the bolts' two horns)
	if a >= 1.0 and str(k[0]).begins_with("bolts") and not str(k[0]).contains("tumble") and not str(k[0]).contains("open"):
		var m = cons["marks"].get("bolts:%s:stand:0" % side_of(float(c["fx"]), float(c["fy"])))
		var f := floori(_t * 16.0) + int(c["id"]) * 5
		if m != null and m.get("horns") != null and f % 5 < 3 and str(k[0]).contains("stand"):
			var p := o + Vector2(m["horns"][0][0], m["horns"][0][1])
			var q := o + Vector2(m["horns"][1][0], m["horns"][1][1])
			var mid := (p + q) * 0.5 + Vector2((f * 7) % 5 - 2, (f * 11) % 7 - 3)
			for w in [[3.0, Color("#8a78f0")], [1.0, Color("#fffcd0")]]:
				node.draw_line(p, mid, w[1], w[0])
				node.draw_line(mid, q, w[1], w[0])


## Its mouth over its place on the floor, in dots.
func mouth(c: Dictionary) -> Vector2:
	var side := side_of(float(c["fx"]), float(c["fy"]))
	var m = cons["marks"].get("%s:%s:shot:1" % [_kind(), side])
	return off(c) + (Vector2(m["mouth"][0], m["mouth"][1]) if m != null else Vector2(0, -24))


func lamp_high(c: Dictionary) -> float:
	return 52.0 - off(c).y


# ----------------------------------------------------------------------------------------------------------------- what happens

## True: it was about these, and nothing more is to be made of it.
func on_event(e: Dictionary) -> bool:
	match str(e.get("t", "")):
		"rollerBlow":
			_marks.append({"what": "blow", "x": e["x"], "y": e["y"], "t": 0.0, "life": 0.2 if e["big"] else 0.13, "way": Vector2(e["fx"], e["fy"]), "k": (1.7 if e["sixth"] else 1.35) if e["big"] else 0.8})
			if e["big"]:
				_dust(e["x"], e["y"], 5 if e["sixth"] else 3, 1.0)
				_stone(e["x"], e["y"], 5 if e["sixth"] else 2)
			# (THE SIXTH, as on her machines' page: a burst of her cyan as high as they are, the floor lit by it; with coils for fists it is a beam)
			if e["sixth"] and kit.arm_of() != "tesla" and kit.h.fx != null and is_instance_valid(kit.h.fx) and kit.h.fx.Kit.ON:
				kit.h.fx.kit.pile("hell").blast(float(e["x"]), float(e["y"]), 2.3, true)
			return true
		"rollerOver":
			_marks.append({"what": "blow", "x": e["x"], "y": e["y"], "t": 0.0, "life": 0.13, "way": Vector2(e["fx"], e["fy"]), "k": 0.7})
			_dust(e["x"], e["y"], 2, 0.8)
			return true
		"rollerDrop":
			_dust(e["x"], e["y"], 6, 1.1)
			_stone(e["x"], e["y"], 4)
			return true
		"rollerOpen":
			_dust(e["x"], e["y"], 4, 0.8)
			return true
		"golemArrive", "golemGrow":
			_dust(e["x"], e["y"], 7, 1.3)
			return true
		"golemDown":
			return true
		"bombsAway":
			return e.get("rocket") != null
		"contraption":
			var x: float = e["x"]
			var y: float = e["y"]
			look._later.append([look._t + 0.4, func() -> void: _dust(x, y, 4, 0.8)])
			return true
		"contraptionEnd":
			_dust(e["x"], e["y"], 2, 0.6)
			return true
		"turretBlow", "vialBurst":
			# (fire is the kit's fire; with a brew in it, the brew's colours over it as ever)
			var fx = kit.h.fx
			if (str(e["t"]) == "turretBlow" or e.get("bomb", false)) and fx != null and is_instance_valid(fx) and fx.Kit.ON:
				var big: bool = str(e["t"]) == "turretBlow"
				fx.kit.pile("fire").blast(float(e["x"]), float(e["y"]), (1.5 if big else 0.95) * float(e.get("k", 1.0)), big)
				if big:
					look._ring_at(e)
				return str(e.get("brew", "")) == ""
	return false


func _dust(x: float, y: float, n: int, k: float) -> void:
	for i in n:
		var a := (i + randf() * 0.7) / n * TAU
		_marks.append({"what": "dust", "x": x, "y": y, "t": -randf() * 0.03, "life": 0.3 + randf() * 0.14, "way": Vector2.from_angle(a), "k": k * (0.7 + randf() * 0.5), "n": randi() % 7})


func _stone(x: float, y: float, n: int) -> void:
	var fx = kit.h.fx
	if fx != null and is_instance_valid(fx) and fx.Kit.ON:
		fx.kit.pile("stone").slabs(Vector2(x, y), n, Vector2.ZERO, 150.0, 5.0)


func step(dt: float) -> void:
	_t += dt
	for q in _marks:
		q["t"] = float(q["t"]) + dt
	_marks = _marks.filter(func(q): return float(q["t"]) < float(q["life"]))
	if kit == null:
		return
	for g in kit.golems:
		if g["act"] != "roll":
			continue
		g["dust_t"] = float(g.get("dust_t", 0.0)) - dt
		if float(g["dust_t"]) <= 0.0:
			g["dust_t"] = 0.05
			var back := Vector2(g["x"], g["y"]) - Vector2(g["fx"], g["fy"]) * 0.45
			_marks.append({"what": "dust", "x": back.x, "y": back.y, "t": 0.0, "life": 0.28, "way": -Vector2(g["fx"], g["fy"]).rotated(randf() - 0.5), "k": 0.75, "n": randi() % 7})


## A torn puff of the floor's own dust, on the game's dots.
func draw_floor(c: CanvasItem) -> void:
	for q in _marks:
		if q["what"] != "dust" or float(q["t"]) < 0.0:
			continue
		var u := float(q["t"]) / float(q["life"])
		var out := 1.0 - (1.0 - u) * (1.0 - u)
		var w: Vector2 = q["way"]
		var p := Vector2(look._gx(q["x"], q["y"]), look._gy(q["x"], q["y"])) * 2.0 + Vector2((w.x - w.y) * 26.0, (w.x + w.y) * 13.0 - 9.0 * u) * out * float(q["k"])
		var r := (3.5 + 6.5 * out) * float(q["k"])
		var a := 0.5 * (1.0 - u)
		var pts := PackedVector2Array()
		for i in 9:
			var h: float = look.L.hash2(int(q["n"]) * 9 + i, 3, 1)
			pts.append((p + Vector2.from_angle(i / 9.0 * TAU) * Vector2(1.25, 0.75) * r * (0.62 + 0.55 * h)).round())
		c.draw_colored_polygon(pts, Color(0.56, 0.53, 0.6, a))


func draw_air(c: CanvasItem) -> void:
	for q in _marks:
		if q["what"] == "blow":
			_draw_blow(c, q)
	if kit == null or kit.rigs == null:
		return
	if kit.h.has("crossfire"):
		look.rl._draw_cross(c)
	for q in kit.contraptions:
		if q.has("flame"):
			_draw_flame(c, q)


## Where a fist lands: torn splinters of her cyan flung on the way the blow went, a white heart, two pictures and gone.
func _draw_blow(c: CanvasItem, q: Dictionary) -> void:
	var u := float(q["t"]) / float(q["life"])
	var w: Vector2 = q["way"]
	var on := Vector2(w.x - w.y, (w.x + w.y) * 0.5).normalized()
	var p := Vector2(look._gx(q["x"], q["y"]), look._gy(q["x"], q["y"])) * 2.0 + Vector2(0, -34) - on * 5.0
	var k: float = q["k"]
	for i in 9:
		var h: float = look.L.hash2(i, floori(float(q["x"]) * 31.0), 2)
		var a := (i - 4) * 0.36 + (h - 0.5) * 0.3
		var d := on.rotated(a)
		var far := (15.0 + 17.0 * h) * k * (0.55 + 0.75 * u) * (1.0 - absf(a) * 0.28)
		var near := far * clampf(u * 1.5 - 0.25, 0.0, 0.9)
		var n := d.orthogonal() * (3.4 * k * (1.0 - u * 0.75))
		c.draw_colored_polygon(PackedVector2Array([(p + d * near - n).round(), (p + d * far).round(), (p + d * near + n + d * 0.6).round()]), CY[3 if i % 3 == 0 else 2] if u > 0.35 else CY[1 if i % 2 == 0 else 2])
	if u < 0.45:
		var r := 6.0 * k * (1.0 - u)
		c.draw_colored_polygon(PackedVector2Array([(p - on * r).round(), (p + on.orthogonal() * r).round(), (p + on * r * 2.0).round(), (p - on.orthogonal() * r).round()]), CY[0])


## A turret's breath: torn tongues of fire side by side out of the round mouth, low, licking up at their ends, soot where they go out.
func _draw_flame(c: CanvasItem, q: Dictionary) -> void:
	var age: float = q["flame"]
	if age > 0.45 or float(q["broke"]) >= 0.0:
		return
	var a := Vector2(look._gx(q["x"], q["y"]), look._gy(q["x"], q["y"])) * 2.0 + mouth(q)
	var far: float = minf(float(q["flame_far"]), float(q["flame_to"]) + 0.8)
	var to := Vector2(look._gx(float(q["x"]) + float(q["fx"]) * far, float(q["y"]) + float(q["fy"]) * far), look._gy(float(q["x"]) + float(q["fx"]) * far, float(q["y"]) + float(q["fy"]) * far)) * 2.0 + Vector2(0, -15)
	var way := (to - a).normalized()
	var nrm := way.orthogonal()
	var long := a.distance_to(to)
	var id := int(q["id"]) * 31
	var gone := clampf((age - 0.34) / 0.11, 0.0, 1.0)
	var rl = look.rl
	for layer in 3:
		var at := maxf(gone * long, 0.0)
		var end: float = long * [1.08, 0.94, 0.66][layer]
		while at < end:
			var u := at / long
			var mid: float = (rl._n(u * 3.0 - _t * 6.0, id) - 0.5) * 26.0 * u
			var half: float = (4.5 + 17.0 * pow(u, 0.8)) * [1.0, 0.72, 0.4][layer] * (0.5 + 0.9 * rl._n(u * 6.0 - _t * 10.0, id + 1 + layer))
			# (torn: slits run out through it, more of them the farther out)
			var tear: float = rl._n(u * 9.0 - _t * 12.0, id + 20 + layer)
			if tear > 1.12 - 0.62 * u * u - 0.12 * layer:
				at += 4.0
				continue
			# (never so thin that its corners, on whole dots, fall onto one line)
			half = maxf(2.6, half * clampf((end - at) / (long * 0.3), 0.12, 1.0))
			var p: Vector2 = a + way * at + nrm * mid + Vector2(0, -15.0 * u * u)
			var col: Color = [FIRE[4] if u < 0.8 else FIRE[5], FIRE[3] if u < 0.72 else FIRE[4], FIRE[0] if u < 0.4 else FIRE[1]][layer]
			c.draw_colored_polygon(PackedVector2Array([(p - nrm * half - way * 3.0).round(), (p + nrm * half * 0.9 - way * 1.0).round(), (p + nrm * half * 0.5 + way * 9.0).round(), (p - nrm * half * 0.6 + way * 7.0).round()]), col)
			at += 4.0
	for i in 6:
		var life: float = fmod(_t * (2.4 + rl._h(i, id, 5)) + rl._h(i, id, 6), 1.0)
		var u := clampf(0.4 + 0.11 * i, 0.0, 1.0)
		if u < gone:
			continue
		var p: Vector2 = a + way * long * u + nrm * (rl._h(i, id, 8) - 0.5) * 22.0 * u + Vector2(0, -16.0 * u * u - 26.0 * life)
		var s := (5.0 - 3.6 * life) * (1.0 if i % 2 == 0 else 0.7)
		c.draw_colored_polygon(PackedVector2Array([(p + Vector2(-s, 2)).round(), (p + Vector2(s * 0.8, 1)).round(), (p + Vector2(s * 0.3, -s * 2.6)).round()]), FIRE[6] if life > 0.62 else FIRE[3 if i % 2 == 0 else 4])
