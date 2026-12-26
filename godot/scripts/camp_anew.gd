## THE CAMP IN THE CITY PAINTED ANEW (src/art/camp_anew.ts, camp_grounds.ts, camp_moments.ts; baked by tools/godot_solid.ts camp and tools/grounds_bake.ts camp). Behind
## town_anew.gd TOWN_ANEW, OFF: the same switch, the same hand; off, nothing here is ever made and the camp is today's. The map, the services, the story are town.gd's,
## city_gate.gd's, city_stair.gd's, city_more.gd's and words_home.gd's, their times and their flags untouched: each hands over what it would show, and it is shown here.
##   ON THE HOUSES AND THE GATE, pieces of the grounds' picture (grounds.gd `show_piece`): the portcullis and its bar, the banners, the shard, the chains over the hill
##     stair, the nine windows.   ON THE SQUARE, movers of its own: the spout's water, the oven's fire and its loaves, the two carts, the way on asleep or awake.
##   IT IS EVENING HERE whatever the story's hour, as it is in today's camp.
extends "res://scripts/town_anew.gd"

const CAMP := "res://assets/camp_anew/"
const Glow := preload("res://scripts/figure_glow.gd")
const HOME := Vector2(17.5, 22.5)
const ONWARD := Vector2(33.5, 23.0)
## (how far up the portcullis is at each of its steps from the fifth on; the four before it: its bar being run out: camp_moments.ts PORT, BAR)
const PORT := [0.0, 0.08, 0.2, 0.36, 0.55, 0.77, 1.0]
## (the seal, from the hill stair's own place on the front, in dots)
const SEAL := [-6.0, -40.0]
const PINK := Color("#ff4f8a")
const FRAME := {
	"water": {"at": Vector2(16.3, 17.5), "up": 26.0, "zoom": 3.0, "on": Vector2(0.5, 0.5)},
	"oven": {"at": Vector2(20.2, 14.5), "up": 32.0, "zoom": 3.0, "on": Vector2(0.5, 0.5)},
	"shutters": {"at": Vector2(16.4, 14.6), "up": 74.0, "zoom": 2.4, "on": Vector2(0.5, 0.5)},
}
var _onward: Node2D
var _shard_at := Vector2.ZERO
var _shard_falls := -1.0
var _fires := 0
var _shade: Node2D
var _cart_now := [Vector2.ZERO, Vector2.ZERO]
var _cart_from: Array = []
var _coals := -1


func _init() -> void:
	home = CAMP
	iron_at = Vector3(32.05, 17.5, 0.72)
	pot_at = Vector3(25.6, 24.6, 0.9)


static func here(where: String, name: String) -> bool:
	return TOWN_ANEW and where == "camp" and made(CAMP, name)


func look_data() -> Dictionary:
	var d: Dictionary = super()
	d["waypoint"] = {"wx": HOME.x, "wy": HOME.y}
	return d


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	by_day = false
	await super(place, back, floor_layer)


func _lay_own(floor_layer: Node2D) -> void:
	for k in _movers:
		if str(k).begins_with("fire"):
			_fires += 1
	_lay_dais(HOME)
	way_lit(true)
	_onward = Node2D.new()
	_onward.position = Vector2(0, (ONWARD.x + ONWARD.y + 0.3) * Iso.HH)
	_onward.set_meta("anew", true)
	_onward.draw.connect(_draw_onward)
	stands.add_child(_onward)
	# (the carts' shadows, under them as they roll)
	_shade = Node2D.new()
	_shade.draw.connect(_draw_shade)
	floor_layer.add_child(_shade)
	for i in 2:
		_cart_from.append(Vector2(head["more"]["carts"][i][0], head["more"]["carts"][i][1]))
	# (AS IT IS WITH NOBODY TELLING IT ANYTHING, the moments' switches off: all of it done: the water runs, the oven burns, the carts are aside)
	city_shows("spout run 0", [], -1.0)
	city_shows("oven heat 4 0", [], -1.0)
	city_shows("board 4", [], -1.0)
	_show("bell0", 99)
	for i in 2:
		_cart_now[i] = [Vector2(39.0, 25.58), Vector2(41.5, 26.97)][i]
		_cart_to(i, 0)
	show_onward(1.0)


# --- THE GATE (city_gate.gd) ---

## The shard's light: where it hangs on the tower, by the picture's own piece.
func shard_glow() -> Sprite2D:
	_shard_at = grounds.piece_mid("shard", 0)
	var s := Sprite2D.new()
	s.texture = Glow.tex()
	s.material = Glow.added()
	s.position = _shard_at
	s.scale = Vector2.ONE * 150.0 / float(Glow.tex().get_width())
	s.self_modulate = PINK
	s.z_index = 51
	return s


func gate_stands(port: String, banner: String) -> void:
	_port(1.0 if port == "raised" else 0.0, 0.0 if port == "raised" else 1.0)
	# (what fell lies there till he leaves: only a banner that was down as he came in has nothing under it)
	if banner == "order":
		grounds.show_piece("banner", 0)
		grounds.show_piece("shard", 0, Color(1.0, 0.42, 0.62))
	else:
		grounds.show_piece("banner", -1)
		grounds.show_piece("shard", -1)


## The portcullis `up` (0 to 1), its bar run home so far (0 to 1).
func _port(up: float, bar: float) -> void:
	if up <= 0.0:
		grounds.show_piece("port", clampi(4 - int(bar * 4.0 + 0.001), 0, 4))
		return
	var k := 1
	for i in range(1, PORT.size()):
		if absf(PORT[i] - up) < absf(PORT[k] - up):
			k = i
	grounds.show_piece("port", 4 + k)


## A picture of one of the gate's films, by the film's own beats.
func gate_film(film: String, f: int, F: Dictionary) -> void:
	var B: Dictionary = F["beats"]
	if film == "drop":
		var u := (f - float(B["falls"])) / (float(B["lands"]) - float(B["falls"]))
		var up := 1.0 if u <= 0.0 else 1.0 - u * u if u < 1.0 else 0.08 if f > int(B["lands"]) and f < int(B["bounce"]) else 0.0
		_port(up, clampf((f - float(B["barFrom"])) / (float(B["barHome"]) - float(B["barFrom"])), 0.0, 1.0))
		return
	var torn := (f - float(B["orderFrom"])) / 9.0
	var falls := (f - 33.0) / 17.0
	var down := (f - float(B["cityFrom"])) / (float(B["cityDown"]) - float(B["cityFrom"]))
	var k := 0 if torn <= 0.0 else clampi(ceili(torn * 5.0), 1, 5) if falls <= 0.0 else 5 + clampi(ceili(falls * 4.0), 1, 4) if falls < 1.0 else 10 if down <= 0.0 else 10 + clampi(ceili(down * 5.0), 1, 5)
	grounds.show_piece("banner", k)
	# THE SHARD: its light gutters, it comes off the tower, breaks at the foot
	var lets := float(B["shardFrom"])
	var s := (f - lets) / (float(B["shardDown"]) - lets)
	var g: float = F["glow"][f]
	grounds.show_piece("shard", 0 if s <= 0.0 else 1 if s >= 1.0 else 2, Color(0.5, 0.5, 0.5).lerp(Color(1.0, 0.42, 0.62), g) if s <= 0.0 else Color(0.5, 0.5, 0.5))
	_shard_falls = s if s > 0.0 and s < 1.0 else -1.0


func gate_jolt(what: String) -> void:
	var foot := Iso.to_screen(11.2, 22.5)
	match what:
		"the chain lets go":
			_burst(foot - Vector2(0, 100), 6, 30.0)
		"the portcullis lands":
			for i in 5:
				_burst(foot + Vector2(i * 13.0 - 26.0, 14.0 - i * 6.5), 12, 110.0)
			_burst(foot - Vector2(0, 104), 12, 40.0)
		"its bounce lands", "the bar drops home", "the banner lands":
			_burst(foot + Vector2(12, 0), 8, 50.0)
		"the shard breaks on the stones":
			_burst(grounds.piece_mid("shard", 1), 16, 90.0)


# --- THE HILL STAIR (city_stair.gd) ---

## `k`: how far through its film (0 chained, 1 the chains in their heaps).
func show_chains(k: float, F: Dictionary) -> void:
	var burst := float(F["burst"])
	grounds.show_piece("stair", 0 if k < float(F["crack"]) else 1 if k < burst else -1 if k >= 1.0 else 2 + clampi(int((k - burst) / (float(F["still"]) - burst) * 6.0), 0, 6))


# --- THE SPOUT, THE OVEN, THE CARTS, THE WINDOWS, THE WAY ON (city_more.gd) ---

## Where each of them is here, put in place of the old pictures' own places: `J` its pics.json, `W` its shutters.json.
func city_places(J: Dictionary, W: Dictionary) -> void:
	var o: Vector2 = Iso.to_screen(float(J["oven"]["at"][0]), float(J["oven"]["at"][1]))
	var to := func(x: float, y: float, z: float) -> Array:
		var p: Vector2 = Iso.to_screen(x, y) - Vector2(0, z * ZPX) - o
		return [p.x, p.y]
	J["oven"]["mouth"] = to.call(19.98, 14.6, 0.64)
	J["oven"]["flue"] = to.call(19.98, 14.11, 2.36)
	J["oven"]["loaves"] = [to.call(20.58, 14.33, 0.75), to.call(20.83, 14.47, 0.75), to.call(20.56, 14.59, 0.75), to.call(20.8, 14.73, 0.75)]
	# (the carts' corners, where the ropes are made fast)
	J["tie"] = [[-10.9, -55.0], [-40.3, -40.0], [40.3, -30.0], [10.9, -15.0]]
	J["wheel"]["phases"] = 3
	# (the nearer cart half a step in from the street's low wall, or its wheel would stand in the stones)
	J["carts"][1]["from"][1] = _cart_from[1].y
	J["carts"][1]["to"][1] = _cart_from[1].y + 0.12
	for i in (W["windows"] as Array).size():
		var m: Vector2 = grounds.piece_mid("window%d" % i, 0)
		W["windows"][i]["glass"] = [m.x, m.y]


## What city_more.gd would show by the name of its picture. `carts`: where its two carts are now; `into`: seconds into the water's film, or -1.
func city_shows(name: String, carts: Array, into: float) -> void:
	var q := name.split(" ")
	match q[0]:
		"spout":
			if q[1] == "run":
				_show("water0", 4 + int(q[2]) % 4)
			elif into < 0.8:
				_show("water0", 99)
				# (it coughs: dust out of its mouth)
				if (into > 0.1 and into < 0.2) or (into > 0.45 and into < 0.6):
					_burst(Iso.to_screen(16.35, 17.5) - Vector2(0, 0.7 * ZPX), 2, 26.0)
			elif into < 1.3:
				_show("water0", 0 if int(into * 12.0) % 3 != 1 else 99)
			else:
				_show("water0", 1 + clampi(int((into - 1.3) / 1.8 * 3.0), 0, 2) if into < 3.1 else 4 + int(into * 8.0) % 4)
		"oven":
			var lit := q[1] == "heat"
			_show("heat0", 99 if not lit else 0 if int(q[2]) < 2 else 1 + int(q[3]) % 4)
			_show("ovenlight0", 1 if lit and int(q[2]) > 1 else 0)
		"board":
			for i in 4:
				_show("loaf%d" % i, 0 if i < int(q[1]) else 99)
		"cart":
			var i := int(q[1])
			if i < carts.size():
				_cart_now[i] = carts[i]
			_cart_to(i, int(q[2]) % 3)


## Cart `i` where it is now, its wheels at picture `k`.
func _cart_to(i: int, k: int) -> void:
	_show("cart%d" % i, k)
	var by: Vector2 = Iso.to_screen(_cart_now[i].x, _cart_now[i].y) - Iso.to_screen(_cart_from[i].x, _cart_from[i].y)
	for s in _movers["cart%d" % i]["steps"][k]:
		if not s.has_meta("p0"):
			s.set_meta("p0", s.position)
		s.position = (s.get_meta("p0") as Vector2) + by.round()
	_shade.queue_redraw()


func _draw_shade() -> void:
	for at in _cart_now:
		var P := PackedVector2Array()
		for c in [[-0.95, -0.3], [0.75, -0.3], [0.75, 0.85], [0.4, 1.05], [-1.2, 1.05], [-1.2, 0.2]]:
			P.append(Iso.to_screen(at.x + c[0], at.y + c[1]).round())
		_shade.draw_colored_polygon(P, Color(0.04, 0.04, 0.14, 0.42))


func show_window(i: int, k: int) -> void:
	grounds.show_piece("window%d" % i, k)


## The way on asleep (0), waking, awake (1).
func show_onward(k: float) -> void:
	_show("onward0", 0 if k >= 0.5 else 1)
	_onward.visible = k >= 0.5


func _draw_onward() -> void:
	var at := Iso.to_screen(ONWARD.x, ONWARD.y) - _onward.position
	for i in 14:
		var u := fposmod(_t * (0.22 + 0.16 * _rand(i, 1)) + _rand(i, 2), 1.0)
		var a := _rand(i, 3) * TAU + _t * 0.3
		_onward.draw_rect(Rect2((at + Vector2(cos(a) * 26.0, sin(a) * 13.0 - 62.0 * u)).round(), Vector2(2, 4 if i % 3 == 0 else 2)), Color(0.5, 1.0, 0.98, (1.0 - u) * 0.95))


## A puff of city_more.gd's smoke or steam, so far through (`u`), in this place's own hand: a heap of two flat tones.
func puff(on: Node2D, p: Dictionary, u: float) -> void:
	var c: Vector2 = (p["at"] + Vector2(float(p["drift"]) * u, -float(p["rise"]) * u)).round()
	var r := maxf(2.0, (float(p["r"]) + float(p["grow"]) * u) * 0.7)
	var a := float(p["a"]) * minf(1.0, u * 5.0) * (1.0 - u)
	var col := Color("#6a6c94") if float(p["r"]) > 3.0 else Color("#c8c2d8")
	for q in [[c, r, Color(col, a)], [c + Vector2(r * 0.25, -r * 0.3).round(), r * 0.6, Color(col.lightened(0.18), a)]]:
		var w := roundf(float(q[1]) * 0.42)
		var d := roundf(q[1])
		var m: Vector2 = q[0]
		on.draw_colored_polygon(PackedVector2Array([m + Vector2(-d, -w), m + Vector2(-w, -d), m + Vector2(w, -d), m + Vector2(d, -w), m + Vector2(d, w), m + Vector2(w, d), m + Vector2(-w, d), m + Vector2(-d, w)]), q[2])


## Where the letters fly into the houses (words_home.gd): the windows of the two rows that look on the square, and two chimneys.
func house_targets() -> Array:
	var out: Array = []
	for i in 9:
		out.append(grounds.piece_mid("window%d" % i, 0))
	for x in [17.0, 18.8, 21.2, 22.8, 25.0, 26.3, 31.2, 32.4, 34.2, 36.0]:
		out.append(Iso.to_screen(x, 14.1) - Vector2(0, 84.0 if int(x * 10.0) % 4 < 2 else 33.0))
	for y in [15.2, 16.6, 18.4, 19.9]:
		out.append(Iso.to_screen(16.1, y) - Vector2(0, 84.0 if int(y * 10.0) % 4 < 2 else 33.0))
	for i in mini(2, (grounds.alive["smoke"] as Array).size()):
		out.append(Vector2(grounds.alive["smoke"][i][0], grounds.alive["smoke"][i][1]))
	return out


## THE BELL (act2/quest1115.gd), hung at `at`; `since`: seconds since it was rung (less than none, or past `swing`: it hangs still). It swings wide, then less.
func show_bell(at: Vector2, since: float, swing: float) -> void:
	var k := 0
	if since >= 0.0 and since < swing:
		var a := sin(since * 7.5) * (1.0 - since / swing)
		k = 0 if absf(a) < 0.2 else (1 if a > 0.0 else 3) + int(absf(a) > 0.55)
	_show("bell0", k)
	var by: Vector2 = Iso.to_screen(at.x, at.y) - Iso.to_screen(_movers["bell0"]["at"].x, _movers["bell0"]["at"].y)
	for s in _movers["bell0"]["steps"][k]:
		if not s.has_meta("p0"):
			s.set_meta("p0", s.position)
		s.position = (s.get_meta("p0") as Vector2) + by.round()


# --- it lives ---

func _lives(_dt: float) -> void:
	for i in _fires:
		_show("fire%d" % i, int(_t * (8.2 + 0.7 * i) + 1.3 * sin(_t * (0.7 + 0.13 * i) + i) + i * 3) % 8)
	if _onward.visible:
		_onward.queue_redraw()


func _draw_live() -> void:
	super()
	if _shard_falls >= 0.0:
		var a := _shard_at
		var b: Vector2 = grounds.piece_mid("shard", 1)
		var p := a.lerp(b, _shard_falls * _shard_falls).round()
		var w := _shard_falls * 5.0
		var u := Vector2(sin(w), cos(w))
		_live_node.draw_colored_polygon(PackedVector2Array([p + u * 22.0, p + u.orthogonal() * 6.0, p - u * 22.0, p - u.orthogonal() * 6.0]), Color("#6a6f9c"))
		_live_node.draw_colored_polygon(PackedVector2Array([p + u * 22.0, p + u.orthogonal() * 6.0, p - u * 22.0]), Color("#a8aed0"))
