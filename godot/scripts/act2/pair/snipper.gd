## THE SCRAPER, IN THE FIGHT AS IT WAS DRAWN (floor 13, painted anew): he cuts. His plain blow, the SNIP: one of his shears goes back, left or right, and they
## dart out and shut; the side they came from is bare after, and one slips in there. His part of what they do together is told him by duet.gd.
extends "res://scripts/act2/pair/hand.gd"

const GAIT := {"pace": 2.0, "cycle": 1.0 / 12.0, "setOff": 0.0, "halt": 0.0, "stopAt": 2.7, "slack": 0.5, "trueBack": true}
## (src/art/pair_anew_moves.ts SNIP, LINE_CUT, NET, TIED)
const HIT := 13.0 / 30.0
const ACTS := [
	{"id": "scraper:snipl", "clip": "snipl", "long": 0.86, "hit": HIT, "dmg": 0.44, "after": 0.5, "far": 3.5, "forced": true},
	{"id": "scraper:snipr", "clip": "snipr", "long": 0.86, "hit": HIT, "dmg": 0.44, "after": 0.5, "far": 3.5, "forced": true},
	{"id": "scraper:cut", "clip": "cut", "long": 1.3, "hit": 0.62, "dmg": 0.0, "after": 0.35, "far": 99.0, "forced": true},
	{"id": "scraper:net", "clip": "net", "long": 60.0, "hit": 0.7, "dmg": 0.0, "after": 0.4, "far": 99.0, "forced": true, "loop": {"at": 0.7, "span": 0.5, "extra": 99.0}},
	{"id": "scraper:tied", "clip": "tied", "long": 2.4, "hit": 0.0, "dmg": 0.0, "after": 0.3, "far": 99.0, "forced": true},
	{"id": "scraper:rip", "clip": "rip", "long": 60.0, "hit": 0.5, "dmg": 1.15, "after": 0.5, "far": 99.0, "forced": true, "loop": {"at": 0.5, "span": 0.5, "extra": 99.0}},
	{"id": "scraper:trip", "clip": "reel", "long": 0.53, "hit": 0.0, "dmg": 0.0, "after": 0.3, "far": 99.0, "forced": true},
	# (she fallen: with her needle)
	{"id": "scraper:jab", "clip": "jab", "long": 1.0, "hit": JAB_HIT, "dmg": 0.48, "after": 0.55, "far": 4.4, "forced": true},
	{"id": "scraper:lance", "clip": "lance", "long": 60.0, "hit": 0.7, "dmg": 0.8, "after": 0.2, "far": 99.0, "forced": true, "loop": {"at": 0.7, "span": 0.4, "extra": 99.0}},
	{"id": "scraper:stuck", "clip": "nstuck", "long": 1.9, "hit": 0.0, "dmg": 0.0, "after": 0.3, "far": 99.0, "forced": true, "loop": {"at": 0.0, "span": 0.8, "extra": 99.0}},
]
const JAB_HIT := 14.0 / 30.0
const JAB_BLADE := [Vector2(1.6, -0.05), Vector2(4.4, -0.05)]
const RIP_PACE := 5.6
const LANCE_PACE := 7.6
const LANCE_EVERY := 6.5
## THE SHEARS, where they shut: from his arm to their points (tiles before him; to the side they came from), and so far either side of that.
const BLADE := [Vector2(1.0, 0.5), Vector2(3.4, 0.28)]
const WIDE := 0.42
const RATE := 0.86

var _last := 1
var _lance := 3.0
var _far := 0.0
var _ran := 0.0
var _run := 0


## (after one who keeps his distance he comes on at a calm walk, and then all at once he runs: duet.gd `_comes_after`)
static var _calm := GAIT.merged({"pace": 1.4}, true)

func gait() -> Dictionary:
	return _calm if duet != null and duet.keeps_off() else GAIT


func acts() -> Array:
	return ACTS


## 1: the left ones are at it, -1 the right.
func side() -> int:
	return 1 if act != null and int(act["i"]) == 0 else -1


func tick(m, dt: float, _dist: float, hero) -> bool:
	duet.step(dt, hero)
	_lance -= dt
	if act != null:
		return false
	if duet.grieves(m):
		mourns(m, dt)
		return true
	if _goes(m, dt):
		return true
	# (she is on his back, sewing: he holds his ground, and snips from where he stands)
	if duet.at in ["sew", "draw"]:
		if duet.at == "draw":
			m.face = (hero.world - m.world).normalized()
		var f := forced(m)
		if f >= 0:
			start_act(m, ACTS, f, hero)
			return true
		m.state = "chase"
		if mode != "stand":
			_to("stand")
		gt += dt
		_show(m)
		return true
	# (a seam between him and the hero: round its nearer end)
	var end_ = duet.round_seam(m.world, hero.world)
	if end_ != null:
		go(m, end_, 3.4)
	return false


func with_tool() -> Dictionary:
	return {"idle": "nidle", "walk": "nwalk"}


## The snip, he in reach of it: by turns, and now and then twice the same.
func forced(m) -> int:
	var hero = m.mgr.hero
	if m._cd > 0.0 or not hero.alive or duet.at in ["to_line", "to_net", "net", "tied", "to_rip", "rip"] or going() or not duet.may_wind("scraper"):
		return -1
	if hero.world.distance_to(m.world) > (7.5 if armed and _lance <= 0.0 else (4.2 if armed else float(ACTS[0]["far"]))) or not m.sees_hero(hero):
		return -1
	if duet.alone:
		if not armed:
			return -1
		if _lance <= 0.0 and hero.world.distance_to(m.world) > 1.5:
			return ACTS.size() - 2
		return ACTS.size() - 3
	# (one who keeps his distance and runs from him: not at the air behind him)
	if duet.keeps_off() and duet.ahead(HIT / RATE * 0.9).distance_to(m.world) > 4.0:
		return -1
	var s := -_last
	if _run < 1 and randf() < 0.22:
		s = _last
	return 0 if s > 0 else 1


func start(m, a: Dictionary, _hero) -> void:
	act["a"] = 0
	var id := str(a["id"])
	if id in ["scraper:jab", "scraper:lance", "scraper:rip"]:
		m.face = Pair.Facings.axis(m.art, m.face)
	if id == "scraper:jab":
		duet.wind("scraper", 0.5)
	elif id == "scraper:lance":
		_lance = LANCE_EVERY
		_ran = 0.0
		_far = clampf(duet.clear_run(m.world, m.face, 9.0) - 0.4, 0.0, 9.0)
	elif id.begins_with("scraper:snip"):
		duet.wind("scraper", 0.55)
		var s := side()
		_run = _run + 1 if s == _last else 0
		_last = s
		act["rate"] = RATE
		m.face = duet.aims(m, HIT / RATE)
		m.face = Pair.Facings.axis(m.art, m.face) if absf(m.face.angle_to(Pair.Facings.axis(m.art, m.face))) < 0.2 else m.face
	elif id == "scraper:cut":
		if not a1.has("cried"):
			a1["cried"] = 1
			duet._cry("scraper_roar", -4.0)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	match str(a["id"]):
		"scraper:snipl", "scraper:snipr":
			if not crossed(t0, t1, HIT):
				return
			duet._sound("pair_snip")
			duet.shears_shut(m)
			if open_to(hero) and _in_blades(m, hero.world):
				blow(m, hero, float(a["dmg"]) * duet.weight(m) * (0.5 if duet.was_pinned() else 1.0))
				knock(hero, m.world, 0.5)
				hero.kick(3.0)
		"scraper:cut":
			if crossed(t0, t1, float(a["hit"])):
				duet._sound("pair_line")
				duet.cut_through()
		"scraper:rip":
			duet.ripping(m, t1, _dt)
		"scraper:jab":
			if not crossed(t0, t1, JAB_HIT):
				return
			duet._sound("pair_needle")
			var q := _from(m, hero.world)
			if open_to(hero) and Geometry2D.get_closest_point_to_segment(q, JAB_BLADE[0], JAB_BLADE[1]).distance_to(q) <= 0.3 + HERO_R:
				blow(m, hero, float(a["dmg"]))
				knock(hero, m.world, 0.8)
				hero.kick(3.0)
		"scraper:lance":
			if t1 < 0.7:
				return
			var go_ := minf(LANCE_PACE * _dt, _far - _ran)
			_ran += go_
			m.world += m.face * go_
			var q := _from(m, hero.world)
			if int(act["a"]) == 0 and open_to(hero) and q.x > -0.6 and q.x < 4.0 and absf(q.y) < 0.55 + HERO_R:
				act["a"] = 1
				blow(m, hero, float(a["dmg"]))
				knock(hero, m.world - m.face * 0.5, 1.4)
				hero.kick(5.0)
			if _ran >= _far - 0.01:
				# (its point goes into the ground, and stays there)
				duet._sound("pair_stuck")
				duet.told.append("the lance sticks")
				hero.kick(3.0)
				var f: Vector2 = m.face
				begin(m, "scraper:stuck", hero, f)
		"scraper:tied":
			if a1.has("to") and t1 < 0.24:
				var to: Vector2 = a1["to"] - m.world
				slide(m, to * clampf((t1 - t0) / maxf(0.02, 0.24 - t0), 0.0, 1.0))
			elif t1 < 2.0:
				m.world += duet.struggle(t0, t1)


func _from(m, p: Vector2) -> Vector2:
	var d: Vector2 = p - m.world
	return Vector2(d.dot(m.face), d.dot(Duet.left(m.face)))


## How far a place is from the shears as they shut, his own way.
func _in_blades(m, p: Vector2) -> bool:
	var r := Duet.left(m.face) * float(side())
	var d: Vector2 = p - m.world
	var q := Vector2(d.dot(m.face), d.dot(r))
	return Geometry2D.get_closest_point_to_segment(q, BLADE[0], BLADE[1]).distance_to(q) <= WIDE + HERO_R


func end(_m, a: Dictionary, _hero) -> void:
	if str(a["id"]).begins_with("scraper:snip"):
		duet.blows += 1
		if duet.blows >= 2 and duet.at == "":
			duet.blows = 0
			duet.change_places()
