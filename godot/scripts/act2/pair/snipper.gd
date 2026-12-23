## THE SCRAPER, IN THE FIGHT AS IT WAS DRAWN (floor 13, painted anew): he cuts. His plain blow, the SNIP: one of his shears goes back, left or right, and they
## dart out and shut; the side they came from is bare after, and one slips in there. His part of what they do together is told him by duet.gd.
extends "res://scripts/act2/pair/hand.gd"

const GAIT := {"pace": 2.0, "cycle": 1.0 / 12.0, "setOff": 0.0, "halt": 0.0, "stopAt": 2.7, "slack": 0.5, "trueBack": true}
## (src/art/pair_anew_moves.ts SNIP, LINE_CUT, NET, TIED)
const HIT := 13.0 / 30.0
const ACTS := [
	{"id": "scraper:snipl", "clip": "snipl", "long": 0.86, "hit": HIT, "dmg": 1.0, "after": 0.5, "far": 3.5, "forced": true},
	{"id": "scraper:snipr", "clip": "snipr", "long": 0.86, "hit": HIT, "dmg": 1.0, "after": 0.5, "far": 3.5, "forced": true},
	{"id": "scraper:cut", "clip": "cut", "long": 1.3, "hit": 0.62, "dmg": 0.0, "after": 0.35, "far": 99.0, "forced": true},
	{"id": "scraper:net", "clip": "net", "long": 60.0, "hit": 0.7, "dmg": 0.0, "after": 0.4, "far": 99.0, "forced": true, "loop": {"at": 0.7, "span": 0.5, "extra": 99.0}},
	{"id": "scraper:tied", "clip": "tied", "long": 2.4, "hit": 0.0, "dmg": 0.0, "after": 0.3, "far": 99.0, "forced": true},
]
## THE SHEARS, where they shut: from his arm to their points (tiles before him; to the side they came from), and so far either side of that.
const BLADE := [Vector2(1.0, 0.5), Vector2(3.4, 0.28)]
const WIDE := 0.42
const RATE := 0.86

var _last := 1
var _run := 0


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


func spawned(m) -> void:
	duet = Duet.of(m)


## 1: the left ones are at it, -1 the right.
func side() -> int:
	return 1 if act != null and int(act["i"]) == 0 else -1


func tick(m, dt: float, _dist: float, hero) -> bool:
	duet.step(dt, hero)
	if act != null:
		return false
	if _goes(m, dt):
		return true
	return false


## The snip, he in reach of it: by turns, and now and then twice the same.
func forced(m) -> int:
	var hero = m.mgr.hero
	if m._cd > 0.0 or not hero.alive or duet.at in ["to_line", "to_net", "net"] or going():
		return -1
	if hero.world.distance_to(m.world) > float(ACTS[0]["far"]) or not m.sees_hero(hero):
		return -1
	var s := -_last
	if _run < 1 and randf() < 0.22:
		s = _last
	return 0 if s > 0 else 1


func start(m, a: Dictionary, _hero) -> void:
	act["a"] = 0
	var id := str(a["id"])
	if id.begins_with("scraper:snip"):
		var s := side()
		_run = _run + 1 if s == _last else 0
		_last = s
		act["rate"] = RATE
		m.face = Pair.Facings.axis(m.art, m.face) if absf(m.face.angle_to(Pair.Facings.axis(m.art, m.face))) < 0.2 else m.face
	elif id == "scraper:cut":
		if not a1.has("cried"):
			a1["cried"] = 1
			m.mgr.voice("scraper_roar", 0.0, -4.0)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	match str(a["id"]):
		"scraper:snipl", "scraper:snipr":
			if not crossed(t0, t1, HIT):
				return
			duet._sound("snip")
			if open_to(hero) and _in_blades(m, hero.world):
				blow(m, hero, float(a["dmg"]) * duet.weight(m))
				knock(hero, m.world, 0.5)
				hero.kick(3.0)
		"scraper:cut":
			if crossed(t0, t1, float(a["hit"])):
				duet._sound("snip", 4.0)
				duet._sound("up")
				duet.cut_through()
		"scraper:tied":
			if a1.has("to") and t1 < 0.24:
				var to: Vector2 = a1["to"] - m.world
				slide(m, to * clampf((t1 - t0) / maxf(0.02, 0.24 - t0), 0.0, 1.0))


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
