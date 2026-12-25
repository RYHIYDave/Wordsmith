## WHAT LIES, FLIES AND SHINES IN THE HEADSMAN'S FIGHT (headsman_fight.gd, behind HEADSMAN_FIGHT): the light of his edge and the cloud when it is dead,
## the cuts he leaves, the white line of his leap, the thread of light at the height of a neck, his thrown axe, his baskets, the great gallows
## as it comes down and lies. A node of its own under perils.gd, on the floor; what stands is among the figures (`stands`), sorted with them.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const THINGS := "res://assets/fx/headsman_things"
## (the floor his axe breaks, of the yard's own cobbles: src/art/headsman_cobbles.ts, with the slam of his vault: headsman_anew.gd `_pic`)
const Floor := preload("res://scripts/headsman_anew.gd")
const WHITE := Color("#fffdf6")
const PINK := Color("#ff4f8a")
const DEEP := Color("#0a0a20")
const STONES := ["#46566e", "#6c8294", "#93a7ae"]
const WOODS := ["#47253a", "#90644c", "#b48a68", "#d6b68e"]
## (his old gallows' wood in the yard's light, darkest first)
const OLD := ["#22162e", "#3c2136", "#5e3d40", "#7c5848", "#9a785c"]
const NEARER := 0.9
const TALL := 39.2        # a tile's height, screen dots

static var _pics = null
static var _tex: Texture2D = null

var boss
var h2
var room := Rect2()
var place = null          # his yard made solid (yard_anew.gd), or null: today's
var clock := 0.0
var scaffold := Vector2.ZERO
var block_at := Vector2.ZERO
var baskets: Array = []
var woods: Array = []     # Rect2
var beams: Array = []     # [from, to] on the floor, once the gallows lies
var post := Vector2.ZERO
var post_stand := Vector2.ZERO
var has_gallows := false
var gallows_x := 0.0
var gallows_y := 0.0
## (its half length; how high it is cut through; how long what falls is above the cut; how far it slides out as it lands. In today's yard as they were)
var g_half := 3.4
var g_cut := 2.75
var g_long := 3.45
var g_slide := 1.85
var g_foot := 1.7
var g_ropes := [-2.1, 0.0, 2.1]
var _depths: Array = []
## WHAT HAS FALLEN LIES AT MOST FOUR SECONDS: from LIES on it breaks up from its ends inward, piece after piece, and is dust by GONE.
const LIES := 3.0
const GONE := 0.9
## His axe when it is not in his hands: {} or {how: "round", "past", "stuck", "lies", at, t}.
var axe := {}

var _cuts: Array = []
var _line := {}
var _thread := 0.0
var _hits: Array = []
var _bits: Array = []
var _fell := -1.0         # how far the gallows has come down (seconds), -1 standing
var _pulse := 0.0
var _shut := 0.0
var _posts: Array = []    # what stands in the yard, for the thread of light: [x, y, z, half breadth]
var _own: Array = []      # nodes of mine among the figures
var _air: Node2D
var _shine: Node2D
var _deck: Node2D
var _axe_node: Node2D
var _timbers: Array = []
var _hidden: Array = []
## (a rent in the clouds: {at, t, secs}; {} none)
var _rent := {}
var _over := false
## (dead up high: his way down, {from, to, up, t}; {} he is down)
var falls := {}


# --- laid --------------------------------------------------------------------------------------------------------------------------------------------------

func lay(r: Rect2) -> void:
	room = r
	var P := get_parent()
	for c in P.get_children():
		if c != self and c is Node2D and c.has_method("fell_gallows"):
			c.queue_free()
	if _pics == null:
		_pics = JSON.parse_string(FileAccess.get_file_as_string(THINGS + ".json"))
	_tex = load(THINGS + ".png")
	Floor.keeper = weakref(self)
	var M = boss.mgr.main
	place = M.prison_anew if M != null else null
	if place != null and not place.has_method("yard_things"):
		place = null
	var T: Dictionary = place.yard_things() if place != null else {}
	scaffold = T.get("scaffold", _look_at("the scaffold", room.position + Vector2(6.5, 5.4)))
	var lg: Vector2 = T.get("long gallows", _look_at("the long gallows", room.position + Vector2(10.5, 1.0)))
	var Y = T.get("yard")
	block_at = scaffold + Vector2(0.3, 0.85)
	woods = [Rect2(scaffold - Vector2(1.7, 1.6), Vector2(3.4, 3.2)), Rect2(lg - Vector2(1.9, 0.8), Vector2(3.8, 1.6))]
	post = lg + (Vector2(-1.55, 0.0) if lg.x > room.get_center().x else Vector2(1.55, 0.0))
	has_gallows = place != null and T.get("hung", 0) > 0
	gallows_x = room.position.x - 1.5
	gallows_y = room.position.y + 8.8
	if Y != null:
		_lay_wide(T, Y)
	else:
		post_stand = h2._floor_near(boss, post + Vector2(0.0, 2.0))
		_set_baskets()
	# (the rail between the yard and the west, a post of stone every other tile; his scaffold's, the long gallows', the great one's)
	for i in 0 if Y != null else 7:
		_posts.append([room.position.x - 0.4, room.position.y + 0.5 + 2.0 * i + (1.0 if i < 6 else 0.0), 1.15, 9.0])
	for s in [] if Y != null else [Vector2(-1.63, -1.53), Vector2(1.63, -1.53), Vector2(-1.63, 1.53), Vector2(1.63, 1.53)]:
		_posts.append([scaffold.x + s.x, scaffold.y + s.y, 1.12, 4.0])
	for s in [] if Y != null else [-1.55, 1.55]:
		_posts.append([lg.x + s, lg.y, 1.5, 5.0])
	if has_gallows and Y == null:
		for s in [-3.4, 3.4]:
			_posts.append([gallows_x, gallows_y + s, 2.72, 12.0])
	_shine = _among(func() -> void: _draw_shine(), 51, Glow.added())
	_air = _among(func() -> void: _draw_air(), 50)
	_deck = _among(func() -> void: _draw_deck())
	_axe_node = _among(func() -> void: _draw_axe())
	for b in baskets:
		var n: Node2D = _among(Callable())
		n.position = Iso.to_screen(b["at"].x, b["at"].y)
		n.draw.connect(_draw_basket.bind(n, b))
		b["node"] = n
	if has_gallows:
		for i in 4:
			var n: Node2D = _among(Callable())
			n.draw.connect(_draw_timber.bind(n, i))
			n.visible = false
			_timbers.append(n)


## THE WIDE YARD (headsman_yard.gd): the wood in it is his scaffold in the far corner and the two posts of his great gallows, all by the far wall; his
## baskets stand in a row under the ropes.
func _lay_wide(T: Dictionary, Y: Dictionary) -> void:
	var o := room.position
	var g: Array = T["gallows"]
	_depths = T["depths"]
	gallows_x = float(g[0])
	gallows_y = float(g[1])
	g_half = float(g[2])
	g_cut = 1.15
	g_long = float(g[3]) - g_cut
	g_slide = 0.55
	g_foot = 0.0
	g_ropes = Y["ropes"]
	block_at = scaffold + Vector2(0.5, 0.55)
	post = Vector2(gallows_x, gallows_y - g_half)
	post_stand = post + Vector2(1.55, 0.9)
	woods = [Rect2(o, Vector2(2.0, 4.9)), Rect2(post - Vector2(0.32, 0.32), Vector2(0.64, 0.64)), Rect2(Vector2(gallows_x - 0.32, gallows_y + g_half - 0.32), Vector2(0.64, 0.64))]
	baskets = []
	for y in Y["baskets"]:
		baskets.append({"at": o + Vector2(0.62, float(y)), "stand": o + Vector2(2.35, float(y)), "tip": 0, "t": -9.0})
	for s in [-g_half, g_half]:
		_posts.append([gallows_x, gallows_y + s, g_cut, 9.0])
	for s in [Vector2(0.92, -0.1), Vector2(0.92, 1.92)]:
		_posts.append([scaffold.x + s.x, scaffold.y + s.y, 1.2, 4.0])
	for s in [-0.62, 0.62]:
		_posts.append([o.x + float(Y["bell"][0]) + s, o.y + float(Y["bell"][1]), 1.15, 5.0])


## (today's yard, not made solid: where its look has a thing)
func _look_at(what: String, dflt: Vector2) -> Vector2:
	var M = boss.mgr.main
	if M == null or M.look == null or not (M.look.get("data") is Dictionary):
		return dflt
	for it in M.look.data.get("items", []):
		var fr = it.get("frames")
		if fr is Array and not (fr as Array).is_empty() and str(fr[0]).begins_with(what):
			return Vector2((float(it["x"]) / 16.0 + float(it["y"]) / 8.0) / 2.0, (float(it["y"]) / 8.0 - float(it["x"]) / 16.0) / 2.0)
	return dflt


## A node of mine among the figures (or over them, `z`).
func _among(fn: Callable, z := 0, mat: Material = null) -> Node2D:
	var n := Node2D.new()
	n.z_index = z
	n.material = mat
	if fn.is_valid():
		n.draw.connect(fn)
	n.set_meta("anew", true)
	boss.mgr.stands.add_child(n)
	_own.append(n)
	return n


func _exit_tree() -> void:
	if boss != null and is_instance_valid(boss) and boss.mgr != null and boss.mgr.sfx != null:
		boss.mgr.sfx.mix = {}
	for n in _own:
		if is_instance_valid(n):
			n.queue_free()
	_own.clear()
	for s in _hidden:
		if is_instance_valid(s):
			s.visible = true
	if place != null and is_instance_valid(place):
		place.closed_over = 0.0
		if place.has_method("rent"):
			place.rent(Vector2.ZERO, 0.0)


## Two baskets by his scaffold, each with floor to stand on to kick it.
func _set_baskets() -> void:
	var can := func(p: Vector2) -> bool: return h2._walkable(boss, p) and boss.mgr.clear(p.x, p.y, 0.3) and room.has_point(p)
	var found: Array = []
	for d in [Vector2(2.1, 2.0), Vector2(-2.1, 2.0), Vector2(2.1, -1.9), Vector2(-2.1, -1.9), Vector2(0.4, 2.4), Vector2(2.5, 0.2), Vector2(-2.5, 0.2)]:
		var at: Vector2 = scaffold + d
		if not can.call(at):
			continue
		for a in 8:
			var s := at + Vector2.from_angle(a * TAU / 8.0 + 0.3) * 1.75
			if can.call(s) and can.call(at.lerp(s, 0.5)):
				found.append({"at": at, "stand": s, "tip": 0, "t": -9.0})
				break
	if found.is_empty():
		var p: Vector2 = h2._floor_near(boss, scaffold + Vector2(0, 2.6))
		found.append({"at": p, "stand": h2._floor_near(boss, p + Vector2(0, 1.6)), "tip": 0, "t": -9.0})
	baskets = [found[0]]
	for f in found:
		if (f["at"] as Vector2).distance_to(found[0]["at"]) > 2.8:
			baskets.append(f)
			break


func basket_by(at: Vector2) -> Dictionary:
	for b in baskets:
		if (b["stand"] as Vector2).distance_to(at) < 0.1:
			return b
	return baskets[0]


# --- wood -----------------------------------------------------------------------------------------------------------------------------------------------------

## THE CLOUDS TEAR over a place for so many seconds (yard_anew.gd `rent`): a hard, ragged patch of moon on the stones, the yard round it under the cloud.
func tear(at: Vector2, secs: float) -> void:
	if place == null or not h2.wide or not place.has_method("rent"):
		return
	_rent = {"at": (at + Vector2(0.9, -0.5)).clamp(room.position + Vector2(4.4, 3.2), room.end - Vector2(4.0, 3.4)), "t": 0.0, "secs": secs}


func _tear(dt: float) -> bool:
	if _rent.is_empty() or not is_instance_valid(place):
		return false
	_rent["t"] = float(_rent["t"]) + dt
	var t: float = _rent["t"]
	var k := clampf((t - 0.08) / 0.2, 0.0, 1.0) * clampf((float(_rent["secs"]) + 0.3 - t) / 0.3, 0.0, 1.0)
	place.rent(_rent["at"], k)
	if t > float(_rent["secs"]) + 0.3 or _over:
		place.rent(Vector2.ZERO, 0.0)
		_rent = {}
	return t < float(_rent.get("secs", 0.0))


## Whether there is wood within `by` tiles of `p`: his scaffold, the long gallows' boards, the great gallows where it lies.
func wood_at(p: Vector2, by: float) -> bool:
	return wood_near(p, by) != null


## The wood within `by` tiles of `p`, where an edge would go into it; null: none.
func wood_near(p: Vector2, by: float):
	for r: Rect2 in woods:
		if r.grow(by).has_point(p):
			var q := r.grow(-0.3)
			return p.clamp(q.position, q.end)
	for b in beams:
		var q := Geometry2D.get_closest_point_to_segment(p, b[0], b[1])
		if q.distance_to(p) <= by + 0.2:
			return q
	return null


# --- what he tells it ---------------------------------------------------------------------------------------------------------------------------------------------

func cut(at: Vector2, way: Vector2, white: float, big := 1.0) -> void:
	_cuts.append({"at": at, "way": way, "white": white, "big": big, "t": clock, "seed": randi() % 1000})
	if _cuts.size() > 7:
		_cuts.pop_front()
	queue_redraw()


func slam(at: Vector2, way: Vector2, white: bool, stone: bool) -> void:
	if stone:
		cut(at, way, 1.0 if white else 0.0, 1.7)
	_pulse = 0.5 if white else 0.0


func broken(at: Vector2) -> void:
	_throw(at, 14, ["#fffdf6", "#c8c8de", "#ffc050"], 4.6, 6.0)
	_pulse = 0.9


func whitened() -> void:
	_pulse = 1.0


func splinters(at: Vector2, k := 1.0) -> void:
	_throw(at, int(14 * k), WOODS, 2.6, 5.0, 0.5)


## The dust his boots tear up as he darts, back along the way he goes.
func dust(at: Vector2, way: Vector2) -> void:
	for i in 9:
		if _bits.size() > 70:
			return
		var v := (-way.normalized()).rotated(randf_range(-0.7, 0.7)) * randf_range(0.6, 2.6)
		_bits.append({"p": at, "v": v, "z": 0.05, "vz": randf_range(0.8, 2.6), "t": 0.0, "life": randf_range(0.25, 0.45), "c": Color(STONES[randi() % 3]), "s": randi_range(2, 4)})


func shaken(at: Vector2) -> void:
	_throw(at, 9, ["#c09c84", "#e2cba6", "#7c1230"], 2.6, 4.0, 2.2)


func swept(_at: Vector2) -> void:
	_pulse = 0.7


func line_on(at: Vector2, way: Vector2, dur: float) -> void:
	_line = {"at": at, "way": way, "t": clock, "dur": dur}


func line_move(at: Vector2, way: Vector2) -> void:
	if not _line.is_empty():
		_line["at"] = at
		_line["way"] = way


func line_off() -> void:
	_line = {}


## (WHERE HE WILL STRIKE, SAID BY HIS YARD, room_signs.gd, off: in place of every line drawn)
const Signs := preload("res://scripts/room_signs.gd")
const GRIT: Array[Color] = [Color("#2c3e60"), Color("#7088a0"), Color("#c8d4d8")]
func signs():
	if not Signs.ON or boss == null or not is_instance_valid(boss):
		return null
	var S = Signs.of(boss.mgr.perils, "cobble")
	if S != null:
		S.grit = GRIT
	return S


func _say_signs() -> void:
	var S = signs()
	if S == null:
		return
	# (his cobbles are reckoned before he needs them)
	S._lay()
	var L: Dictionary = h2.LEAP
	if not _line.is_empty():
		# HIS LEAP: his own shade, the axe over its head, flies ahead of him over the stones to where he comes down, and there they give
		var k := clampf((clock - float(_line["t"])) / float(_line["dur"]), 0.0, 1.0)
		var at: Vector2 = _line["at"]
		var way: Vector2 = _line["way"]
		var half: float = float(L["half"]) + float(L["reach"]) * 0.72
		var side: float = float(L["reach"]) + 0.15
		S.stones("leap", {"kind": Signs.BOX, "at": at, "way": way, "size": [-half, half, side], "from": at, "run": [0.0, half]}, k, {"sink": 5.0, "hop": 7.0, "tilt": 5.0, "open": 0.035, "beat": 19.0, "warm": 0.5, "dust": 260.0})
		var spr: Sprite2D = boss._sprite
		if spr != null and spr.texture != null:
			var from: Vector2 = _line.get("from", boss.world)
			_line["from"] = from
			var u := smoothstep(0.0, 0.62, k)
			# (it lies the way he flies, its feet where he comes down)
			var fly := (at - from).normalized() if at.distance_to(from) > 0.5 else way
			var r: Rect2 = spr.region_rect if spr.region_enabled else Rect2(Vector2.ZERO, spr.texture.get_size())
			var foot := (r.size * 0.5 if spr.centered else Vector2.ZERO) - spr.offset
			S.shade_of("leaper", spr.texture, r, foot, from.lerp(at - fly * 1.6, u), fly, lerpf(2.2, 3.9, u), lerpf(1.8, 3.0, u), 0.5 + 0.45 * k, spr.material is ShaderMaterial and spr.material.get_shader_parameter("ink") != null)
	if not axe.is_empty() and axe["how"] == "round":
		# HIS AXE ON ITS ROUND: the stones it is about to pass over tremble ahead of it, and its shade runs under it
		var t: float = axe["t"]
		for i in 3:
			var p := _round(t + 0.16 * (i + 1))
			if room.grow(0.4).has_point(p):
				S.stones("axe %d" % i, {"kind": Signs.DISC, "at": p, "size": [h2.AXE["r"]], "from": axe["at"], "run": [0.0, 6.0]}, 0.95 - 0.24 * i, {"sink": 2.0, "hop": 9.0, "tilt": 5.0, "open": 0.035, "beat": 30.0, "warm": 0.6, "dust": 120.0})
		var pic: Array = _pics["spin%d" % posmod(int(t * 34.0), 16)]
		S.shade_of("axe", _tex, Rect2(pic[0], pic[1], pic[2], pic[3]), Vector2(pic[4], float(pic[5])), axe["at"] + Vector2(0.9, 0.9), Vector2(-1, -1).normalized(), 2.0, 2.2, 0.7)
	if _thread > 0.0:
		# "HOLD STILL.": the whole yard before him: a shiver runs out from him through the stones, and what stands in it loses its dust at the height of a neck
		var N: Dictionary = h2.NECK
		var far: float = N["far"]
		S.stones("neck", {"kind": Signs.FAN, "at": boss.world, "way": boss.face.rotated(0.4), "size": [0.5, far, 2.1], "from": boss.world, "run": [0.5, far]}, _thread, {"sink": 0.0, "hop": 6.0, "tilt": 3.0, "open": 0.032, "wave": 2.3, "warm": 0.8, "dust": 300.0})
		for q in _posts:
			var d := Vector2(q[0], q[1]).distance_to(boss.world)
			if randf() < 0.3 * clampf((_thread * 1.5 - d / 13.0) * 5.0, 0.0, 1.0):
				_bits.append({"p": Vector2(q[0], q[1]) + Vector2(randf_range(-0.1, 0.1), randf_range(-0.1, 0.1)), "z": float(q[2]), "v": Vector2.from_angle(randf() * TAU) * 0.5, "vz": randf_range(0.0, 1.2), "t": 0.0, "life": randf_range(0.4, 0.8), "s": randf_range(2.0, 4.0), "c": Color(["#c8c8de", "#8e7a58", "#fffdf6"][randi() % 3])})


func thread(k: float) -> void:
	_thread = k


func let_go_light() -> void:
	_thread = 0.0
	_line = {}


## A blow on him: seen where it lands.
func hit_at(m, from: Vector2) -> void:
	var d := Iso.to_screen(from.x, from.y) - Iso.to_screen(m.world.x, m.world.y)
	d = d.normalized() if d.length() > 1.0 else Vector2(1, 0)
	_hits.append({"off": Vector2(d.x * 15.0, -54.0 + d.y * 8.0) + Vector2(randf_range(-6, 6), randf_range(-10, 10)), "t": clock})


func throw_axe(at: Vector2, r: Rect2, dur: float, face := Vector2.ZERO) -> void:
	var c := r.get_center()
	if h2.wide:
		# (right across to the far side, in one long loop, and home)
		var q := r.grow(-1.3)
		var far := 3.0
		while far < 15.0 and q.has_point(at + face * (far + 0.25)):
			far += 0.25
		var side := Vector2(-face.y, face.x)
		if (at + side * 3.0).distance_to(c) > (at - side * 3.0).distance_to(c):
			side = -side
		axe = {"how": "round", "t": 0.0, "at": at, "from": at, "home": at, "dur": dur, "f": face, "s": side, "far": far, "in": q, "was": []}
		return
	axe = {"how": "round", "t": 0.0, "at": at, "from": at, "home": at, "dur": dur, "c": c, "rx": r.size.x / 2.0 - 1.7, "ry": r.size.y / 2.0 - 1.7, "a": (at - c).angle(), "was": []}


## Where the thrown axe is `t` seconds on: out of his hand to the yard's edge, once round, and home to where his hand is now.
func _round(t: float) -> Vector2:
	var u := clampf(t / float(axe["dur"]), 0.0, 1.0)
	if axe.has("f"):
		var o: Rect2 = axe["in"]
		var g: Vector2 = (axe["from"] as Vector2) + (axe["f"] as Vector2) * float(axe["far"]) * sin(PI * u) + (axe["s"] as Vector2) * 3.0 * sin(TAU * u)
		g = g.clamp(o.position, o.end)
		var j := smoothstep(0.7, 1.0, u)
		g = g.lerp(axe["home"], j)
		return g.lerp(axe["by"], minf(1.0, 4.4 * j * (1.0 - j))) if axe.has("by") else g
	var a: float = float(axe["a"]) + TAU * u
	# (a yard is square: its round is a little so too)
	var d := Vector2(cos(a), sin(a))
	d /= pow(pow(absf(d.x), 3.4) + pow(absf(d.y), 3.4), 1.0 / 3.4)
	var p: Vector2 = axe["c"] + Vector2(d.x * float(axe["rx"]), d.y * float(axe["ry"]))
	p = (axe["from"] as Vector2).lerp(p, smoothstep(0.0, 0.16, u))
	# (and home by way of the hero: headsman_fight.gd `by`)
	var k := smoothstep(0.74, 1.0, u)
	p = p.lerp(axe["home"], k)
	return p.lerp(axe["by"], minf(1.0, 4.4 * k * (1.0 - k))) if axe.has("by") else p


func axe_past() -> void:
	axe = {"how": "past", "t": 0.0, "at": axe["at"], "from": axe["at"], "was": []}


func fell_gallows() -> void:
	_fell = 0.0
	var X := gallows_x - 0.1
	# (the yard's own picture of it goes: its pieces stand at its own depth)
	if place != null:
		if _depths.is_empty():
			_hidden = place.pieces_at(X + gallows_y - 2.0)
		for d in _depths:
			_hidden.append_array(place.pieces_at(d))
		for s in _hidden:
			s.visible = false
		place.no_ropes = true
		# (the yard as it is without it: its shadow gone from the stones, from the boards and the walls)
		for i in 2:
			place._show("fallen%d" % i, 1)
	for n in _timbers:
		n.visible = true


func gallows_down() -> void:
	var x0 := gallows_x + g_slide
	var y0 := gallows_y - g_half
	var y1 := gallows_y + g_half - (NEARER if _depths.is_empty() else 0.0)
	beams = [[Vector2(x0, y0), Vector2(x0 + g_long, y0)], [Vector2(x0, y1), Vector2(x0 + g_long, y1)], [Vector2(x0 + g_long, y0 - 0.6), Vector2(x0 + g_long, y1 + 0.6)]]
	for i in 7:
		_throw(Vector2(x0 + g_long, lerpf(y0, y1, i / 6.0)), 3, WOODS + STONES, 2.4, 3.6)


## He is dead: what flies comes down, the cloud goes.
func over() -> void:
	_over = true
	axe = {}
	let_go_light()


# --- each frame ------------------------------------------------------------------------------------------------------------------------------------------------------

func _throw(at: Vector2, n: int, cols: Array, out: float, high: float, z := 0.1) -> void:
	for i in n:
		if _bits.size() > 70:
			return
		var a := randf() * TAU
		_bits.append({"p": at, "v": Vector2.from_angle(a) * randf_range(0.3, 1.0) * out, "z": z, "vz": randf_range(0.4, 1.0) * high, "t": 0.0, "life": randf_range(0.35, 0.7), "c": Color(cols[randi() % cols.size()]), "s": randi_range(2, 5)})


func _process(dt: float) -> void:
	if boss == null or not is_instance_valid(boss):
		return
	clock += dt
	if not falls.is_empty():
		falls["t"] = float(falls["t"]) + dt
		var k := clampf(float(falls["t"]) / 0.4, 0.0, 1.0)
		boss.world = (falls["from"] as Vector2).lerp(falls["to"], k)
		h2.up = float(falls["up"]) * (1.0 - k * k) + 14.0 * 4.0 * k * (1.0 - k)
		if k >= 1.0:
			h2.up = 0.0
			falls = {}
			dust(boss.world, Vector2(1, 0))
			dust(boss.world, Vector2(-1, 0))
		# (one who is dead is not set down again by monster.gd)
		boss._place()
	# (the picture stays on his end)
	if _over and boss._dead_for > 6.0 and not boss.mgr.sfx.mix.is_empty():
		boss.mgr.sfx.mix = {}
	if _over and boss._dead_for < (6.5 if h2.wide else 3.6) and boss.mgr != null and boss.mgr.hero != null and is_instance_valid(boss.mgr.hero):
		h2._look_on(boss, boss.mgr.hero, dt)
	_pulse = maxf(0.0, _pulse - dt * 1.8)
	if Signs.ON and not _over:
		_say_signs()
	# (the cloud over a yard without his light)
	var torn := _tear(dt)
	_shut = move_toward(_shut, 1.0 if (h2.dark and not _over) or torn else 0.0, dt * (4.5 if torn else 1.6 if h2.dark else 1.1))
	if place != null and is_instance_valid(place):
		place.closed_over = _shut
	for b in _bits:
		b["t"] += dt
		b["p"] += b["v"] * dt
		b["z"] += b["vz"] * dt
		b["vz"] -= 15.0 * dt
		if b["z"] < 0.0:
			b["z"] = 0.0
			b["vz"] = absf(b["vz"]) * 0.3
			b["v"] *= 0.4
	_bits = _bits.filter(func(b): return b["t"] < b["life"])
	_hits = _hits.filter(func(q): return clock - q["t"] < 0.11)
	_cuts = _cuts.filter(func(q): return clock - q["t"] < 9.0)
	if not axe.is_empty():
		axe["t"] = float(axe["t"]) + dt
		var t: float = axe["t"]
		match axe["how"]:
			"round":
				axe["was"].append(axe["at"])
				if axe["was"].size() > 9:
					axe["was"].pop_front()
				var p := _round(t)
				# (it shaves the stones as it goes along the wall)
				if fposmod(t, 0.16) < dt and t > 0.4 and t < float(axe["dur"]) * 0.76:
					_throw(p, 2, ["#fffdf6", "#ffc050"], 2.0, 3.0, 0.7)
				axe["at"] = p
			"past":
				axe["was"].append(axe["at"])
				axe["at"] = (axe["from"] as Vector2).lerp(post, minf(1.0, t / 0.26))
				if t >= 0.26:
					axe = {"how": "stuck", "t": 0.0, "at": post}
					splinters(post, 1.0)
					h2.snd(boss, "wood")
	if _fell >= 0.0:
		var before := _crumbled()
		_fell += dt
		if _fell < 0.75 or before < 1.0 and _crumbled() > 0.0:
			for n in _timbers:
				n.queue_redraw()
		if before < 1.0 and _crumbled() >= 1.0:
			beams.clear()
	var at := Iso.to_screen(axe["at"].x, axe["at"].y) if not axe.is_empty() else Vector2.ZERO
	_axe_node.visible = not axe.is_empty()
	_axe_node.position = at + (Vector2(0, 5) if not axe.is_empty() and axe["how"] == "stuck" else Vector2.ZERO)
	_axe_node.queue_redraw()
	if not _line.is_empty():
		_deck.position = Vector2(0, (scaffold.x + scaffold.y + 3.6) * Iso.HH)
	_deck.queue_redraw()
	_shine.queue_redraw()
	_air.queue_redraw()
	queue_redraw()


func _px(w: Vector2, z := 0.0) -> Vector2:
	return Iso.to_screen(w.x, w.y) - Vector2(0, z * TALL)


# --- drawn on the floor --------------------------------------------------------------------------------------------------------------------------------------------------

func _draw() -> void:
	for q in _cuts:
		_draw_cut(q)
	if not axe.is_empty() and axe["how"] == "round" and not Signs.ON:
		# (its edge throws its light ahead of it: where it is about to be)
		var t: float = axe["t"]
		var last := _px(_round(t))
		for i in range(1, 13):
			var p := _px(_round(t + i * 0.045))
			var a := 1.0 - i / 13.0
			draw_line(last, p, Color(PINK, 0.4 * a), 9.0)
			draw_line(last, p, Color(WHITE, 0.85 * a), 3.0)
			last = p
	if not axe.is_empty() and axe["how"] == "lies":
		_thing(self, "spin13", _px(axe["at"]))
	if not Signs.ON and not _line.is_empty() and not wood_at(_line["at"], 0.0):
		_draw_line_at(self, 0.0, Vector2.ZERO)


## `p` kept on the yard's floor: no mark of his lies over a wall.
func _in(p: Vector2) -> Vector2:
	return p.clamp(room.position + Vector2(0.15, 0.15), room.end - Vector2(0.85, 0.85))


func _draw_line_at(c: CanvasItem, z: float, o: Vector2) -> void:
	var k := clampf((clock - float(_line["t"])) / 0.18, 0.0, 1.0)
	var far: float = float(h2.LEAP["half"]) * (0.35 + 0.65 * k)
	var w: Vector2 = _line["way"]
	var side := Vector2(-w.y, w.x)
	var beat := 0.86 + 0.14 * sin(clock * 26.0)
	for q in [[0.30, PINK, 0.34], [0.17, PINK, 0.7], [0.10, WHITE, 0.95], [0.045, WHITE, 1.0]]:
		var pts := PackedVector2Array()
		for i in 9:
			var u := i / 4.0 - 1.0
			pts.append(_px(_in(_line["at"] + w * u * far) + side * q[0] * (1.0 - pow(absf(u), 4.0)), z) - o)
		for i in 9:
			var u := 1.0 - i / 4.0
			pts.append(_px(_in(_line["at"] + w * u * far) - side * q[0] * (1.0 - pow(absf(u), 4.0)), z) - o)
		c.draw_colored_polygon(pts, Color(q[1], q[2] * k * beat))


## WHERE HIS AXE HAS BEEN IN THE STONES: a stroke's is one straight gouge across three or four of them; a leap's a trench of them, torn up and lying about; his
## vault's, in his entrance, the whole burst floor. It lies nine seconds, and goes in the last of them.
func _draw_cut(q: Dictionary) -> void:
	var t: float = clock - q["t"]
	var a := clampf((9.0 - t) / 1.2, 0.0, 1.0)
	var at := _px(_in(q["at"]))
	var d := posmod(roundi((q["way"] as Vector2).angle() / (PI / 8.0)), 8)
	var shade: Color = place.under(at) if place != null and place.has_method("under") else Color.WHITE
	if q.has("vault"):
		Floor._pic(self, at / 2.0, "floor", int(t * 20.0), a, shade)
	elif float(q["big"]) > 1.2:
		var i := 0
		while i < 5 and t >= [0.04, 0.085, 0.155, 0.35, 0.7][i]:
			i += 1
		Floor._pic(self, at / 2.0, "leap%d" % d, i, a, shade)
		if t < 0.5:
			Floor._pic(_air, at / 2.0 - _air.global_position / 2.0, "up%d" % d, int(t * 20.0), 1.0, shade)
	else:
		Floor._pic(self, at / 2.0, "cut%d" % d, 0, a, shade)


## (headsman_anew.gd slam) His vault has come down there: the floor is his fight's to keep from now on.
func vaulted(x: float, y: float) -> void:
	_cuts.append({"at": Vector2(x, y), "way": Vector2(1, 0), "white": 0.0, "big": 2.0, "t": clock, "vault": true})
	queue_redraw()


## Where the middle of his edge is on the place now; null: he has no axe in his hands.
func _edge_at():
	if boss.art == null or boss.art.name != h2.DRAWN:
		return null
	var p = h2.point(boss, 0)
	return null if p == null else boss.position + Vector2(0, -boss._lift) + p


# --- drawn over ---------------------------------------------------------------------------------------------------------------------------------------------------------------

## Where his edge's light comes from; null: he has not got it in his hands.
func edge_light():
	return _edge_at() if axe.is_empty() else null


func _draw_shine() -> void:
	var k: float = h2.shine / 8.0
	var e = _edge_at()
	if e != null and k > 0.1 and not boss.dead:
		var r := 26.0 + 14.0 * _pulse
		# (a glint on it, of whole dots)
		var g: Vector2 = (e / 2.0).round() * 2.0
		var l := roundf(r * (0.3 + 0.1 * sin(clock * 9.0)) / 2.0) * 2.0
		var c := Color(0.86, 0.9, 1.0, (0.5 + 0.4 * _pulse) * k)
		_shine.draw_rect(Rect2(g - Vector2(l, 1), Vector2(l * 2.0, 2)), c)
		_shine.draw_rect(Rect2(g - Vector2(1, l), Vector2(2, l * 2.0)), c)
		_shine.draw_rect(Rect2(g - Vector2(2, 2), Vector2(4, 4)), c)
	for q in _hits:
		var u: float = (clock - q["t"]) / 0.11
		var at: Vector2 = boss.position + Vector2(0, -boss._lift) + q["off"]
		var r := 17.0 * (1.0 - 0.4 * u)
		_shine.draw_texture_rect(Glow.tex(), Rect2(at - Vector2(r, r), Vector2(r, r) * 2.0), false, Color(1.0, 0.95, 0.9, 0.95 * (1.0 - u)))
	# (his stone on the edge: sparks)
	if h2.act != null and h2.act["id"] == "sit":
		var i := int(float(h2.act["t"]) * 14.0) % 14
		var p = h2.point(boss, 1)
		if i < 9 and p != null:
			var at: Vector2 = boss.position + Vector2(0, -boss._lift) + p + Vector2(0, 4)
			_shine.draw_texture_rect(Glow.tex(), Rect2(at - Vector2(16, 16), Vector2(32, 32)), false, Color(1.0, 0.75, 0.4, 0.55))
			for j in 9:
				var u := fposmod(clock * 3.1 + j * 0.37, 1.0)
				var s := at + Vector2(-(18.0 + 34.0 * _rand(j, 4)) * u, (-12.0 - 26.0 * _rand(j, 5)) * u + 58.0 * u * u)
				_shine.draw_line(s, s + Vector2(-5, -1), Color(1.0, 0.8 - 0.4 * u, 0.4 - 0.3 * u, 1.0 - u), 2.0)


func _draw_air() -> void:
	for b in _bits:
		var p := _px(b["p"], b["z"])
		var s: float = b["s"]
		_air.draw_rect(Rect2((p - Vector2(s, s) * 0.5).round(), Vector2(s, maxf(2.0, s - 1.0))), Color(b["c"], clampf((float(b["life"]) - float(b["t"])) / 0.15, 0.0, 1.0)))
	if _thread > 0.0:
		# (a thread of light at one height on all that stands: it runs out from him, and lies last on the hero's throat)
		for q in _posts:
			var d := Vector2(q[0], q[1]).distance_to(boss.world)
			_neck(_px(Vector2(q[0], q[1]), q[2]), q[3], clampf((_thread * 1.5 - d / 13.0) * 5.0, 0.0, 1.0))
		var h = boss.mgr.hero
		if h != null and h.alive:
			_neck(_px(h.world, 0.0) - Vector2(0, 43), 8.0, clampf((_thread - 0.12) * 6.0, 0.0, 1.0))


func _neck(at: Vector2, half: float, k: float) -> void:
	if k <= 0.0:
		return
	if Signs.ON:
		# (no line: the cold of his edge glints there, in a few points that come and go)
		for i in 5:
			var on := sin(clock * 21.0 + i * 2.4)
			if on < 0.1:
				continue
			var p := at + Vector2(-half + half * 0.5 * i, -absf(i - 2.0) * half * 0.22)
			var g := 2.0 if on < 0.7 else 4.0
			_air.draw_rect(Rect2((p - Vector2(g, g) * 0.5).round(), Vector2(g, g)), Color(WHITE if on > 0.45 else PINK, k))
		return
	var p := PackedVector2Array([at + Vector2(-half, -half * 0.5), at, at + Vector2(half, -half * 0.5)])
	var beat := 0.85 + 0.15 * sin(clock * 30.0)
	_air.draw_polyline(p, Color(PINK, 0.3 * k), 11.0)
	_air.draw_polyline(p, Color(PINK, 0.75 * k), 6.0)
	_air.draw_polyline(p, Color(WHITE, k * beat), 3.0)


## (the white line where it lies on boards)
func _draw_deck() -> void:
	if not Signs.ON and not _line.is_empty() and wood_at(_line["at"], 0.0):
		_draw_line_at(_deck, 1.03 if (woods[0] as Rect2).has_point(_line["at"]) or (not h2.wide and (woods[1] as Rect2).has_point(_line["at"])) else 0.3, _deck.position)


func _thing(c: CanvasItem, name: String, at: Vector2, a := 1.0, tint := Color.WHITE) -> void:
	var p: Array = _pics[name]
	c.draw_texture_rect_region(_tex, Rect2((at - Vector2(p[4], p[5])).round(), Vector2(p[2], p[3])), Rect2(p[0], p[1], p[2], p[3]), Color(tint, a))


func _draw_axe() -> void:
	if axe.is_empty() or axe["how"] == "lies":
		return
	var o := _axe_node.position
	if axe["how"] == "stuck":
		_thing(_axe_node, "stuck", Vector2(0, -28))
		return
	var n := int(float(axe["t"]) * 34.0)
	var was: Array = axe["was"]
	for i in [2, 5, 8]:
		if was.size() > i:
			var w: Vector2 = was[was.size() - 1 - i]
			_thing(_axe_node, "spin%d" % posmod(n - i, 16), _px(w) - o - Vector2(0, 34), 0.42 - 0.04 * i, Color(0.8, 0.82, 1.0))
	_thing(_axe_node, "spin%d" % posmod(n, 16), -Vector2(0, 34))


func _draw_basket(n: Node2D, b: Dictionary) -> void:
	_thing(n, "basket%d" % int(b["tip"]), Vector2.ZERO)


# --- the great gallows, cut through at the height of a neck -------------------------------------------------------------------------------------------------------------------

## How far what lies has broken up, 0 to 1.
func _crumbled() -> float:
	return clampf((_fell - 0.52 - LIES) / GONE, 0.0, 1.0)


## A fallen timber breaking up: in pieces, the outermost first, each tilting and sinking into its own dust and splinters.
func _broken(n: Node2D, a: Vector3, b: Vector3, t: float, along: Vector3) -> void:
	var c := _crumbled()
	if c >= 1.0:
		return
	var many := maxi(3, int((b - a).length() * 1.6))
	for i in many:
		var out := 1.0 - absf((i + 0.5) / many * 2.0 - 1.0)
		var k := clampf((c - out * 0.5 - 0.12 * _rand(i, 31)) * 2.7, 0.0, 1.0)
		if k >= 1.0:
			continue
		var p := a.lerp(b, (i + 0.02 + 0.16 * k) / many)
		var q := a.lerp(b, (i + 0.98 - 0.16 * k) / many)
		var s := (_rand(i, 32) - 0.5) * 0.5 * k
		p += Vector3(s, -s, 0)
		q += Vector3(-s, s, 0)
		p.z = maxf(0.03, p.z * (1.0 - k))
		q.z = maxf(0.03, q.z * (1.0 - k))
		_timber(n, p, q, maxf(0.02, t * (1.0 - 0.85 * k)), along)
		if k > 0.0 and k < 0.5 and randf() < 0.5:
			_throw(Vector2(lerpf(p.x, q.x, randf()), lerpf(p.y, q.y, randf())), 1, WOODS + ["#6e5c48"], 1.2, 2.2, 0.15)


## Its frame gone over by so many degrees about where it was cut, in tiles: `y` along it, `h` up it.
func _frame_at(y: float, h: float) -> Vector3:
	var u := clampf(_fell / 0.52, 0.0, 1.0)
	var deg := lerpf(3.0, 90.0, u * u * u * 0.85 + 0.15 * u)
	var s := sin(deg_to_rad(deg))
	var c := cos(deg_to_rad(deg))
	var k := smoothstep(0.55, 1.0, u)
	# (its south end clear of the wall's foot, where it lies)
	if y > gallows_y and _depths.is_empty():
		y -= k * NEARER
	return Vector3(gallows_x + h * s + k * g_slide, y, maxf(0.24, lerpf(g_cut, 0.24, k) + h * c))


func _draw_timber(n: Node2D, i: int) -> void:
	var y0 := gallows_y - g_half
	var y1 := gallows_y + g_half
	var going := _crumbled() > 0.0
	var s := sin(PI / 2.0 * clampf(_fell / 0.52, 0.0, 1.0))
	match i:
		0, 1:
			var y := y0 if i == 0 else y1
			var a := _frame_at(y, 0.0)
			var b := _frame_at(y, g_long - 0.05)
			n.position.y = (minf(a.x, b.x) + y + 0.4) * Iso.HH
			var g := 0.95 if i == 0 else -0.95
			if going:
				_broken(n, a, b, 0.2, Vector3(0, 1, 0))
				_broken(n, _frame_at(y + g, g_long - 0.1), _frame_at(y, g_long - 1.05), 0.11, Vector3(0, 1, 0))
				return
			_timber(n, a, b, 0.2, Vector3(0, 1, 0))
			_timber(n, _frame_at(y + g, g_long - 0.1), _frame_at(y, g_long - 1.05), 0.11, Vector3(0, 1, 0))
		2:
			var a := _frame_at(y0 - 0.7, g_long)
			var b := _frame_at(y1 + 0.7, g_long)
			n.position.y = (a.x + gallows_y + 0.4) * Iso.HH if _fell < 0.52 else (a.x + y0 + 1.2) * Iso.HH
			if going:
				_broken(n, a, b, 0.21, Vector3(s, 0, 1.0 - s))
				if _crumbled() > 0.35:
					return
			else:
				_timber(n, a, b, 0.21, Vector3(s, 0, 1.0 - s))
			for k in g_ropes:
				var p := _frame_at(gallows_y + k, g_long - 0.05)
				var e := Vector3(p.x + 0.55 * s, p.y + 0.12, maxf(0.06, p.z - 0.95))
				var q := _s3(n, p)
				var r := _s3(n, e)
				n.draw_line(q, r, Color("#5c4a42"), 4.0)
				n.draw_line(q, r, Color("#8e7a58"), 2.0)
				n.draw_arc(r + Vector2(0, 5), 7.0, 0.0, TAU, 14, Color("#6e5c48"), 3.0)
		3:
			# (what is left of its posts)
			n.position.y = (gallows_x - 0.1 + gallows_y - 2.0) * Iso.HH if _depths.is_empty() else (gallows_x + y0) * Iso.HH
			for y in [y0, y1]:
				_timber(n, Vector3(gallows_x, y, g_foot), Vector3(gallows_x, y, g_cut - 0.07), 0.22, Vector3(0, 1, 0))
				var top := _s3(n, Vector3(gallows_x, y, g_cut - 0.07))
				n.draw_colored_polygon(PackedVector2Array([top + Vector2(-14, 0), top + Vector2(0, -7), top + Vector2(14, 0), top + Vector2(0, 7)]), Color("#b48a68"))


func _s3(n: Node2D, p: Vector3) -> Vector2:
	return Iso.to_screen(p.x, p.y) - Vector2(0, p.z * TALL) - n.position


## One squared timber from `a` to `b`, `t` half as thick, lit from the west as all the wood here; grain, cracks, nail holes.
func _timber(n: Node2D, a: Vector3, b: Vector3, t: float, along: Vector3) -> void:
	var v := (b - a).normalized()
	var w := (along - v * along.dot(v)).normalized()
	var u := v.cross(w)
	var eye := Vector3(1, 1, 0.82)
	var sun := Vector3(-0.55, 0.35, 0.76)
	var seedn := int(absf(a.y) * 17.0 + t * 100.0)
	for f in [[w, w, u, -w, u], [-w, -w, u, w, u], [u, u, w, -u, w], [-u, -u, w, u, w]]:
		var no: Vector3 = f[0]
		if no.dot(eye) <= 0.0:
			continue
		var o: Vector3 = f[1] * t
		var s: Vector3 = f[2] * t
		var q := [_s3(n, a + o - s), _s3(n, a + o + s), _s3(n, b + o + s), _s3(n, b + o - s)]
		var k := no.dot(sun)
		var m := 3 if k > 0.55 else (2 if k > 0.1 else 1)
		n.draw_colored_polygon(PackedVector2Array(q), Color(OLD[m]))
		var at := func(g: float, l: float) -> Vector2: return (q[0].lerp(q[1], g) as Vector2).lerp(q[3].lerp(q[2], g), l)
		for i in int((b - a).length() * 7.0):
			var g := 0.08 + 0.84 * _rand(i, seedn)
			var l := _rand(i, seedn + 1)
			n.draw_line(at.call(g, l), at.call(g, minf(1.0, l + 0.05 + 0.16 * _rand(i, seedn + 2))), Color(OLD[clampi(m + [-2, -1, -1, 1][i % 4], 0, 4)]), 1.0 if i % 3 else 2.0)
		for i in 2:
			n.draw_rect(Rect2(at.call(0.3 + 0.4 * _rand(i, seedn + 5), 0.1 + 0.8 * _rand(i, seedn + 6)) - Vector2(2, 1), Vector2(4, 3)), Color(OLD[0]))
		n.draw_line(q[0], q[3], Color(OLD[mini(4, m + 1)]), 1.0)
		n.draw_line(q[1], q[2], Color(OLD[0]), 1.0)
	for e in [[a, -1.0], [b, 1.0]]:
		if v.dot(eye) * float(e[1]) > 0.0:
			n.draw_colored_polygon(PackedVector2Array([_s3(n, e[0] - w * t - u * t), _s3(n, e[0] + w * t - u * t), _s3(n, e[0] + w * t + u * t), _s3(n, e[0] - w * t + u * t)]), Color(OLD[3]))


static func _rand(a: int, b: int) -> float:
	return fposmod(sin(a * 12.9898 + b * 78.233) * 43758.5453, 1.0)
