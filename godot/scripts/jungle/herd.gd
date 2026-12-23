## THE WALKING HERD, the jungle's second floor: from a cliff in the forest over nine giant beasts' backs to the greatest one's head. Behind
## jungle.gd HERD: off, nothing here is ever made (`--herd=1 --place=herd`; its film and its measures: check_herd.gd). It grew out of the
## proof of three backs (herd_walk.gd), and keeps its first rule:
##   THE BACK HE STANDS ON IS THE GROUND: it never moves in the picture. The map is laid as all of them stand when they TOUCH; what moves is
##     the others, against it (`off`), by whole dots, and the forest behind.
##   WHERE A BACK IS is one number, `X`: how far it stands off, along the way, from where it touches the one before. The gap between two
##     is the difference of theirs; so a fork that comes together again (two ways round) can never contradict itself: `_clock`.
##   THE GAPS (BEATS): a steady beat; one that touches only for a moment, stones falling to tell it; and a root or a trunk grown out over the
##     drop, a long narrow ledge that lies on the next back while they touch. He never waits longer than about five seconds.
##   THE EDGE IS A WALL (map.fence): each body is held to the back it is on, and to the next one's ledge while they touch.
##   WHAT LIES ON A BACK GOES WITH IT: herd_cargo.gd, the one place that knows.
##   THE PACKS (who.json, made by tools/godot_herd.ts PACKS): each back has its own, asleep till he is on it or stands at its ledge; the
##     later waves are not there till the one before is thinned: then they climb over the near side, come out of the hide, or fly in.
##   THE HOUR: one light for all that is seen, by the back he is on (herd_ink.gd HOURS).
##   THE BEASTS LIVE: shoulders that work, a head that turns and looks at him, one that shakes itself, one that lows. They are nobody's enemy.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Ink := preload("res://scripts/jungle/herd_ink.gd")
const Cargo := preload("res://scripts/jungle/herd_cargo.gd")
const Walk := preload("res://scripts/jungle/herd_walk.gd")
const Folk := preload("res://scripts/jungle/folk.gd")

## How far apart two backs go, tiles.
const WIDE := 5.2
## The rounds, seconds: apart, drawing in, touching, parting. In a fork each way out is the way in turned over (WIDE less it): it touches while
## the other is apart, so a fork's rounds have these two alike.
const BEATS := {
	"beat": [1.3, 1.6, 3.4, 1.6], "moment": [1.7, 1.6, 1.4, 1.6], "fork": [1.8, 1.6, 1.8, 1.6], "forkmoment": [2.3, 1.5, 1.3, 1.5],
}
## Each way of land.json's `ways`: its round, and where in it it begins; "" the fallen tree; [n] the way out of a fork whose way in is the nth.
const CLOCKS := [["", 0.0], ["beat", 1.2], ["fork", 1.0], ["fork", 2.8], [2], [3], ["moment", 0.6], ["forkmoment", 0.4], ["fork", 2.0], [7], [8]]
const STRIDE_T := 6.0
const PACE := 46.0
const RISE := 5.0
const WORK := 8.0
## At most so many are awake at once; the next wave comes when so few of the last are left.
const AWAKE := 8.0
const THIN := 2.2
## A sleeper on his own back does not know of him till he is so near; nor while so many are awake.
const FAR_OFF := Vector2(300, 300)

var hero = null
var monsters = null
var sfx = null
var map = null
var main = null
var stands: Node2D = null
var cargo = Cargo.new()
var at := {}
var P := {}
var who := {}
var t := 0.0
## The clock the gaps go by; how fast they walk (0: the first one stands, till he is on it).
var u := 0.0
var gait := 0.0
var on := 0
var off: Array[Vector2i] = []
var off_w: Array[Vector2] = []
var gaps: Array[float] = []
var X: Array[float] = []
var free: Array[float] = []
var crossings := 0
var look_up := 62.0
## He has come down onto the first back: the cliff goes away behind.
var gone := 0.0
var left := false
## The floor's end reached.
var done := false
var _mid := Vector2.ZERO
var _who := -1
var _home: Array[Vector2] = []
var _n := 0
var _layers: Array = []
var _things: Array = []
var _chests: Array = []
var _edge_at := {}
var _bits: Array = []
var _birds: Array = []
var _bits_n: Node2D
var _birds_n: Node2D
var _far: CanvasLayer
var _far_n: Array = []
var _was_step := -1
var _phase_was: Array = []
var _cam_at := Vector2.INF
var _waiting := {}
var _wave := {}
var _wave_t := 0.0
var _look_t := -1.0
var _shake_t := -1.0
var _low_t := -1.0
var _on_t := 0.0
var _mustered := -1
var _climb := {}
## A clock that runs whether they walk or not (what lies asleep still lives by it).
var t2 := 0.0
## How flat the ferns lie on the back he is on, and to which side (the calf's sign: folk_calf.gd).
var lie := 0.0
var lie_way := 1.0
## THE CALL (folk_herder.gd): who is at it, when one may again, how long since the shell sounded.
var caller = null
var call_cd := 6.0
var _call_t := -1.0
var _turns: Array = []
var _flung: Array = []
## (for the check: where its time goes, microseconds)
var prof := {}
var _pt := 0


func _init() -> void:
	at = JSON.parse_string(FileAccess.get_file_as_string(Ink.DIR + "herd.json"))
	P = JSON.parse_string(FileAccess.get_file_as_string(Ink.DIR + "land.json"))
	who = JSON.parse_string(FileAccess.get_file_as_string(Ink.DIR + "who.json"))
	_n = (P["backs"] as Array).size()
	_mid = Iso.to_screen(P["mid"][0], P["mid"][1])
	for i in _n:
		var o: Array = P["at"][i]
		_home.append((_mid + Vector2(float(o[0]) * 45.255, float(o[1]) * 22.627)).round())
		off.append(Vector2i.ZERO)
		off_w.append(Vector2.ZERO)
		X.append(0.0)
		free.append(0.0)
	for e in P["ways"].size():
		var w: Array = P["ways"][e]
		gaps.append(0.0)
		_phase_was.append("")
		_edge_at["%d far %d" % [w[0], w[1]]] = e
		_edge_at["%d near %d" % [w[2], w[3]]] = e
	cargo.S = self
	process_priority = 5


func _exit_tree() -> void:
	Ink.drop_all()
	Walk.Ink.drop_all()


# --- places ---

## A place of back `i`, in the map (as they touch).
func spot(i: int, f: float, l: float) -> Vector2:
	var a: float = P["at"][i][0] + (P["F"][0] * f + P["L"][0] * l) * P["k"]
	var b: float = P["at"][i][1] + (P["F"][1] * f + P["L"][1] * l) * P["k"]
	return Vector2(P["mid"][0] + (a + b) / sqrt(2.0), P["mid"][1] + (b - a) / sqrt(2.0))


## The same where it is now.
func now_at(i: int, f: float, l: float) -> Vector2:
	return spot(i, f, l) + off_w[i]


## Where on back `i` a place of the floor is: (f, l).
func on_back(i: int, w: Vector2) -> Vector2:
	var d := w - off_w[i] - Vector2(P["mid"][0], P["mid"][1])
	var a := (d.x - d.y) / sqrt(2.0) - float(P["at"][i][0])
	var b := (d.x + d.y) / sqrt(2.0) - float(P["at"][i][1])
	return Vector2(a * P["F"][0] + b * P["F"][1], a * P["L"][0] + b * P["L"][1]) / float(P["k"])


func touching(e: int) -> bool:
	return e >= 0 and gaps[e] <= 0.0 and (e > 0 or not left)


func inside(i: int, q: Vector2, m := 0.0) -> bool:
	for lb in P["backs"][i]["lobes"]:
		if Vector2((q.x - float(lb[0])) / (float(lb[2]) - m), (q.y - float(lb[1])) / (float(lb[3]) - m)).length() < 1.0:
			return true
	return false


## Whether a body `r` round may stand at `w` on back `i`; `things`: trees and stones in its way too.
func holds(i: int, w: Vector2, r: float, things := true) -> bool:
	var q := on_back(i, w)
	if absf(q.x) > 30.0 or absf(q.y) > 18.0:
		return false
	var B: Dictionary = P["backs"][i]
	var m: float = r / float(P["k"])
	if things:
		for g in B["things"]:
			if g[3] > 0.0 and Vector2(q.x - float(g[1]), (q.y - float(g[2])) * 1.1).length() < float(g[3]) + m * 0.8:
				return false
		if i == _n - 1 and q.x > 20.0:
			return absf(q.y) < 2.4 - m and q.x < 24.0
	if inside(i, q, m):
		return true
	for side in ["near", "far"]:
		for j in B[side].size():
			var g: Dictionary = B[side][j]
			var s: float = q.y * signf(g["end"])
			var e: int = _edge_at["%d %s %d" % [i, side, j]]
			if absf(q.x - float(g["f"])) < float(g["half"]) - m and s > 0.0 and s < absf(g["end"]) + (0.1 if touching(e) else -0.36):
				return true
	return i == _n - 1 and q.x > 18.0 and q.x < 24.0 and absf(q.y) < 2.4 - m


## (map.fence) `_who`: the back of the body that asks.
func _fence(x: float, y: float, r: float) -> bool:
	var w := Vector2(x, y)
	var m := minf(r, 0.4)
	var i := _who if _who >= 0 else on
	if holds(i, w, m):
		return true
	for e in P["ways"].size():
		var a: int = P["ways"][e][0]
		var b: int = P["ways"][e][2]
		if (a == i or b == i) and touching(e) and holds(b if a == i else a, w, m):
			return true
	# (a friend of his left on another back asks for itself: only there, where one stands; his own leap is never let choose a back
	# that is not touching)
	if _who < 0:
		for a in cargo._friends:
			if is_instance_valid(a) and cargo._friends[a]["b"] != on and w.distance_to(a.get("world")) < 0.9 and holds(cargo._friends[a]["b"], w, m):
				return true
	return false


## The back a place of the floor lies on now; over a drop, his own.
func under(w: Vector2) -> int:
	if holds(on, w, -0.3, false):
		return on
	for j in _n:
		if j != on and _near(j) and holds(j, w, -0.3, false):
			return j
	return on


## A body on back `i` that has gone over a line where two touch: the back it is on now.
func over(i: int, w: Vector2) -> int:
	var q := on_back(i, w)
	for side in ["near", "far"]:
		var G: Array = P["backs"][i][side]
		for j in G.size():
			var g: Dictionary = G[j]
			if q.y * signf(g["end"]) > absf(g["end"]) - float(P["over"]) * 0.5 + 0.1 and absf(q.x - float(g["f"])) < float(g["half"]) + 0.6:
				var e: int = _edge_at["%d %s %d" % [i, side, j]]
				if touching(e):
					return P["ways"][e][2] if side == "far" else P["ways"][e][0]
	return i


## A step the edge refused, taken along it.
func _along(w: Vector2, r: float, step_: Vector2):
	for a in [25.0, -25.0, 50.0, -50.0, 72.0, -72.0]:
		var to := w + step_.rotated(deg_to_rad(a)) * cos(deg_to_rad(a))
		if _fence(to.x, to.y, r):
			return to
	return null


## (monsters.gd flow_dir, _fill_flow) A place as the way-finding knows it: where it would be if all touched.
func laid(w: Vector2) -> Vector2:
	return w - off_w[_who if _who >= 0 else on]


func beside_him() -> Vector2:
	for a in 8:
		var w: Vector2 = hero.world + Vector2(1.1, 0).rotated(a * TAU / 8.0 + 0.6)
		if holds(on, w, 0.35):
			return w
	return Vector2.INF


func row(i: int) -> int:
	return P["backs"][i]["row"]


func _near(i: int) -> bool:
	return row(i) - row(on) <= 2 and row(on) - row(i) <= 2 and (i > 0 or gone < 900.0)


# --- laid ---

func _node(parent: Node, m: ShaderMaterial, what: Callable) -> Node2D:
	var n := Node2D.new()
	n.material = m
	n.draw.connect(func(): what.call(n))
	parent.add_child(n)
	return n


func put(n: CanvasItem, name: String, from := Vector2.ZERO, tint := Color.WHITE) -> void:
	var c: Array = at[name]
	n.draw_texture_rect_region(Ink.sheet(c[0]), Rect2((from + Vector2(c[5], c[6])).round(), Vector2(c[3], c[4])), Rect2(c[1], c[2], c[3], c[4]), tint)


func lay(ground: Node2D, place: Node2D) -> void:
	var nav := PackedByteArray()
	for c in str(P["nav"]):
		nav.append(1 if c == "1" else 0)
	map.nav = nav
	map.fence = _fence
	map.fence_low = true
	map.rounder = _along
	cargo.most = maxf(map.w, map.h)
	Ink.set_light(0.0)
	_lay_far(place)
	for i in range(_n - 1, -1, -1):
		var L := {"i": i}
		if i > 0:
			L["legs"] = _node(ground, Ink.mat("leg"), func(q): _draw_legs(q, i))
		if P["backs"][i]["turner"]:
			L["head"] = _node(ground, Ink.mat("turn"), func(q): put(q, "turn_%d" % _turned()))
		L["body"] = _node(ground, Ink.mat("back%d" % i, Walk.WORKS, "works%d" % i), func(q): put(q, "back_%d" % i))
		_layers.append(L)
	_layers.reverse()
	for i in _n:
		for g in P["backs"][i]["things"]:
			var w := spot(i, g[1], g[2])
			var name: String = g[0]
			if name.begins_with("cushion") or name == "stake":
				# (what is theirs and only lies there: a cushion of moss that is no crab, the rib a rope is tied to)
				var fk := "crab" if name != "stake" else "herder"
				var fp: Array = Folk.info(fk)["at"][(name if name != "stake" else "stake_0") + "_1"]
				var fnode := _node(stands, Ink.mat("folk_%s|%d" % [fk, i], Folk.LOOK), func(q): q.draw_texture_rect_region(Ink.sheet(Folk.sheet_of(fk, int(fp[0]))), Rect2(fp[5], fp[6], fp[3], fp[4]), Rect2(fp[1], fp[2], fp[3], fp[4])))
				_things.append({"n": fnode, "i": i, "at": Iso.to_screen(w.x, w.y).round(), "soft": false, "f": float(g[1]), "birds": false, "tall": 1.0})
				continue
			var soft: bool = name.begins_with("broad") or name.begins_with("fern") or name.begins_with("old") or name.begins_with("bloom") or name == "poles"
			var n := _node(stands, Ink.mat("stand|%d" % i, Walk.SWAYS, "tree%d_%s" % [i, g]) if soft else Ink.mat("stand|%d" % i), func(q): put(q, "st_" + name))
			var T := {"n": n, "i": i, "at": Iso.to_screen(w.x, w.y).round(), "soft": soft, "f": float(g[1]), "birds": name.begins_with("broad") or name.begins_with("old") or name.begins_with("nest"), "tall": 0.5 if name.begins_with("old") else 1.0, "low": name.begins_with("fern") or name.begins_with("bloom")}
			_things.append(T)
			if name == "fire":
				var fire := Node2D.new()
				fire.draw.connect(func(): _draw_fire(fire))
				n.add_child(fire)
				T["fire"] = fire
	for p in map.props:
		if p["kind"] == "chest":
			var n := _node(stands, Ink.mat("stand"), func(q): put(q, "st_chest%d" % (1 if int(p["state"]) == 0 else 2)))
			_chests.append([p, n, 0, Vector2(p["x"], p["y"]), 0])
	for c in _chests:
		for i in _n:
			if holds(i, c[3], 0.0, false):
				c[4] = i
	_bits_n = Node2D.new()
	_bits_n.draw.connect(_draw_bits)
	place.add_child(_bits_n)
	_birds_n = Node2D.new()
	_birds_n.draw.connect(_draw_birds)
	place.add_child(_birds_n)
	_move()
	_fetch()
	_mist(0.0)
	Ink.colour(true)
	_show()


## (main.gd, once the monsters are made) Each to its back; those that come later put away till then.
func people() -> void:
	monsters.carried = self
	for m in monsters.list:
		var w = who.get(str(m.id))
		if w == null:
			continue
		m.set_meta("b", int(w[0]))
		var F = Folk.of(w[3])
		F.S = self
		F.n = m.id
		F.idx = int(w[4])
		F.post = w[5]
		F.next = Vector2(w[6], w[7])
		if w[8] != 0.0 or w[9] != 0.0:
			F.tied = Vector2(w[8], w[9])
		m.h2 = F
		F.begin(m)
		_folk.append(m)
		if int(w[1]) > 0:
			_waiting[m] = {"b": int(w[0]), "wave": int(w[1]), "how": w[2], "at": m.world}
			_away(m)
	_muster()


## WHO IS THERE AT ALL: the monsters' keeper is given those of the back he is on and of its neighbours; the rest stand out of its list, so that
## near four hundred cost no more than forty. What is left two backs behind is let go of if dead.
var _folk: Array = []

func _muster() -> void:
	var list: Array = []
	for m in monsters.list:
		if is_instance_valid(m) and not m.has_meta("folk"):
			list.append(m)
	for m in _folk.duplicate():
		if not is_instance_valid(m):
			_folk.erase(m)
			continue
		m.set_meta("folk", true)
		var d: int = row(m.get_meta("b", 0)) - row(on)
		if d < -1 and m.dead:
			_folk.erase(m)
			m.queue_free()
			continue
		if absi(d) <= 1 and not _waiting.has(m):
			list.append(m)
			m.set_meta("row_hidden", false)
			m.visible = true
		else:
			m.visible = false
			if m.has_meta("set"):
				m.world -= _had.get(m.get_meta("b"), Vector2.ZERO)
				m.remove_meta("set")
	monsters.list.assign(list)


## (out of the list, it is not carried: it is brought to where it would be if all touched, and out again as it comes back)
var _had := {}


func _away(m) -> void:
	m.held_in = true
	m.set_meta("row_hidden", true)
	m.visible = false
	m.world = Vector2(2.0 + m.id % 7, 2.0 + int(m.id / 7.0) % 7)


# --- the forest behind, on the screen's own layer ---

func _lay_far(place: Node2D) -> void:
	_far = CanvasLayer.new()
	_far.layer = -5
	place.add_child(_far)
	_far_n.append(_node(_far, Ink.mat("far"), _draw_sky))
	_far_n.append(_node(_far, Ink.mat("herd"), _draw_herd))
	_far_n.append(_node(_far, Ink.mat("far"), _draw_strips))
	_far_n.append(_node(_far, Ink.mat("trunk"), _draw_trunks))


func _low() -> float:
	return _cam_at.y - (_home[_n - 1].y - look_up)


func _horizon() -> float:
	return 118.0 - _low() * 0.30


func _wrap(go: float) -> float:
	return fposmod(_cam_at.x * go - _walked * go, float(P["period"]))


func _draw_sky(n: Node2D) -> void:
	var h := _horizon()
	if h < -80.0:
		return
	var w := get_viewport_rect().size.x
	var x := -60.0
	while x < w:
		put(n, "sky", Vector2(x, h + 2.0))
		x += 1400.0
	x = -_wrap(0.10)
	while x < w:
		put(n, "strip_0", Vector2(x, h))
		x += float(P["period"])


func _draw_herd(n: Node2D) -> void:
	var h := _horizon()
	if h < -120.0:
		return
	for q in [[1150.0, -24.0, 4.0], [690.0, -19.0, 9.0], [205.0, -13.0, 0.0]]:
		var x: float = q[0] - (_cam_at.x - _home[_n - 1].x) * 0.12 + 7.0 * sin(t * 0.21 + q[2])
		put(n, "far_%d" % (int(t * 24.0 / STRIDE_T + q[2]) % 24), Vector2(x, h + q[1]))


func _draw_strips(n: Node2D) -> void:
	var h := _horizon()
	var low := _low()
	var size := get_viewport_rect().size
	# (past the sixth the nearest again and again, further down: he looks into the deep; none is laid that is not seen)
	var base: float = h + float(P["depth"][6]["down"]) - low * 0.18
	var from := maxi(1, int((-215.0 - base) / 74.0) + 6)
	for j in range(from, from + 18):
		var i := j if j < 7 else 4 + (j % 3)
		var D: Dictionary = P["depth"][mini(j, 6)]
		var y := roundf(h + float(D["down"]) - low * 0.18 * minf(1.0, j / 6.0) + maxf(0.0, j - 6.0) * 74.0)
		if y > size.y + 70.0:
			break
		if y < -215.0:
			continue
		var go: float = minf(0.97, float(D["go"]) + 0.008 * maxf(0.0, j - 6.0))
		var x := -_wrap(go) - fposmod(137.0 * j, float(P["period"]))
		while x < size.x:
			if x > -float(P["period"]):
				put(n, "strip_%d" % i, Vector2(roundf(x), y))
			x += float(P["period"])


## The trunks of the deep forest: thick round the first backs, none left by the sixth.
func _draw_trunks(n: Node2D) -> void:
	var many := clampf(1.0 - Ink.light / 5.0, 0.0, 1.0)
	if many <= 0.0:
		return
	var w := get_viewport_rect().size.x
	for far in [1, 0]:
		var go := 0.72 if far == 1 else 0.94
		var every := 330.0 if far == 1 else 520.0
		var s := _cam_at.x * go - _walked * go
		var first := floori((s - 200.0) / every)
		for c in range(first, first + int(w / every) + 3):
			var r := absf(fposmod(sin(c * 12.9898 + far * 78.2) * 43758.5, 1.0))
			if r > many * (0.95 if far == 1 else 0.7):
				continue
			var x := roundf(c * every + r * every * 0.5 - s)
			put(n, "trunk_%d" % ((1 if far == 1 else 0) + 2 * (absi(c) % 2)), Vector2(x, roundf(560.0 - fposmod(_cam_at.y, 9000.0) * 0.04 + 40.0 * r + (0.0 if far == 1 else 60.0))))


# --- the walk ---

## Where a round is at `when`: {what, k (how far through it), g (tiles apart)}.
func _beat(name: String, when: float) -> Dictionary:
	var B: Array = BEATS[name]
	var v := fposmod(when, float(B[0]) + B[1] + B[2] + B[3])
	if v < B[0]:
		return {"what": "apart", "k": v / B[0], "g": WIDE, "long": B[0]}
	v -= B[0]
	if v < B[1]:
		return {"what": "in", "k": v / B[1], "g": WIDE * (1.0 - smoothstep(0.0, 1.0, v / B[1])), "long": B[1]}
	v -= B[1]
	if v < B[2]:
		return {"what": "touch", "k": v / B[2], "g": 0.0, "long": B[2]}
	v -= B[2]
	return {"what": "part", "k": v / B[3], "g": WIDE * smoothstep(0.0, 1.0, v / B[3]), "long": B[3]}


func way_at(e: int, when: float) -> Dictionary:
	var C: Array = CLOCKS[e]
	if C.size() == 1:
		# (the way out of a fork: its way in turned over)
		var w := way_at(C[0], when)
		return {"what": {"apart": "touch", "in": "part", "touch": "apart", "part": "in"}[w["what"]], "k": w["k"], "g": WIDE - float(w["g"]), "long": w["long"]}
	if C[0] == "":
		return {"what": "part" if left else "touch", "k": 0.0, "g": gone / 22.627 if left else 0.0, "long": 1.0}
	return _beat(C[0], when + float(C[1]))


## How long till way `e` touches (0: it does).
func wait_for(e: int) -> float:
	var s := 0.0
	while s < 12.0:
		if way_at(e, u + s)["g"] <= 0.0:
			return s
		s += 0.05
	return s


## A back's own bob, dots: the young one is quick and restless, and rolls.
func _bob(i: int) -> Vector2:
	if P["backs"][i]["id"] == "young":
		return Vector2(6.0 * sin(t * 2.1), 7.0 * sin(t * 4.2 + 0.6) + 2.0 * sin(t * 1.3)) * gait
	var big := 1.25 if P["backs"][i]["id"] == "great" else 1.0
	return Vector2(1.5 * sin(t * TAU / STRIDE_T + i), RISE * big * sin(t * TAU / (STRIDE_T * 0.5 * big) + 0.9 * i)) * gait


var _bobs: Array = []

func _move() -> void:
	for e in gaps.size():
		gaps[e] = way_at(e, u)["g"]
		if gaps[e] < 0.004:
			gaps[e] = 0.0
	X[0] = 0.0
	for i in _n:
		free[i] = 1.0
	for e in gaps.size():
		var a: int = P["ways"][e][0]
		var b: int = P["ways"][e][2]
		if e > 0 or not left:
			X[b] = X[a] + gaps[e]
			free[a] = minf(free[a], gaps[e] / 1.6)
			free[b] = minf(free[b], gaps[e] / 1.6)
	if left:
		# (the cliff is behind, and is of no more account)
		X[0] = 0.0
		X[1] = 0.0
		for e in range(1, gaps.size()):
			X[P["ways"][e][2]] = X[P["ways"][e][0]] + gaps[e]
	# (what two that touch have in common; its own bob comes in as it stands free)
	var all := Vector2(0, RISE * 0.8 * sin(t * TAU / (STRIDE_T * 0.5))) * gait
	_bobs = []
	for i in _n:
		_bobs.append(all + (_bob(i) - all) * smoothstep(0.0, 1.0, free[i]))
	for i in _n:
		var far := (X[i] - X[on]) * -1.0
		var px: Vector2 = Vector2(P["L"][0] * far * 45.255, P["L"][1] * far * 22.627) + _bobs[i] - _bobs[on]
		if i == 0 and left:
			px += Vector2(_gone_x, gone)
		off[i] = Vector2i(px.round())
		off_w[i] = Iso.to_world(Vector2(off[i]))


var _gone_x := 0.0
var _walked := 0.0

func _p(name: String) -> void:
	var n := Time.get_ticks_usec()
	prof[name] = int(prof.get(name, 0)) + n - _pt
	_pt = n


func _process(dt: float) -> void:
	_pt = Time.get_ticks_usec()
	if hero == null or not is_instance_valid(hero) or not hero.is_inside_tree():
		return
	# (which back he is on: it can change only while two touch, when nothing between them is out of its place)
	var now := over(on, hero.world)
	if now != on:
		on = now
		crossings += 1
		_on_t = 0.0
	if on == 1 and not left and absf(on_back(1, hero.world).y) < 5.2:
		_set_off()
	_on_t += dt
	t2 += dt
	t += dt * maxf(gait, 0.02)
	# (in the middle of a leap from one to the other the two do not part: the gaps' clock waits the third of a second it takes)
	var fast: bool = dt > 0.0 and hero.world.distance_to(_hero_was) / dt > LEAPS and hero.world.distance_to(_hero_was) < 4.0
	_leaping = LEAP_HOLD if fast else maxf(0.0, _leaping - dt)
	_hero_was = hero.world
	var by_one := false
	if _leaping > 0.0:
		for e in range(1, gaps.size()):
			by_one = by_one or ((P["ways"][e][0] == on or P["ways"][e][2] == on) and touching(e))
	u += dt * (1.0 if left and not by_one else 0.0)
	_net(dt)
	_called(dt)
	_fly_off(dt)
	if left:
		gait = minf(1.0, gait + dt / 2.6)
		_walked += PACE * gait * dt
		if gone < 900.0:
			gone += dt * (26.0 + 60.0 * gait)
			_gone_x += PACE * 1.6 * gait * dt
	var was := off_w.duplicate()
	if now != on or _mustered != on:
		_mustered = on
		if monsters != null:
			for i in _n:
				_had[i] = was[i]
			_muster()
	_move()
	_p("move")
	if monsters != null:
		_carry(was)
		_p("mons")
		if cargo._objs.is_empty():
			cargo.find()
		cargo.carry(was, off_w, dt)
		_p("cargo")
		_waves(dt)
	_p("waves")
	_who = -1
	_fetch()
	_p("fetch")
	_moments(dt)
	_steps()
	_move_bits(dt)
	_p("bits")
	Ink.set_light(move_toward(Ink.light, float(row(on)), dt * 0.45))
	_mist(dt)
	Ink.colour()
	_p("light")
	_show()
	_p("show")


## A pace no walking has (tiles a second): he is leaping, or thrown; how long after it still counts.
const LEAPS := 8.0
const LEAP_HOLD := 0.12
var _leaping := 0.0
var _hero_was := Vector2.ZERO
var _lost := 0.0
## (for the check: how often the net was needed)
var netted := 0

## THE NET: whatever threw him, he is never left standing on nothing: past a blink of it he is set back on his own back, at its nearest edge.
func _net(dt: float) -> void:
	if _leaping > 0.0 or _fence(hero.world.x, hero.world.y, 0.05) or holds(on, hero.world, 0.0, false):
		_lost = 0.0
		return
	_lost += dt
	if _lost < 0.1:
		return
	var q := on_back(on, hero.world)
	var best := Vector2.INF
	for g in P["backs"][on]["near"] + P["backs"][on]["far"]:
		var w := now_at(on, float(g["f"]), float(g["end"]) - signf(g["end"]) * 1.1)
		if best == Vector2.INF or w.distance_to(hero.world) < best.distance_to(hero.world):
			best = w
	for k in 24:
		var w := now_at(on, lerpf(q.x, 0.0, k / 24.0), lerpf(q.y, 0.3, k / 24.0))
		if holds(on, w, 0.35):
			if w.distance_to(hero.world) < best.distance_to(hero.world):
				best = w
			break
	hero.world = best
	hero.position = Iso.to_screen(best.x, best.y)
	netted += 1
	_lost = 0.0
	landed(best)


## He is on its back: the first beast lifts its head from the ferns and goes, and the fallen tree slides off.
func _set_off() -> void:
	left = true
	sfx.play("colossus_growl", -4.0)
	sfx.play("ledge_crumble", -3.0)
	hero.kick(3.0)
	_flock(1)


var _awake := 0.0

func _carry(was: Array) -> void:
	_awake = awake()
	for m in monsters.list:
		if not is_instance_valid(m) or _waiting.has(m):
			continue
		var i: int = m.get_meta("b", -1)
		if i < 0:
			i = under(m.world)
			m.set_meta("b", i)
			continue
		if off_w[i] != was[i] or not m.has_meta("set"):
			# (laid as they touch: brought to where its back is now)
			m.world += off_w[i] - (was[i] if m.has_meta("set") else Vector2.ZERO)
			m.set_meta("set", true)
			m.position = Iso.to_screen(m.world.x, m.world.y)
		if not m.dead and m.state != "sleep":
			m.set_meta("b", over(i, m.world))


# --- who is awake ---

## He is on back `i`, or stands at the ledge that looks across to it.
func _wakes(i: int) -> bool:
	if i == on:
		return true
	var q := on_back(on, hero.world)
	for side in ["near", "far"]:
		var G: Array = P["backs"][on][side]
		for j in G.size():
			var w: Array = P["ways"][_edge_at["%d %s %d" % [on, side, j]]]
			if (w[2] if side == "far" else w[0]) == i and q.y * signf(G[j]["end"]) > absf(G[j]["end"]) - 3.0 and absf(q.x - float(G[j]["f"])) < float(G[j]["half"]) + 0.8:
				return true
	return false


## (monsters.gd _process) One of them takes its step, on its own back.
func step(m, dt: float) -> void:
	var _t0 := Time.get_ticks_usec()
	_step(m, dt)
	var k: String = "step " + ("wait" if _waiting.has(m) else m.state if not m.dead else "dead")
	prof[k] = int(prof.get(k, 0)) + Time.get_ticks_usec() - _t0


func _step(m, dt: float) -> void:
	if _waiting.has(m):
		return
	_who = m.get_meta("b", on)
	if _climb.has(m):
		_climbs(m, dt)
	elif m.state == "sleep" and not m.dead and (not _wakes(_who) or _awake >= AWAKE or m.world.distance_to(hero.world) > (m.h2.notice() if _who == on else 14.0)):
		m.set_meta("row_hidden", not _near(_who))
		if _near(_who):
			# (it knows nothing of him yet)
			hero.world += FAR_OFF
			m.step(dt, hero)
			hero.world -= FAR_OFF
	else:
		if m.get_meta("row_hidden", false):
			m.set_meta("row_hidden", false)
		m.step(dt, hero)
	_who = -1


func awake() -> float:
	var n := 0.0
	for m in monsters.list:
		if is_instance_valid(m) and not m.dead and not _waiting.has(m) and m.state != "sleep":
			n += m.h2.weight() if not m.h2.get("beaten") else 0.0
	return n


func _waves(dt: float) -> void:
	_wave_t -= dt
	if _wave_t > 0.0 or _waiting.is_empty() or _on_t < 2.0:
		return
	_wave_t = 0.4
	var here := 0
	for m in monsters.list:
		if is_instance_valid(m) and not m.dead and not _waiting.has(m) and m.get_meta("b", -1) == on and m.state != "sleep":
			here += m.h2.weight() if not m.h2.get("beaten") else 0.0
	if here > THIN or awake() >= AWAKE:
		return
	var next := 99
	for m in _waiting.keys():
		if not is_instance_valid(m):
			_waiting.erase(m)
		elif _waiting[m]["b"] == on:
			next = mini(next, _waiting[m]["wave"])
	if next == 99:
		return
	var k := 0
	for m in _waiting.keys():
		var W: Dictionary = _waiting[m]
		if W["b"] != on or W["wave"] != next:
			continue
		_waiting.erase(m)
		monsters.list.append(m)
		m.held_in = false
		m.set_meta("row_hidden", false)
		m.world = W["at"] + off_w[on]
		m.set_meta("set", true)
		m.position = Iso.to_screen(m.world.x, m.world.y)
		_climb[m] = {"t": -0.13 * k, "how": W["how"], "said": false}
		k += 1
	_wave_t = 3.0
	sfx.play("bug_aggro", -5.0)


## Over the edge, out of the hide, or down out of the air: then it is after him.
func _climbs(m, dt: float) -> void:
	var c: Dictionary = _climb[m]
	c["t"] += dt
	var k := clampf(float(c["t"]) / 0.65, 0.0, 1.0)
	m.set_meta("row_hidden", k <= 0.0)
	if k <= 0.0:
		return
	var face: Vector2 = (hero.world - m.world).normalized()
	m.face = face
	m._place()
	match c["how"]:
		"climb":
			m._lift += roundf(lerpf(-46.0, 0.0, k) + 20.0 * sin(k * PI))
		"pop":
			m._lift += roundf(34.0 * sin(k * PI) - 10.0 * (1.0 - k))
		_:
			m._lift += roundf(190.0 * (1.0 - k) * (1.0 - k))
	if not c["said"]:
		c["said"] = true
		var p: Vector2 = Iso.to_screen(m.world.x, m.world.y)
		for i in 5:
			_bits.append({"p": p + Vector2(randf_range(-12, 12), 4), "z": 2.0, "v": Vector2(randf_range(-60, 60), randf_range(-10, 30)), "up": randf_range(60, 170), "c": ([Color("#7a2436"), Color("#c06050")] if c["how"] == "pop" else [Color("#2a6b45"), Color("#80a044")])[i % 2], "s": 2 + i % 3, "t": 0.0, "fall": c["how"] == "climb"})
	m._show()
	m.queue_redraw()
	if k >= 1.0:
		_climb.erase(m)
		m.state = "chase"
		landed(m.world, 3)


func landed(w: Vector2, n := 8) -> void:
	var p := Iso.to_screen(w.x, w.y)
	for i in n:
		_bits.append({"p": p, "z": 1.0, "v": Vector2(randf_range(-70, 70), randf_range(-24, 24)), "up": randf_range(30, 90), "c": [Color("#ab8156"), Color("#4d8543")][i % 2], "s": 2 + i % 2, "t": 0.0, "fall": false})


# --- they live ---

func _turned() -> int:
	if _look_t < 0.0:
		return 0
	var k := smoothstep(0.0, 2.4, _look_t) if _look_t < 6.5 else 1.0 - smoothstep(6.5, 9.0, _look_t)
	return int(roundf(k * (int(P["turns"]) - 1)))


func _moments(dt: float) -> void:
	var id: String = P["backs"][on]["id"]
	if id == "shroom" and _look_t < 0.0 and _on_t > 0.6:
		_look_t = 0.0
		sfx.play("dragon_breath", -14.0)
	if _look_t >= 0.0:
		_look_t += dt
	# (THE ONE WITH THE WOUND shakes itself like a dog: the small ones on it lose their feet; birds go up)
	if id == "wound" and _shake_t < 0.0 and _on_t > 9.0:
		_shake_t = 0.0
		sfx.play("colossus_growl", 0.0)
	if _shake_t >= 0.0 and _shake_t < 90.0:
		var before := _shake_t
		_shake_t += dt
		if before < 0.9 and _shake_t >= 0.9:
			sfx.play("slab_quake", 0.0)
			_flock(6)
			for m in monsters.list:
				if is_instance_valid(m) and not m.dead and m.get_meta("b", -1) == 6 and not _waiting.has(m) and not _climb.has(m) and m.state != "sleep":
					m.stun_for(1.6)
		if _shake_t > 0.9 and _shake_t < 2.1 and randf() < 0.6:
			_leaf_fall(6)
	# (AND ONE LOWS, far down in its chest; another answers from over the forest)
	if id == "village" or id == "ribs":
		if _low_t < 0.0 and _on_t > 5.0:
			_low_t = 0.0
			sfx.play("colossus_call" if not sfx._takes_of("colossus_call").is_empty() else "colossus_growl", -1.0)
	if _low_t >= 0.0:
		var b := _low_t
		_low_t += dt
		if b < 3.2 and _low_t >= 3.2:
			sfx.play("colossus_growl", -15.0)
	# THE END: along the road to its neck; past it hangs the mouth
	if id == "great" and not done and on_back(on, hero.world).x > 22.4:
		done = true
		sfx.play("colossus_growl", -2.0)
		if main != null and main.has_method("herd_end"):
			main.herd_end()


## How much mist lies between him and each back: none on his own, more the further on; a breath of it over what is behind.
const HAZE := {-2: 0.16, -1: 0.05, 0: 0.0, 1: 0.2, 2: 0.42, 3: 0.55}
var _hz := {}

func _mist(dt: float) -> void:
	for i in _n:
		var d := clampi(row(i) - row(on), -2, 3)
		var to: float = HAZE[d] * lerpf(1.0, 0.62, clampf(Ink.light / 7.0, 0.0, 1.0))
		_hz[i] = move_toward(_hz.get(i, to), to, dt * 0.16)
		Ink.set_haze("back%d" % i, _hz[i])
		Ink.set_haze("stand|%d" % i, _hz[i])
		if P["backs"][i]["turner"]:
			Ink.set_haze("turn", _hz[i])
		for k in Folk.KINDS:
			Ink.set_haze("folk_%s|%d" % [k, i], _hz[i] * 0.8)
		for k in ["herderb", "herderc"]:
			Ink.set_haze("folk_%s|%d" % [k, i], _hz[i] * 0.8)


func shaken() -> Vector2:
	if _call_t > SLIDES and _call_t < SLIDES + 1.0:
		var c := sin((_call_t - SLIDES) * PI)
		return Vector2(roundf(10.0 * c * sin(_call_t * 33.0)), roundf(4.0 * c * sin(_call_t * 49.0)))
	if _shake_t < 0.9 or _shake_t > 2.1:
		return Vector2.ZERO
	var k := sin((_shake_t - 0.9) / 1.2 * PI)
	return Vector2(roundf(9.0 * k * sin(_shake_t * 31.0)), roundf(3.0 * k * sin(_shake_t * 47.0)))


# --- shown ---

func _fetch() -> void:
	# (what lies three backs behind is let go of; what comes two on is read beside the game)
	for i in _n:
		var d := row(i) - row(on)
		var name := "back%d" % i
		if d >= 0 and d <= 3:
			Ink.ask(name)
		elif d <= -3 or (i == 0 and gone >= 900.0):
			Ink.drop(name)
		if P["backs"][i]["turner"]:
			if d >= 0 and d <= 2 or d == -1:
				Ink.ask("turn")
			elif d < -1:
				Ink.drop("turn")
	if row(on) >= 5:
		Ink.drop("trunk")
	for k in ["louse", "hornet", "crab", "herder"]:
		Ink.ask("folk_" + k)
	# (the calf's, the largest: from two backs before it until it is out of sight)
	var calf := row(on) >= 4 and _folk.any(func(m): return is_instance_valid(m) and m.h2.kind == "calf")
	if row(on) >= 4:
		for j in int(Folk.info("calf")["sheets"]):
			if calf:
				Ink.ask(Folk.sheet_of("calf", j))
			else:
				Ink.drop(Folk.sheet_of("calf", j))
	for n in ["herd", "leg", "stand", "far"]:
		if n != "herd" or row(on) >= 5:
			Ink.ask(n)


func _show() -> void:
	var me: Vector2 = Iso.to_screen(hero.world.x, hero.world.y) if hero != null else _home[0]
	var want := me - Vector2(0, look_up)
	_cam_at = want
	if hero != null and hero._cam != null:
		var shake: Vector2 = hero._cam.offset - Vector2(0, -24) - hero.lean
		hero._cam.offset = (want + _bobs[on] + shaken() + (shake if shake.length() < 40.0 else Vector2.ZERO)).round() - hero.position
	for L in _layers:
		var i: int = L["i"]
		var seen := _near(i)
		var p := _home[i] + Vector2(off[i])
		for k in ["legs", "head", "body"]:
			if L.has(k):
				var n: Node2D = L[k]
				n.visible = seen
				if seen:
					n.position = p
					if k != "body":
						n.queue_redraw()
		if not seen:
			continue
		if i > 0:
			var h := PackedVector3Array()
			for q in 3:
				var lg: Array = P["backs"][i]["legs"][q]
				var c := _place_on(lg[0], float(lg[1]) + 0.2, -1.9)
				h.append(Vector3(c.x, c.y, roundf(WORK * gait * sin((t / STRIDE_T + [0.0, 0.36, 0.7][q] + i * 0.23) * TAU))))
			(L["body"] as Node2D).material.set_shader_parameter("haunch", h)
	for T in _things:
		var n: Node2D = T["n"]
		n.visible = _near(T["i"])
		if not n.visible:
			continue
		n.position = T["at"] + Vector2(off[T["i"]])
		if T["soft"]:
			var v: float = t + 0.9 * T["i"] - 0.55 - 0.04 * float(T["f"])
			var s := shaken().x if T["i"] == on else 0.0
			n.material.set_shader_parameter("lean", (7.0 * sin(v * TAU / (STRIDE_T * 0.5)) + 2.0 * sin(v * 0.9)) * T["tall"] * maxf(gait, 0.2) + s)
			n.material.set_shader_parameter("shiver", 0.7 + absf(s) * 0.4)
			if T["low"] and (lie > 0.0 or n.scale.y < 1.0):
				# (the ferns lie down before the calf)
				var flat := lie if T["i"] == on else 0.0
				n.scale.y = 1.0 - 0.5 * flat
				if flat > 0.0:
					n.material.set_shader_parameter("lean", 230.0 * flat * lie_way)
		if T.has("fire"):
			(T["fire"] as Node2D).queue_redraw()
	for c in _chests:
		var p: Dictionary = c[0]
		# (with its back)
		p["x"] = c[3].x + off_w[c[4]].x
		p["y"] = c[3].y + off_w[c[4]].y
		(c[1] as Node2D).visible = _near(c[4])
		(c[1] as Node2D).position = Iso.to_screen(p["x"], p["y"]).round()
		if c[2] != p["state"]:
			c[2] = p["state"]
			(c[1] as Node2D).queue_redraw()
	for n in _far_n:
		n.queue_redraw()
	_bits_n.queue_redraw()
	_birds_n.queue_redraw()


## A place of a back on its own picture.
func _place_on(f: float, l: float, up: float) -> Vector2:
	var k: float = P["k"]
	return Vector2((P["F"][0] * f + P["L"][0] * l) * k * 45.255, (P["F"][1] * f + P["L"][1] * l) * k * 22.627 - up * k * 39.192)


func _draw_legs(n: Node2D, i: int) -> void:
	var N := int(P["stride"])
	var pace := 1.5 if P["backs"][i]["id"] == "young" else 1.0
	for e in [2, 1]:
		for q in 3:
			var lg: Array = P["backs"][i]["legs"][q]
			var ph := fposmod(t * pace / STRIDE_T + [0.0, 0.36, 0.7][q] + (0.5 if e == 1 else 0.0) + i * 0.23, 1.0)
			put(n, "leg_%d" % (int(ph * N) % N), _place_on(lg[0], float(lg[e]) * 0.8, -2.6), Color.WHITE if e == 1 else Color(0.5, 0.62, 0.7))


## The village's fire, still warm: torn tongues, no two alike, gone in frames.
func _draw_fire(n: Node2D) -> void:
	var T := [Color("#7a2a2c"), Color("#c8542c"), Color("#f09a3c"), Color("#ffe49a")]
	var s := int(t * 11.0)
	for i in 7:
		var r := fposmod(sin((s + i * 7) * 12.9898 + i * 3.1) * 43758.5, 1.0)
		var x := roundf((i - 3) * 3.6 + r * 3.0)
		var high := roundf((22.0 - absf(i - 3.0) * 4.6) * (0.45 + 0.8 * r))
		var lean := roundf(3.0 * sin(t * 3.0 + i))
		for y in range(0, int(high), 2):
			var k := y / high
			var w := maxf(1.0, roundf((1.0 - k) * (4.0 - 2.0 * k)))
			n.draw_rect(Rect2(x + roundf(lean * k * k) - w, -8.0 - y, w * 2.0, 2.0), T[clampi(int(3.4 - k * 3.6 - absf(i - 3.0) * 0.35), 0, 3)])
	for i in 4:
		var k := fposmod(t * 0.6 + i * 0.27, 1.0)
		n.draw_rect(Rect2(roundf(7.0 * sin(t * 2.0 + i * 2.0)), roundf(-20.0 - 46.0 * k), 2, 2), Color("#f09a3c") if k < 0.6 else Color("#7a2a2c"))


# --- what is heard and what flies ---

func _steps() -> void:
	var s := int(t / (STRIDE_T * 0.25))
	if s != _was_step:
		_was_step = s
		if gait > 0.3:
			sfx.play("slab_quake" if s % 2 == 0 else "colossus_water_slam", -13.0 if s % 2 == 0 else -21.0)
		if s % 5 == 2:
			sfx.play("breeze", -9.0)
	for e in range(1, gaps.size()):
		var a: int = P["ways"][e][0]
		var b: int = P["ways"][e][2]
		if a != on and b != on:
			continue
		var w := way_at(e, u)
		var brief: bool = CLOCKS[e].size() > 1 and str(CLOCKS[e][0]).ends_with("moment")
		if w["what"] != _phase_was[e]:
			_phase_was[e] = w["what"]
			match w["what"]:
				"touch":
					sfx.play("golem_boulder", -4.0)
					if randf() < 0.4:
						sfx.play("colossus_growl", -9.0)
					hero.kick(2.2)
					_rub(e, 34, 1.0)
					_flock(b)
				"part":
					sfx.play("colossus_grip", -9.0)
					_rub(e, 14, 0.6)
		# (stones off the ledges as they draw in and as they are about to part; more of them where it touches only for a moment)
		var k: float = w["k"]
		var shut: float = 1.0 - (0.9 / float(w["long"]))
		if (w["what"] == "in" and k > (0.15 if brief else 0.5) and randf() < (0.75 if brief else 0.4)) or (w["what"] == "touch" and k > shut and randf() < 0.6):
			_stone(e)
			if randf() < 0.12:
				sfx.play("ledge_crumble", -10.0)
		if w["what"] == "touch" and randf() < 0.18:
			_rub(e, 2, 0.35)


## The line where way `e` touches, on the picture: `x` along it.
func _line(e: int, x: float) -> Vector2:
	var W: Array = P["ways"][e]
	var g: Dictionary = P["backs"][W[0]]["far"][W[1]]
	var w := now_at(W[0], float(g["f"]) + x * float(g["half"]), float(g["end"]) + 0.45)
	return Iso.to_screen(w.x, w.y)


func _rub(e: int, n: int, k: float) -> void:
	for i in n:
		_bits.append({"p": _line(e, randf_range(-1.1, 1.1)), "z": randf_range(-4, 6), "v": Vector2(randf_range(-80, 80), randf_range(-26, 26)) * k, "up": randf_range(50, 230) * k, "c": [Color("#15504a"), Color("#4d8543"), Color("#80a044"), Color("#383a56"), Color("#968a80"), Color("#654548")][randi() % 6], "s": 2 + randi() % 4, "t": 0.0, "fall": i % 3 == 0})


func _stone(e: int) -> void:
	var W: Array = P["ways"][e]
	var g: Dictionary = P["backs"][W[2]]["near"][W[3]]
	var w := now_at(W[2], float(g["f"]) + randf_range(-0.9, 0.9) * float(g["half"]), float(g["end"]) - 0.1)
	_bits.append({"p": Iso.to_screen(w.x, w.y), "z": 0.0, "v": Vector2(randf_range(-16, 16), randf_range(4, 16)), "up": randf_range(10, 50), "c": [Color("#ab8156"), Color("#968a80"), Color("#654548")][randi() % 3], "s": 3 + randi() % 5, "t": 0.0, "fall": true})


func _leaf_fall(i: int) -> void:
	var w := now_at(i, randf_range(-11, 11), randf_range(-5, 5))
	_bits.append({"p": Iso.to_screen(w.x, w.y), "z": randf_range(20, 90), "v": Vector2(randf_range(-90, 90), randf_range(-30, 30)), "up": randf_range(20, 140), "c": [Color("#4d8543"), Color("#80a044"), Color("#a27e5a")][randi() % 3], "s": 2 + randi() % 3, "t": 0.0, "fall": false})


func _flock(i: int) -> void:
	var any := false
	for T in _things:
		if not T["birds"] or T["i"] != i or _birds.size() > 60:
			continue
		any = true
		for j in 7:
			_birds.append({"p": (T["n"] as Node2D).position + Vector2(randf_range(-40, 40), randf_range(-130, -70)), "v": Vector2(randf_range(60, 190), randf_range(-120, -50)), "t": -randf() * 0.5, "b": randf() * 9.0, "big": 3 + randi() % 3})
	if any:
		sfx.play("f11_pigeons", -7.0)


func _move_bits(dt: float) -> void:
	for b in _bits:
		b["t"] += dt
		if b["fall"]:
			# (past the edge, down into the gap, going by with the forest)
			b["p"] += b["v"] * dt + Vector2(PACE * 0.4 * dt, 0)
			b["up"] -= 420.0 * dt
			b["z"] += b["up"] * dt
		elif b["z"] > 0.0 or b["up"] > 0.0:
			b["p"] += b["v"] * dt
			b["up"] -= 640.0 * dt
			b["z"] = maxf(0.0, b["z"] + b["up"] * dt)
	_bits = _bits.filter(func(b): return b["t"] < (0.95 if b["fall"] else 1.3))
	for b in _birds:
		b["t"] += dt
		if b["t"] > 0.0:
			b["v"] += Vector2(30, -14) * dt
			b["p"] += b["v"] * dt
	_birds = _birds.filter(func(b): return b["t"] < 5.0)


func _draw_bits() -> void:
	for b in _bits:
		var s: float = b["s"]
		var p: Vector2 = (b["p"] - Vector2(0, b["z"]) - Vector2(s, s) * 0.5).round()
		_bits_n.draw_rect(Rect2(p, Vector2(s, s)), b["c"])
		_bits_n.draw_rect(Rect2(p, Vector2(s, 1)), (b["c"] as Color).lightened(0.25))


func _draw_birds() -> void:
	for b in _birds:
		if b["t"] < 0.0:
			continue
		var p: Vector2 = (b["p"] as Vector2).round()
		var up := roundf(2.6 * sin(b["b"] + b["t"] * 17.0))
		var n: int = b["big"]
		for k in range(-n, n + 1):
			var y := roundf(-absf(k) / n * up * 1.6)
			_birds_n.draw_rect(Rect2(p + Vector2(k, y), Vector2(1, 2 if absi(k) < 2 else 1)), Color("#fff0c8") if k < 1 else Color("#c9b9a0"))


# --- what those who live here ask of the floor (folk_*.gd) ---

## May `m` strike now, its blow falling `secs` from now? At most `most` at him at a time, and never two in the same third of a second.
func turn(m, secs: float, most := 2) -> bool:
	_turns = _turns.filter(func(q): return q[1] > t2 and is_instance_valid(q[0]) and not q[0].dead)
	if _turns.size() >= most:
		return false
	for q in _turns:
		if absf(q[1] - t2 - secs) < 0.3:
			return false
	_turns.append([m, t2 + secs])
	return true


## A herder may go in to him if fewer than three of them are nearer (one who is in has a little start on one who waits).
func may_close(m) -> bool:
	var mine: float = m.world.distance_to(hero.world) - (0.8 if m.h2._may else 0.0)
	var nearer := 0
	for o in monsters.list:
		if is_instance_valid(o) and o != m and not o.dead and o.state != "sleep" and not _waiting.has(o) and o.h2.kind == "herder" and o.world.distance_to(hero.world) - (0.8 if o.h2._may else 0.0) < mine:
			nearer += 1
	return nearer < 3


## A body thrown, `by` tiles in `secs`, in a low arc.
func flung(m, by: Vector2, secs: float) -> void:
	_flung.append([m, by, secs, 0.0])


func _fly_off(dt: float) -> void:
	for q in _flung:
		var m = q[0]
		if not is_instance_valid(m):
			q[3] = 9.0
			continue
		q[3] += dt
		var k := minf(1.0, float(q[3]) / float(q[2]))
		m.world = map.slide(m.world, 0.05, (q[1] as Vector2) * dt / float(q[2]))
		m.position = Iso.to_screen(m.world.x, m.world.y)
		m.h2.high = roundf(15.0 * sin(k * PI))
	_flung = _flung.filter(func(q): return q[3] < q[2])


func leaves(w: Vector2, n: int) -> void:
	var p := Iso.to_screen(w.x, w.y)
	for i in n:
		_bits.append({"p": p + Vector2(randf_range(-16, 16), randf_range(-6, 6)), "z": randf_range(8, 34), "v": Vector2(randf_range(-80, 80), randf_range(-26, 26)), "up": randf_range(30, 150), "c": [Color("#2a6b45"), Color("#80a044"), Color("#4d8543"), Color("#15504a")][i % 4], "s": 2 + i % 3, "t": 0.0, "fall": false})


## Earth and moss thrown up at `w`, the way `d`.
func kicked_up(w: Vector2, d: Vector2, n: int) -> void:
	var p := Iso.to_screen(w.x, w.y)
	var s := Iso.to_screen(d.x, d.y).normalized()
	for i in n:
		_bits.append({"p": p + Vector2(randf_range(-20, 20), randf_range(-9, 9)), "z": 2.0, "v": s * randf_range(40, 170) + Vector2(randf_range(-40, 40), randf_range(-16, 16)), "up": randf_range(60, 210), "c": [Color("#654548"), Color("#ab8156"), Color("#4d8543"), Color("#452e42")][i % 4], "s": 2 + i % 4, "t": 0.0, "fall": false})


## The way to the nearer long edge of the back he is on.
func edge_way(w: Vector2) -> Vector2:
	var e := 1.0 if on_back(on, w).y >= 0.0 else -1.0
	return (now_at(on, 0.0, e) - now_at(on, 0.0, 0.0)).normalized()


## (one alone does not call, nor while the back shakes of itself)
func can_call(m) -> bool:
	if _call_t >= 0.0 or (_shake_t >= 0.0 and _shake_t < 3.0) or P["backs"][on]["id"] == "ribs":
		return false
	for o in monsters.list:
		if is_instance_valid(o) and o != m and not o.dead and o.state != "sleep" and not _waiting.has(o) and o.world.distance_to(m.world) < 9.0:
			return true
	return false


## THE SHELL SOUNDS: a rumble under his feet for `SLIDES` seconds, then the back shakes itself; whoever is not hooked in slides to its edge.
const SLIDES := 0.8

func call_shake(_who_) -> void:
	_call_t = 0.0
	caller = null
	sfx.play("colossus_call" if not sfx._takes_of("colossus_call").is_empty() else "colossus_growl", 0.0)


func _called(dt: float) -> void:
	call_cd = maxf(0.0, call_cd - dt)
	if caller != null and (caller.act != "call"):
		caller = null
	if _call_t < 0.0:
		return
	var was := _call_t
	_call_t += dt
	if _call_t < SLIDES:
		if randf() < 0.5:
			_leaf_fall(on)
		hero.kick(0.8)
		return
	if was < SLIDES:
		sfx.play("slab_quake", 1.0)
		_flock(on)
	if _call_t > SLIDES + 1.0:
		_call_t = -1.0
		return
	var by := 3.6 * sin((_call_t - SLIDES) * PI) * dt
	if hero.alive and not hero._act in ["lunge", "roll"]:
		hero.world = map.slide(hero.world, 0.3, edge_way(hero.world) * by)
		if randf() < 0.5:
			landed(hero.world, 1)
	for m in monsters.list:
		if is_instance_valid(m) and not m.dead and m.state != "sleep" and not _waiting.has(m) and not _climb.has(m) and m.get_meta("b", -1) == on and not m.h2.kind in ["herder", "calf", "hornet"]:
			m.world = map.slide(m.world, 0.2, edge_way(m.world) * by)
	if randf() < 0.5:
		_leaf_fall(on)


## (the calf, gone after its mother)
func send_off(m) -> void:
	_folk.erase(m)
	monsters.list.erase(m)
	m.queue_free()
