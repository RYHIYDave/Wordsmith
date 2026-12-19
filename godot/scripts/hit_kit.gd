## THE HIT KIT, FIRST SLICE (docs/art/THE_MEASURE.md, "The hit kit"): four live blows given what the rulebook asks of a hit
## (Movement 7: heavy blows land with a freeze; Hits 3: every hit shows, a heavy blow rocks the struck figure), by the game's own
## measures there: a quick hit as the Warrior's tap lands (held 0.045 s, the screen kicked 2.2), a heavy one as his Smash (held
## 0.1 s, kicked 3.6).
##
## WITH IT ON, only these change:
##   THE MAGE'S WAVE: the moment it first strikes something, held 0.045 s and kicked 2.2, once a wave however many it strikes;
##     each struck one rocked.
##   THE WARRIOR'S TAP (not the warhammer's Smash): each struck one rocked.
##   ROCKED (a quick hit): the struck figure's picture pushed ROCK px along the blow and springing back in ROCK_T; where it
##     truly stands in the fight does not change (monster.gd `rock_v`, `rock_t`, drawn in its _place).
##   THE BRAWLER: his jab and cross held 0.045 s, kicked 2.2, the struck one rocked; his hook, the row's third, held 0.1 s,
##     kicked 3.6, the struck one thrown as ever and flashing white. A hit made again (Finisher's) holds no more: see the last.
##   THE TROLL BRUTE'S SLAM (his rampage's, and his pack leader's, the same move; not the red Guardian's) landing on the hero:
##     held 0.1 s, kicked 4, the hero thrown SLAM_THROW along the blow, flashing as ever.
##   HOLDS NEVER CHAIN: no hold within NO_CHAIN s of the last, whatever lands (fx.gd hold, hold_for).
## Nothing else: no damage, no reach, no timing of any move.
##
## THE SWITCH: OFF (pictures first: his yes to the films, docs/art/measure/kit_*.gif). `--hitkit=1` for a run (main.gd _ready,
## through test_switches.gd); off, the game is exactly as before it.
extends RefCounted

static var ON := false

const QUICK := {"hold": 0.045, "kick": 2.2}
const HEAVY := {"hold": 0.1, "kick": 3.6}
const SLAM := {"hold": 0.1, "kick": 4.0}
## (how far the hero is thrown by the slam, tiles: hero.gd knock; 0.4 of a tile is 8 game px on the screen, as the log has it)
const SLAM_THROW := 0.4
## (the rock: game px along the blow, and how long it takes to spring back, s)
const ROCK := 3.0
const ROCK_T := 0.12
const NO_CHAIN := 0.3

const Iso := preload("res://scripts/iso.gd")


## A quick hit's or a heavy one's hold and kick (the hold as fx.gd's, which never chains with the kit on).
static func land(h, k: Dictionary) -> void:
	h.kick(float(k["kick"]))
	if h.monsters != null and h.monsters.fx != null:
		h.monsters.fx.hold_for(float(k["hold"]))


## The struck one rocked along `way` (a way in the world): its picture only.
static func rock(m, way: Vector2) -> void:
	if not is_instance_valid(m) or m.dead:
		return
	var s: Vector2 = Iso.to_screen(way.x, way.y)
	if s.length() < 0.001:
		return
	# (picture pixels, two to a game pixel)
	m.rock_v = (s.normalized() * ROCK * 2.0).round()
	m.rock_t = ROCK_T


## Where the struck one's picture is drawn from its place: pushed at once, eased back.
static func rock_of(m) -> Vector2:
	if m.rock_t <= 0.0:
		return Vector2.ZERO
	# (the push whole for its first third, then eased back)
	var k: float = clampf(m.rock_t / ROCK_T * 1.5, 0.0, 1.0)
	return (m.rock_v * (k * k * (3.0 - 2.0 * k))).round()


## THE MAGE'S WAVE strikes `m` (kit.gd _shot_hit): the first it strikes holds and kicks, each it strikes rocked.
static func wave(h, p: Dictionary, m) -> void:
	if not ON or p.get("look", "") != "wave":
		return
	var way := Vector2(float(p.get("vx", 0.0)), float(p.get("vy", 0.0)))
	if way.length() < 0.001:
		way = m.world - h.world
	rock(m, way)
	if not p.get("kit_held", false):
		p["kit_held"] = true
		land(h, QUICK)


## THE WARRIOR'S TAP lands on `struck` (hero.gd _strike), not the warhammer's Smash.
static func tap(h, i: int, sid: String, struck: Array, way: Vector2) -> void:
	if not ON or h.cls != "warrior" or i != 0 or sid == "smash":
		return
	for o in struck:
		rock(o, way)


## THE BRAWLER'S PUNCH `id` lands on `o` from `from` (heroes/brawler.gd).
static func punch(h, o, id: String, from: Vector2) -> void:
	if not ON or not is_instance_valid(o):
		return
	if id == "jab" or id == "cross":
		rock(o, o.world - from)
		land(h, QUICK)
	elif id == "hook":
		if not o.dead:
			o._flash = maxf(o._flash, 0.2)
		land(h, HEAVY)


## THE TROLL BRUTE'S SLAM (monster.gd, the rampage's) lands on the hero, from `from`.
static func slam(m, hero, from: Vector2) -> void:
	if not ON or not is_instance_valid(hero) or not hero.alive:
		return
	var way: Vector2 = hero.world - from
	hero.knock(way.normalized() if way.length() >= 0.01 else -hero.face, SLAM_THROW)
	hero.kick(float(SLAM["kick"]))
	if m.mgr != null and m.mgr.fx != null:
		m.mgr.fx.hold_for(float(SLAM["hold"]))
