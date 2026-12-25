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
var _rolls: Array = []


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
	# (what lies there is drawn over the wet)
	var over := Node2D.new()
	over.draw.connect(_over.bind(over))
	add_child(over)
	set_meta("over", over)


func goes(_dt: float) -> void:
	get_meta("over").queue_redraw()
	var t: float = brain.t
	var o: Vector2 = m.world
	var hall: Vector2 = brain._middle(m)
	match str(brain.move):
		"string":
			var out: float = brain.STRING["out"]
			var reach: float = brain.STRING["reach"][brain.size]
			if brain.K.has("a0") and t < out + float(brain.STRING["round"]) + 0.25:
				# (all round before the string itself is a quarter of its way)
				var u := clampf((t - 0.05) / (out + 0.08), 0.0, 1.0)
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
		"roll":
			var L := _lane()
			if not L.is_empty():
				_wet.show_on(round_box(L["o"], 1.0).merge(round_box(L["o"] + L["f"] * L["long"], float(L["half"]) + 1.0)).merge(round_box(L["o"], float(L["half"]) + 1.0)), {"hall": hall, "way": 0.0, "lane": Vector4(L["o"].x, L["o"].y, L["f"].x * L["long"], L["f"].y * L["long"]),
					"lane_half": L["half"], "heat": clampf(float(L["k"]) * 1.25 - 0.3, 0.0, 1.0), "clock": clock})
				return
		"tower":
			var fall: float = float(brain.TOWER["climb"]) + float(brain.TOWER["leans"]) + float(brain.TOWER["falls"])
			if t < fall:
				var f := Vector2.from_angle(brain.heap.yaw) * (float(Heap.HIGH[brain.size]) + 0.6)
				_wet.show_on(round_box(o, 1.6).merge(round_box(o + f, 1.8)), {"hall": hall, "way": 0.0, "lane": Vector4(o.x, o.y, f.x, f.y), "lane_half": float(brain.TOWER["half"][brain.size]) * 0.95, "heat": clampf((t - 0.5) / (fall - 0.6), 0.0, 1.0), "clock": clock})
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


## THE SHADE OF THE PILE, run out along its way: a crowd of rats' shades, close together and all running that way; none at its edge like the next. Before them what they push along.
func _rolling(c: Node2D) -> void:
	var L := _lane()
	if L.is_empty():
		return
	var f: Vector2 = L["f"]
	var n := Vector2(-f.y, f.x)
	var o: Vector2 = L["o"]
	var half: float = L["half"]
	var k: float = L["k"]
	var head := lerpf(1.6, float(L["long"]), eased(0.0, 0.62, k)) if not brain.K.has("on") else float(L["long"])
	var w := way_of(f)
	var rows := ceili(head / 0.42)
	for i in rows:
		for j in 4:
			var h := own(i, j)
			var along := 0.42 * i + 0.34 * h + 0.10 * sin(clock * 11.0 + i * 1.7 + j)
			if along > head:
				continue
			var aside := (j - 1.5) / 1.5 * (half - 0.28) + 0.26 * (own(i, j + 9) - 0.5)
			var p := o + f * along + n * aside
			if not m.mgr.map.open_at(floori(p.x), floori(p.y)):
				continue
			var turn := (1 if own(i, j + 20) > 0.8 else (-1 if own(i, j + 20) < 0.2 else 0))
			# (blacker the nearer the moment, thin at its head)
			var a := (0.34 + 0.34 * k) * clampf((head - along) / 1.2, 0.35, 1.0)
			lay(c, "rat", posmod(w + turn, 16) * 4 + int(clock * 14.0 + i + j * 2) % 4, at(p), Color(1, 1, 1, a))
	# (coins, bones, crusts: they hop along before it, faster than it comes)
	for i in 15:
		var u := fposmod(own(i, 31) + clock * (0.55 + 0.35 * own(i, 32)), 1.0)
		var along := 1.5 + u * (head - 0.8)
		var p := o + f * along + n * (own(i, 33) * 2.0 - 1.0) * (half + 0.15)
		if along > float(L["long"]) - 0.3 or not m.mgr.map.open_at(floori(p.x), floori(p.y)):
			continue
		var hop := absf(sin(u * 21.0 + i)) * 9.0
		lay(c, "roll%d" % [0, 1, 0, 2, 0][i % 5], int(clock * 17.0 + i * 3) % 8, at(p) - Vector2(0, hop + 4.0), Color(1, 1, 1, minf(1.0, k * 5.0)))


## UNDER EACH FLUNG RAT its shade, where it will come down (act2/ratking_fight.gd keeps where: `lands`).
func _flung(c: Node2D) -> void:
	for q in brain.lands:
		var u := clampf((brain.clock - float(q["t"])) / float(q["fly"]), 0.0, 1.0)
		if brain.clock - float(q["t"]) > float(q["fly"]) + 0.05:
			continue
		var to: Vector2 = q["to"]
		var big := lerpf(0.62, 1.12, eased(0.0, 0.7, u))
		var f := int(clock * 16.0 + float(q["i"])) % 4
		var w := way_of(q["way"])
		# (soft, large and pale under it, black within)
		lay(c, "rat", w * 4 + f, at(to), Color(1, 1, 1, 0.30), big * 1.22)
		lay(c, "rat", w * 4 + f, at(to), Color(1, 1, 1, lerpf(0.55, 0.95, u)), big)
		# (its claws are what one sees last: they catch the light)
		var o := at(to)
		for i in 9:
			var a := own(int(q["i"]) * 9 + i, 3) * TAU
			var far := lerpf(1.25, 0.35, u) * (0.6 + 0.7 * own(i, int(q["i"]) + 5)) * 40.0
			var p := (o + Vector2(cos(a), sin(a) * 0.5) * far).snapped(Vector2(2, 2))
			c.draw_rect(Rect2(p, Vector2(4 if i % 3 == 0 else 2, 2)), Color(hot(u * 0.95 - 0.2 * own(i, 8)), clampf(u * 2.0, 0.0, 1.0)))


# --- for the check ---

func under_a_rat(p: Vector2) -> bool:
	return brain.lands.any(func(q): return brain.clock - float(q["t"]) <= float(q["fly"]) and p.distance_to(q["to"]) <= float(brain.SHAKE["r"]))
