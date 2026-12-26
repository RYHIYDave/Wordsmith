## THE RAT KING'S SIGNS (boss_signs.gd; his fight: act2/ratking_fight.gd, by whose clock and numbers they go).
##   FLUNG RATS     under each its own shade, paws spread, kicking, small and pale as it leaves him and large and black where it lands
##   THE ROLL       the pile's shade runs out along its way, all backs and ears and tails at its edge; coins, bones and crusts roll ahead of it
##   THE STRING     the wet is dragged round by the tails first, and flies as far as they reach
##   THREE WAYS     as the tails draw tight the wet runs in to the knot from all sides
##   THE TOWER      his shade falls as he begins to climb (act2/ratking_heap.gd), and the joints under it burn at the last
extends "res://scripts/boss_signs.gd"

const Heap := preload("res://scripts/act2/ratking_heap.gd")
const SHEET := "res://assets/fx/bosssigns"

static var _tex: Texture2D
static var _d := {}

var _wet: Works
var _far := 0.0
var _one: CanvasGroup
var _crowd: Node2D


static func sheet() -> Dictionary:
	if _tex == null:
		_tex = load(SHEET + ".png")
		_d = JSON.parse_string(FileAccess.get_file_as_string(SHEET + ".json"))
	return _d


## Picture `i` of `film` laid at `p` (the floor's own dots).
static func lay(c: CanvasItem, film: String, i: int, p: Vector2, tint := Color.WHITE, big := 1.0) -> void:
	var d := sheet()
	var q: Array = d["pics"][int(d["films"][film][0]) + i]
	c.draw_texture_rect_region(_tex, Rect2((p + Vector2(q[4], q[5]) * big).round(), Vector2(q[2], q[3]) * big), Rect2(q[0], q[1], q[2], q[3]), tint)


static func way_of(f: Vector2) -> int:
	return posmod(roundi(f.angle() / TAU * 16.0), 16)


func _ready() -> void:
	sheet()
	_wet = Works.new("res://scripts/signs_wet.gdshader")
	add_child(_wet)
	# (all the shades of him are one shade: where they lie over each other it is no darker)
	_one = CanvasGroup.new()
	_one.fit_margin = 40.0
	_crowd = Node2D.new()
	_crowd.draw.connect(_draw_crowd)
	_one.add_child(_crowd)
	add_child(_one)
	# (what lies there is drawn over the wet)
	var over := Node2D.new()
	over.draw.connect(_over.bind(over))
	add_child(over)
	set_meta("over", over)


func goes(_dt: float) -> void:
	get_meta("over").queue_redraw()
	var L := _lies()
	_one.visible = not L.is_empty() and not mute
	if not L.is_empty():
		_one.self_modulate = Color(1, 1, 1, lerpf(0.42, 0.62, float(L["k"])))
		_crowd.queue_redraw()
	var t: float = brain.t
	var o: Vector2 = m.world
	var hall: Vector2 = brain._middle(m)
	match str(brain.move):
		"string":
			var out: float = brain.STRING["out"]
			var reach: float = brain.STRING["reach"][brain.size]
			if brain.K.has("a0") and t < out + float(brain.STRING["round"]) + 0.25:
				# (all round when six tenths of the warning are over)
				var u := clampf((t - 0.02) / (0.6 * (out + 0.14) - 0.04), 0.0, 1.0)
				_wet.show_on(round_box(o, reach + 1.3), {"hall": hall, "c": o, "way": 1.0, "a0": brain.K["a0"], "s": brain.K["s"], "went": (TAU + 0.7) * u, "near": 1.3, "far": reach + 0.35, "k": u,
					"heat": clampf((t - 0.25) / (out - 0.1), 0.0, 1.0), "clock": clock, "lane_half": 0.0})
				return
		"star":
			var last: float = float(brain.STAR["tears"]) + float(brain.STAR["holds"])
			if t > last - 1.15 and t < last + float(brain.STAR["snap"]):
				var u := clampf((t - last + 1.15) / 1.1, 0.0, 1.0)
				var r: float = float(brain.STAR["blow"]) * [1.0, 0.88, 0.78][brain.size]
				_wet.show_on(round_box(o, r + 1.3), {"hall": hall, "c": o, "way": -1.0, "near": 0.5, "far": r * lerpf(1.12, 1.0, u) + 0.35, "k": u, "heat": u, "clock": clock, "lane_half": 0.0})
				return
	_wet.gone()


## Where the roll will go: from where he is, that way, to the wall. {} when there is none to tell of.
func _lane() -> Dictionary:
	if brain.move != "roll" or int(brain.K.get("leg", 2)) >= 2:
		return {}
	var f: Vector2 = brain.K.get("dir", Vector2.from_angle(brain.heap.yaw))
	var k := 1.0
	if not brain.K.has("on"):
		var left: float = float(brain.K.get("go", 1.0)) - brain.t
		k = clampf(1.0 - left / (float(brain.ROLL["curl"]) if int(brain.K.get("leg", 0)) == 0 else float(brain.ROLL["turn"])), 0.0, 1.0)
	return {"o": m.world, "f": f, "long": open_way(m, m.world, f, float(brain.ROLL["most"])) + 0.3, "half": brain.ROLL["half"][brain.size], "k": k}


func _over(c: Node2D) -> void:
	if mute:
		return
	_rolling(c)
	_flung(c)
	_flies(c)


## THE WATER THAT FLIES: where the tails are now it is flung up and out, in lumps with a tail of drops, as far as they will reach; or, drawn in, it hops toward him.
const WATER: Array[Color] = [Color("#2a2440"), Color("#4a4468"), Color("#8f86a6"), Color("#ffd98a")]
func _flies(c: Node2D) -> void:
	var t: float = brain.t
	var o: Vector2 = m.world
	var in_ := false
	var reach := 0.0
	if brain.move == "string" and brain.K.has("a0") and t < float(brain.STRING["out"]) + 0.5:
		reach = brain.STRING["reach"][brain.size]
	elif brain.move == "star" and t > float(brain.STAR["tears"]) + float(brain.STAR["holds"]) - 0.9 and t < float(brain.STAR["tears"]) + float(brain.STAR["holds"]) + 0.1:
		in_ = true
		reach = brain.STAR["blow"]
	else:
		return
	for i in 46:
		var born: float = (floorf(t * 3.0 + own(i, 41)) - own(i, 41)) / 3.0
		var u := (t - born) * 3.0
		if born < 0.02 or u < 0.0 or u > 1.0:
			continue
		var n := i + 50 * int(born * 30.0)
		var r := lerpf(1.6, reach - 0.4, sqrt(own(n, 42)))
		var a: float = own(n, 43) * TAU
		if not in_:
			var went := (TAU + 0.7) * clampf((born - 0.02) / (0.6 * (float(brain.STRING["out"]) + 0.14) - 0.04), 0.0, 1.0)
			a = float(brain.K["a0"]) + float(brain.K["s"]) * (went - 0.09 * r - 0.35 * own(n, 44))
		var way := Vector2.from_angle(a)
		var v: Vector2 = -way * 1.5 if in_ else (way * 1.3 + way.orthogonal() * float(brain.K["s"]) * 1.5)
		var high := (18.0 if in_ else 46.0) * (0.5 + own(n, 45))
		for k in 4:
			var q := maxf(0.0, u - 0.07 * k)
			var g := o + way * r + v * q
			if not m.mgr.map.open_at(floori(g.x), floori(g.y)):
				break
			var p := (at(g) - Vector2(0, 4.0 * high * q * (1.0 - q))).snapped(Vector2(2, 2))
			var big := [6.0, 4.0, 2.0, 2.0][k] as float
			c.draw_rect(Rect2(p, Vector2(big, big * 0.7).snapped(Vector2(2, 2)).max(Vector2(2, 2))), WATER[1 if k > 1 else 2])
			if k == 0:
				c.draw_rect(Rect2(p, Vector2(2, 2)), WATER[3])


## Where his shade lies, run out from him: {o, f, long, half at him and at its end, how near the blow is}; {} when it does not.
func _lies() -> Dictionary:
	if brain.move == "tower":
		var fall: float = float(brain.TOWER["climb"]) + float(brain.TOWER["leans"]) + float(brain.TOWER["falls"])
		if brain.t < fall:
			var half: float = brain.TOWER["half"][brain.size]
			return {"o": m.world, "f": Vector2.from_angle(brain.heap.yaw), "long": (float(Heap.HIGH[brain.size]) + 0.7) * eased(0.0, 0.7, brain.t), "half": half + 0.12, "end": half * 0.82, "k": brain.t / fall, "tower": true}
		return {}
	var L := _lane()
	if L.is_empty():
		return {}
	return {"o": L["o"], "f": L["f"], "long": float(L["long"]) if brain.K.has("on") else lerpf(1.6, float(L["long"]), eased(0.0, 0.55, L["k"])), "half": L["half"], "end": float(L["half"]) * 0.94, "k": L["k"], "tower": false}


## THE SHADE OF THE PILE, run out along its way: one dark, through which the stones are seen; and at its edge, all along and at its head, his rats run, backs and ears and tails and feet.
func _draw_crowd() -> void:
	var L := _lies()
	if L.is_empty():
		return
	var o: Vector2 = L["o"]
	var f: Vector2 = L["f"]
	var n := Vector2(-f.y, f.x)
	var w := way_of(f)
	var long: float = L["long"]
	var ink := Color("#0c0716")
	var u := 0.0
	var i := 0
	while u < long:
		# (its sides heave as they do)
		var half := lerpf(L["half"], L["end"], u / maxf(long, 1.0)) * (0.96 + 0.13 * sin(u * 1.9 + 1.0) + 0.07 * sin(u * 4.3 + clock * 5.0))
		# (the body of it, a lump at a time, none out over the floor's edge)
		for j in [-1.0, -0.4, 0.4, 1.0]:
			var p: Vector2 = o + f * (u + 0.2 * (own(i, 3) - 0.5)) + n * float(j) * (half - 0.55)
			if m.mgr.map.open_at(floori(p.x), floori(p.y)):
				var pts := PackedVector2Array()
				for q in 9:
					var r := 0.50 * (0.82 + 0.36 * own(i * 9 + q, int(j * 5.0) + 14))
					pts.append(at(p + Vector2.from_angle(q * TAU / 9.0) * r).snapped(Vector2(2, 2)))
				_crowd.draw_colored_polygon(pts, ink)
		for s in [-1.0, 1.0]:
			var h := own(i, 20 + int(s))
			var p: Vector2 = o + f * (u + 0.3 * h + 0.08 * sin(clock * 12.0 + i)) + n * float(s) * (half - 0.16 + 0.22 * (own(i, 30 + int(s)) - 0.4))
			if m.mgr.map.open_at(floori(p.x), floori(p.y)):
				lay(_crowd, "rat", posmod(w + (0 if h < 0.45 else (int(s) if h < 0.8 else -int(s))), 16) * 4 + int(clock * 14.0 + i * 1.7 + float(s)) % 4, at(p))
		u += 0.55
		i += 1
	# (its head: the first of them, fanned; or, of the tower, the little king with his crown on)
	for j in 5:
		var p: Vector2 = o + f * (long - 0.15 + 0.35 * own(j, 8)) + n * (j - 2.0) / 2.0 * float(L["end"]) * 0.8
		if m.mgr.map.open_at(floori(p.x), floori(p.y)):
			lay(_crowd, "rat", posmod(w + [-1, 0, 0, 0, 1][j], 16) * 4 + int(clock * 14.0 + j) % 4, at(p))
	if L["tower"]:
		var e := o + f * (long + 0.7)
		for s in [-1.0, 0.0, 1.0]:
			var a: Vector2 = e + n * 0.24 * float(s)
			_crowd.draw_colored_polygon(PackedVector2Array([at(a - n * 0.14 - f * 0.2), at(a + f * 0.55 + n * 0.1 * float(s)), at(a + n * 0.14 - f * 0.2)]), ink)


## In it, as the moment comes, their eyes: by twos, here and there, first one, then many.
func _eyes(c: Node2D) -> void:
	var L := _lies()
	if L.is_empty() or float(L["k"]) < 0.45:
		return
	var f: Vector2 = L["f"]
	var n := Vector2(-f.y, f.x)
	var lit := clampf((float(L["k"]) - 0.45) / 0.5, 0.0, 1.0)
	for i in int(float(L["long"]) * 4.0):
		if own(i, 71) > lit:
			continue
		var p: Vector2 = L["o"] + f * (0.6 + own(i, 72) * (float(L["long"]) - 0.6)) + n * (own(i, 73) * 2.0 - 1.0) * float(L["half"]) * 0.92
		if fposmod(clock * 0.9 + own(i, 74) * 5.0, 1.0) < 0.12 or not m.mgr.map.open_at(floori(p.x), floori(p.y)):
			continue
		for s in [-1.0, 1.0]:
			c.draw_rect(Rect2(at(p + n * 0.10 * float(s)).snapped(Vector2(2, 2)), Vector2(4, 2)), hot(clampf(0.25 + 0.75 * lit - 0.2 * own(i, 75), 0.0, 1.0)))


## What the roll pushes along before it.
func _rolling(c: Node2D) -> void:
	_eyes(c)
	var L := _lane()
	if L.is_empty():
		return
	var f: Vector2 = L["f"]
	var n := Vector2(-f.y, f.x)
	var o: Vector2 = L["o"]
	var half: float = L["half"]
	var k: float = L["k"]
	var head: float = _lies()["long"]
	# (coins, bones, crusts: they hop along before it, faster than it comes)
	for i in 15:
		var u := fposmod(own(i, 31) + clock * (0.55 + 0.35 * own(i, 32)), 1.0)
		var along := 1.5 + u * (head - 0.8)
		var p := o + f * along + n * (own(i, 33) * 2.0 - 1.0) * (half + 0.15)
		if along > float(L["long"]) - 0.3 or not m.mgr.map.open_at(floori(p.x), floori(p.y)):
			continue
		var hop := absf(sin(u * 21.0 + i)) * 9.0
		lay(c, "roll%d" % [0, 1, 0, 2, 0][i % 5], int(clock * 17.0 + i * 3) % 8, at(p) - Vector2(0, hop + 4.0), Color(1, 1, 1, minf(1.0, k * 5.0)))


## ONE RAT'S SHADE: the floor a tone paler close about it, so that each is seen by itself where they crowd; and as the moment comes its eyes are lit (`eyes`, 0 to 1).
static func rat(c: CanvasItem, p: Vector2, w: int, f: int, a: float, eyes: float, big := 1.0) -> void:
	var o := at(p)
	lay(c, "rat", w * 4 + f, o, Color(7.0, 9.0, 4.4, 0.42 * a), big * 1.2)
	lay(c, "rat", w * 4 + f, o, Color(1, 1, 1, a), big)
	if eyes > 0.0:
		var way := Vector2.from_angle(w / 16.0 * TAU)
		for s in [-1.0, 1.0]:
			var e := at(p + (way * 0.56 + way.orthogonal() * 0.095 * float(s)) * big)
			c.draw_rect(Rect2(e.round() - Vector2(1, 1), Vector2(3, 2)), hot(clampf(eyes, 0.0, 1.0)))


## UNDER EACH FLUNG RAT its shade, where it will come down (act2/ratking_fight.gd keeps where: `lands`).
func _flung(c: Node2D) -> void:
	for q in brain.lands:
		var u := clampf((brain.clock - float(q["t"])) / float(q["fly"]), 0.0, 1.0)
		if brain.clock - float(q["t"]) > float(q["fly"]) + 0.05:
			continue
		var to: Vector2 = q["to"]
		var big := lerpf(0.60, 0.95, eased(0.0, 0.6, u))
		var f := int(clock * 16.0 + float(q["i"])) % 4
		var w := way_of(q["way"])
		rat(c, to, w, f, lerpf(0.60, 0.96, u), 0.35 + 0.65 * u, big)


# --- for the check ---

func under_a_rat(p: Vector2) -> bool:
	return brain.lands.any(func(q): return brain.clock - float(q["t"]) <= float(q["fly"]) and p.distance_to(q["to"]) <= float(brain.SHAKE["r"]))
