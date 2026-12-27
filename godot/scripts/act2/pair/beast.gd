## WHAT THE LOBSTER AND THE CRANE HAVE IN COMMON (floor 13's double boss, painted anew: pair_anew.gd; duet.gd runs their fight). Neither decides anything by itself: the duet says, frame by
## frame, where each is, which way it looks and which picture of which list it shows; one of the two strikes, the other gets out of the way. An act1.gd kind as before (its blow, its words, its slowing).
extends "res://scripts/act1/act1.gd"

const Pair := preload("res://scripts/pair_anew.gd")
const Duet := preload("res://scripts/act2/pair/duet.gd")
## (they do not call out: monster.gd call_out)
const CALLS := {}
var duet = null
## What it shows: [list, picture]; how high it is off the ground (game pixels); how much later in depth it is drawn (tiles); up in the sky, not seen and not reached.
var pic: Array = ["idle", 0]
var high := 0.0
var later := 0.0
var gone := false
## (its own clock; how far its legs have gone round, tiles)
var clock := 0.0
var trod := 0.0


## Tiles a second as it goes about, and tiles a round of its legs (src/art/lobster_moves.ts WALK, crane_moves.ts CWALK).
func pace() -> float:
	return 2.9


func round_() -> float:
	return 2.0


func spawned(m) -> void:
	kind_ = m.kind
	duet = Duet.of(m)
	# (no ring of dots under it: shadows.gd)
	m.set_meta("own_ring", true)


func own_sound(_m, _id: String) -> bool:
	return true


func flash_k(_m) -> float:
	return 0.0


func gait() -> Dictionary:
	return {"pace": pace(), "cycle": 1.0, "setOff": 0.0, "halt": 0.0, "stopAt": 4.0, "slack": 1.0, "trueBack": true}


## (nothing of act1.gd's own running: the duet does it all)
func step(m, dt: float, hero) -> void:
	_struck = m.struck_t
	clock += dt
	m.state = "chase"
	duet.step(dt, hero)


func shown(m) -> Dictionary:
	if m.dead:
		var t: float = m._dead_for
		if t < float(_ending[3]):
			at_(m, _ending[0], float(_ending[1]) + t * float(_ending[2]))
		else:
			at_(m, "die", t - float(_ending[3]) + float(_ending[4]))
		return {"list": pic[0], "i": pic[1]}
	if gone:
		return {"hide": true}
	return {"list": pic[0], "i": pic[1]}


func lift(_m) -> float:
	return high


func over(_m) -> float:
	return later


## (their entrance: a sheet on a line has no round shade under it)
var no_round := false

## (it has an oval of its own size under it, and in the air it throws its outline: duet.gd _step_ovals, _air_shades)
func shadowless(_m) -> bool:
	return true


## Seen whatever stands between (corn, washing): all through their entrance, and by whoever is in their yard (sight.gd).
func seen_by(m) -> bool:
	return m.cine != null and is_instance_valid(m.cine) and not m.cine.waiting or m.mgr.hero != null and m.world.distance_to(m.mgr.hero.world) < 13.0


## (the signs of its words over its head: not up in the air, nor over the hero in the claw)
func badges_off() -> bool:
	return gone or high > 3.0 or duet != null and duet.at == "claw" and not duet.ph in ["creep", "grab"]


func aloft(_m) -> bool:
	return gone or high > 0.5 or duet != null and duet.passes(_m)


func reachable(_m) -> bool:
	return not gone and high < 40.0


func life_floor(m) -> float:
	# (it does not fall out of the sky dead; nor, the last of the two, before it has gone wild once)
	return 1.0 if gone or high > 6.0 or duet != null and duet.rages_yet(m) else 0.0


## Its soft side: thrown on its side, stuck fast, dizzy in its crater, every blow counts for more (duet.gd OPEN).
func weighs(m, dmg: float, _skill: int, over_time: bool) -> float:
	if duet == null:
		return dmg
	duet.weighed(m, dmg, over_time)
	return dmg * duet.open_k(m)


## IT ENDS FROM WHERE IT IS, and does not jump onto its feet for it: a list that leads over into its end, from which second of it, how fast, for how long; and the second its end begins at. (The last of the
## two always falls so: he on his side, her beak in the ground: duet.gd rages_yet.)
var _ending := ["", 0.0, 1.0, 0.0, 0.0]

func ends_from(_m, _list: String, _t: float) -> Array:
	return ["", 0.0, 1.0, 0.0, 0.0]


func died(m) -> void:
	_ending = ends_from(m, str(pic[0]), float(pic[1]) / maxf(1.0, m.art.fps(pic[0]))) if m.art != null and not pic.is_empty() else ends_from(m, "", 0.0)
	high = 0.0
	later = 0.0
	if duet != null:
		duet.fell(m)


# --- its pictures ---

## List `l` at `t` seconds, held at its last.
func at_(m, l: String, t: float) -> void:
	pic = [l, clampi(int(t * m.art.fps(l) + 0.001), 0, maxi(0, m.art.count(0, l) - 1))]


## List `l` round and round.
func round_of(m, l: String, t: float) -> void:
	pic = [l, posmod(int(t * m.art.fps(l) + 0.001), maxi(1, m.art.count(0, l)))]


func stands(m) -> void:
	round_of(m, "idle", clock)


## Its legs going, `by` tiles more (less than 0: backwards).
func treads(m, by: float) -> void:
	trod += by
	var n: int = m.art.count(0, "walk")
	pic = ["walk", posmod(int(trod / round_() * n), n)]


# --- for the checks that measure a fight (check_boss_profile.gd) ---

var kind_ := ""
## Each move: [how often used, how often it struck him].
var hits: Dictionary:
	get:
		return duet.count if duet != null else {}


func read_acts() -> Array:
	return Duet.acts_of(kind_)


func read_act():
	return duet.act_of(kind_) if duet != null else null


func told_now() -> Array:
	return duet.born_now(kind_) if duet != null else []


## (stuck, on his side, dizzy: a hand that shoots stands and shoots now: check_from_far.gd)
func stands_open() -> bool:
	return duet != null and duet.open_k(duet.sa if kind_ == "scraper" else duet.ql) > 1.0


func asks_swipe(_hero, react: float) -> bool:
	return duet != null and duet.asks_swipe(react)
