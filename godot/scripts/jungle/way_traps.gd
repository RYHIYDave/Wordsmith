## WHAT THE HUNTERS HAVE LEFT IN THEIR CAMP on the way to the Troll Chieftain (jungle/troll_way.gd makes it and steps it). All of it is for playing with, none of it is a punishment: it
## stands in plain sight, somebody has to let it go, and IT HITS THE MONSTERS HARDER THAN HIM.
##   A STAKE holds each GREAT LOG back by its rope: struck (it is a prop, props.gd), it splits, and the log comes: over its lane and back, slower every time, till it hangs. Who stands in the lane
##     as it passes low is struck once by each pass: the hero a sixth of his life (as spikes: traps.gd), a monster half of its own; both are thrown the way it goes.
##   THE NET lies under leaves that are a little too tidy: whoever walks onto it is hauled up in it. The hero: till he swipes, or a moment longer; a monster hangs there for a good while. Once.
##   THE CAGE: struck in, its chest opens to whoever comes near.
## The log's picture is one of nine; between two of them it is leaned over from where its ropes are tied, so that it goes as smoothly as the screen does.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
## (src/art/troll_way.ts: LOGS, SWING, NET, PROPS; troll_way_things.ts LOG)
const LOGS := [[Vector2(73.8, 97.9), 0.0, 5], [Vector2(86.2, 107.2), PI / 2.0, 6]]
const SWING := [1.08, 0.82, 0.55, 0.28, 0.0, -0.28, -0.52, -0.74, -0.92]
const FAR := 2.16
const TIED := 2.96
const HALF := 1.42
const NET := Vector2(70.9, 106.0)
const CAGE := 4
const CAGED := 2
## (how long a swing takes there and back; how soon it tires; how much of a life it costs)
const BEAT := 2.3
const TIRES := 0.10
const HERO_SHARE := 1.0 / 6.0
const FOE_SHARE := 0.5
const HOLDS := 1.7
const FOE_HOLDS := 4.0
const UP := 30.0
## (a troll walks over the net and does not notice it)
const BIG := 0.6

var way            # troll_way.gd
var city           # troll_city.gd
var logs: Array = []
var net := {"state": 0, "t": 0.0, "who": []}
var _caged := true
var _t := 0.0


func lay(w, c) -> void:
	way = w
	city = c
	for i in LOGS.size():
		var q: Array = LOGS[i]
		var n := Vector2(-sin(q[1]), cos(q[1]))
		var g := {"i": i, "at": q[0], "along": Vector2(cos(q[1]), sin(q[1])), "way": n, "prop": q[2], "t": -1.0, "an": SWING[0], "struck": [], "side": 0.0, "pics": [], "shade": null}
		for st in city._movers["log%d" % i]["steps"]:
			g["pics"].append([st[0], st[0].offset])
			# (never seen through: it goes by too fast, and its holes would swing with it)
			st[0].material = city._ground_mat
		var s := Sprite2D.new()
		s.texture = city._sheet
		s.centered = false
		s.region_enabled = true
		s.material = city._cast_of(2, city._tones, false)
		s.self_modulate = Color(0.5, 1, 1)
		city._cast.add_child(s)
		g["shade"] = s
		logs.append(g)
		_show(g)
	# (nor is the net: whoever hangs in it is seen between its cords)
	for s in city._movers["net0"]["steps"][1]:
		s.material = city._ground_mat


func _prop(i: int) -> Dictionary:
	return way.main.map.props[i] if way.main != null and way.main.map != null and way.main.map.props.size() > i else {}


## (nobody moves the Chieftain, and what flies is out of reach)
func _takes(m) -> bool:
	return is_instance_valid(m) and not m.dead and not m.boss and m.kind != "warchief" and m.kind != "bat"


func _sound(name: String, vol: float, at: Vector2, far := 13.0) -> void:
	var d: float = at.distance_to(way.hero.world)
	if d < far:
		way.main.sfx.play(name, linear_to_db(vol * clampf(1.25 - d / far, 0.1, 1.0)))


func step(dt: float) -> void:
	_t += dt
	if way.main == null or way.main.map == null or way.hero == null:
		return
	if _caged and int(_prop(CAGE).get("state", 0)) == 1:
		_caged = false
		_prop(CAGED)["state"] = 0
		way.hero.kick(4.0)
	for g in logs:
		if g["t"] < 0.0 and int(_prop(g["prop"]).get("state", 0)) == 1:
			g["t"] = 0.0
			_sound("chained_taut", 0.9, g["at"])
		if g["t"] >= 0.0 and g["t"] < 30.0:
			_swing(g, dt)
	_net(dt)


# --- the logs ---

## Where the log's middle is, across its lane (tiles from under its frame), and how high.
static func over(an: float) -> float:
	return -sin(an) * FAR


static func high(an: float) -> float:
	return TIED - cos(an) * FAR


func _swing(g: Dictionary, dt: float) -> void:
	var was: float = g["an"]
	g["t"] += dt
	var t: float = g["t"]
	# (a rope that is cut lets go in an instant: it starts at once, and is fastest where it hangs lowest)
	var an: float = SWING[0] * cos(TAU * t / BEAT) * exp(-TIRES * t - 0.018 * t * t)
	g["an"] = an
	var side := signf(an - was)
	if side != g["side"]:
		g["side"] = side
		g["struck"] = []
		if t < 11.0:
			_sound("chained_swing", 1.0 * clampf(1.1 - t * 0.09, 0.15, 1.0), g["at"])
	_show(g)
	var fast := absf(over(an) - over(was)) / maxf(dt, 0.001)
	if fast < 1.1:
		return
	# (everybody it sweeps over on the way from where it was to where it is)
	for m in way.monsters.list if way.monsters != null else []:
		if _takes(m) and not g["struck"].has(m.get_instance_id()) and _sweeps(g, was, an, m.world, minf(m.r, 0.6)):
			g["struck"].append(m.get_instance_id())
			var to: Vector2 = g["way"] * signf(over(an) - over(was))
			m.hurt(maxf(1.0, roundf(m.max_life * FOE_SHARE)))
			m.throw_from(m.world - to, 2.6, 0.24)
			_hit(g, m.world)
	var h = way.hero
	if h.alive and not g["struck"].has(-1) and h._act != "lunge" and h._invuln <= 0.0 and _sweeps(g, was, an, h.world, 0.3):
		g["struck"].append(-1)
		h.trap_by = "a swinging log"
		h.hurt(h.max_life * HERO_SHARE, true)
		h.trap_by = ""
		# (out of its lane, that it does not meet him again on its way back)
		var to: Vector2 = g["way"] * signf(over(an) - over(was))
		h.knock(to, clampf(3.0 - (h.world - g["at"]).dot(to), 1.2, 3.2))
		_hit(g, h.world)


func _hit(g: Dictionary, at: Vector2) -> void:
	way.hero.kick(9.0)
	_sound("cf_club", 1.0, g["at"], 20.0)
	city._burst(Iso.to_screen(at.x, at.y) - Vector2(0, 26), 16, 170.0)


static func _sweeps(g: Dictionary, was: float, an: float, p: Vector2, r: float) -> bool:
	if minf(high(was), high(an)) > 1.5:
		return false
	var d: Vector2 = p - g["at"]
	if absf(d.dot(g["along"])) > HALF + 0.12 + r:
		return false
	var v := d.dot(g["way"])
	return v > minf(over(was), over(an)) - 0.5 - r and v < maxf(over(was), over(an)) + 0.5 + r


## The picture nearest to how it hangs, leaned the rest of the way; its shade on the ground under it.
func _show(g: Dictionary) -> void:
	var an: float = g["an"]
	var k := 0
	for i in SWING.size():
		if absf(SWING[i] - an) < absf(SWING[k] - an):
			k = i
	city._show("log%d" % g["i"], k)
	var s: Sprite2D = g["pics"][k][0]
	# (from where its ropes are tied, in dots of the picture)
	var tied: Vector2 = Iso.to_screen(g["at"].x, g["at"].y) - Vector2(0, TIED * city.ZPX) - s.position
	var a := _dots(g, SWING[k])
	var b := _dots(g, an)
	var by: Vector2 = (b - a) / maxf(a.y, 1.0)
	var M := Transform2D(Vector2(1, 0), Vector2(by.x, 1.0 + by.y), Vector2.ZERO)
	var off: Vector2 = g["pics"][k][1]
	# (leaned about that place: what the lean moves it by is taken off again, in the picture's own measure)
	var give: Vector2 = M.affine_inverse() * (-Vector2(by.x, by.y) * tied.y)
	s.transform = Transform2D(M.x, M.y, s.position)
	s.offset = off + give
	var w: Vector2 = g["at"] + g["way"] * over(an)
	var foot := Iso.to_screen(w.x, w.y)
	var sh: Sprite2D = g["shade"]
	sh.region_rect = s.region_rect
	sh.offset = s.offset
	sh.transform = city._laid(foot, false, w) * Transform2D(M.x, M.y, s.position - foot)


## The log's middle from where it is tied, on the screen.
func _dots(g: Dictionary, an: float) -> Vector2:
	var w: Vector2 = g["way"] * over(an)
	return Iso.to_screen(w.x, w.y) + Vector2(0, (TIED - high(an)) * city.ZPX)


# --- the net ---

func _net(dt: float) -> void:
	if net["state"] == 0:
		var h = way.hero
		if h.alive and h._act != "lunge" and h.world.distance_to(NET) < 0.95:
			_haul()
			return
		for m in way.monsters.list if way.monsters != null else []:
			if _takes(m) and m.r < BIG and m.state != "sleep" and m.world.distance_to(NET) < 0.8:
				_haul()
				return
		return
	if net["state"] != 1:
		return
	net["t"] += dt
	var t: float = net["t"]
	var on: Array = []
	for q in net["who"]:
		var o = q["who"]
		if not is_instance_valid(o) or (q["hero"] and not o.alive) or (not q["hero"] and o.dead):
			continue
		var lasts: float = HOLDS if q["hero"] else FOE_HOLDS
		# (a swipe takes him out of it at once)
		var free: bool = t > lasts or (q["hero"] and o._act == "lunge")
		if not free:
			# (hauled up in a fifth of a second, a little too far, and it swings)
			var up := UP * (minf(1.0, t / 0.2) + 0.22 * sin(minf(1.0, maxf(0.0, t - 0.2) / 0.5) * PI))
			o.world = o.world.lerp(NET + q["at"], minf(1.0, dt * 14.0))
			_lift(q, up)
			on.append(q)
		else:
			q["down"] = float(q.get("down", 0.0)) + dt
			var u: float = q["down"] / 0.16
			_lift(q, UP * maxf(0.0, 1.0 - u * u))
			if q["hero"]:
				o.root_t = 0.0
			if u < 1.0:
				on.append(q)
			else:
				_sound("step_stone", 0.8, NET)
	net["who"] = on
	if on.is_empty():
		net["state"] = 2


func _lift(q: Dictionary, up: float) -> void:
	if q["hero"]:
		q["who"].fling_lift = up
	else:
		q["who"].pop = up / 2.0
	q["who"]._place()


func _haul() -> void:
	net["state"] = 1
	net["t"] = 0.0
	city._show("net0", 1)
	_sound("chain_snap", 0.8, NET)
	var at := Iso.to_screen(NET.x, NET.y)
	for i in 4:
		city._burst(at + Vector2(-24 + 16 * i, -10 - 6 * (i % 2)), 10, 210.0)
	way.leaves_up(at, 26)
	var h = way.hero
	if h.alive and h.world.distance_to(NET) < 1.2:
		net["who"].append({"who": h, "hero": true, "at": Vector2.ZERO})
		h.root_t = maxf(h.root_t, HOLDS)
		h.kick(5.0)
		h._tell({"t": "text", "x": h.world.x, "y": h.world.y, "text": "Swipe!", "color": "#ff8a80"})
	for m in way.monsters.list if way.monsters != null else []:
		if net["who"].size() < 3 and _takes(m) and m.r < BIG and m.world.distance_to(NET) < 1.2:
			m.stun_for(FOE_HOLDS, "", true)
			net["who"].append({"who": m, "hero": false, "at": Vector2(0.18, -0.14) * (net["who"].size() - 0.5)})
