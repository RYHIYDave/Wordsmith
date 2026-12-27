## WHAT THE HERO CAN STRIKE IN THE FLESHMANCER'S NEW FIGHT besides him (flesh_fight.gd), each a monster of the floor's list so that every blow, shot and word
## of the hero's finds it, and with rules of its own (`h2`), a skeleton's body to the game and never shown as one (`shown`): its picture is
## flesh_fight_fx.gd's. What each is: `what`:
##   body   one of his dead lying in the hall: a door, a meal and a soldier; smashed with two or three plain blows
##   cord   a cord of flesh: what he drinks through, or what ties two of his ring; cut with two
##   rib    his rib, standing in the floor; broken with two
##   heart  the hall's heart, pulled down: every blow on it is his
##   hand   the hand that walks
extends RefCounted

const FM := preload("res://scripts/fleshmancer.gd")

var what := ""
var ai = null  # flesh_fight_rules.gd
## (how many plain blows it takes: its life is set by the first that lands, so that it is as many for every hero)
var need := 2.0
var _struck := false
var i := 0
var hits := 0
## (a body: "lie", or getting up by itself since `t0`)
var up := -1.0
# --- the hand that walks ---
var t := 0.0
var act := ""
var at := 0.0
var rest := 0.6
const REACH := 1.25


static func make(rules, m, kind: String, at_: Vector2, plain := 2.0, r := 0.45):
	var mgr = m.mgr
	if not mgr._defs.has("skeleton"):
		return null
	var def: Dictionary = mgr._defs["skeleton"].duplicate()
	if not mgr._figures.has("skeleton"):
		mgr._figures["skeleton"] = m.art.get_script().new(mgr._figures_dir, "skeleton", mgr._info)
	var s = m.get_script().new()
	s.mgr = mgr
	s.setup({"kind": "fleshthing", "x": at_.x, "y": at_.y, "fx": 1.0, "fy": 0.0, "r": r, "life": 100000.0, "maxLife": 100000.0, "dmgMin": m.dmg_min, "dmgMax": m.dmg_max,
		"speed": 0.0, "packId": m.pack_id, "boss": false, "champion": false, "name": ""}, def, mgr._figures["skeleton"])
	var h = load("res://scripts/flesh_fight_things.gd").new()
	h.what = kind
	h.ai = rules
	h.need = plain
	s.h2 = h
	s.xp = 0.0
	s.state = "chase"
	s.dead2 = {}
	mgr.stands.add_child(s)
	mgr.list.append(s)
	return s


## (gone, with nothing of it left)
static func away(s) -> void:
	if s != null and is_instance_valid(s) and not s.is_queued_for_deletion():
		s.dead = true
		FM.gone(s)


func shown(_m) -> Dictionary:
	return {"hide": true}


func held_still(_m) -> bool:
	return true


## What a blow does to it (monster.gd _take).
func takes(m, dmg: float, _skill: int, over_time: bool) -> float:
	if what == "heart":
		ai.heart_struck(dmg, over_time)
		return 0.0
	if not _struck:
		_struck = true
		m.max_life = maxf(1.0, dmg * (need - 0.35))
		m.life = m.max_life
	if not over_time:
		hits += 1
	return dmg


func died(m) -> void:
	m.modulate.a = 0.0
	ai.thing_fell(self, m)
	FM.gone(m)


func step(m, dt: float, hero) -> void:
	if what == "hand":
		_walks(m, dt, hero)


# --- THE HAND THAT WALKS: a little slower than the hero; it rears, and comes down with two fingers --------------------------------------------------
const WIND := 0.55
const CLAW := 0.95
func _walks(m, dt: float, hero) -> void:
	t += dt
	rest -= dt
	var d: Vector2 = hero.world - m.world
	if act == "claw":
		var was := at
		at += dt
		# (it springs on as it comes down: half a tile)
		if at > WIND - 0.2 and at < WIND:
			var on_: Vector2 = m.face * 2.6 * dt
			if m.mgr.clear(m.world.x + on_.x, m.world.y + on_.y, 0.4):
				m.world += on_
		if was < WIND and at >= WIND:
			ai.snd("hand_claw")
			if hero.alive and d.length() < REACH and (d.normalized().dot(m.face) > 0.0 or d.length() < 0.7):
				ai.strike(m, hero, "hand")
		if at >= CLAW:
			act = ""
			rest = 0.9
		return
	if not hero.alive:
		return
	if d.length() < REACH * 0.85 and rest <= 0.0:
		act = "claw"
		ai._note("claw")
		at = 0.0
		m.face = d.normalized()
		return
	if d.length() < REACH * 0.7:
		m.face = d.normalized()
		return
	var v: Vector2 = d.normalized() if m.mgr.sees(m.world, hero.world) and m.mgr.walks(m.world, hero.world) else m.mgr.flow_dir(m.world)
	if v == Vector2.ZERO:
		return
	m.face = v
	var st: Vector2 = v * hero.SPEED * 0.8 * m.slow() * dt
	if m.mgr.clear(m.world.x + st.x, m.world.y, 0.4):
		m.world.x += st.x
	if m.mgr.clear(m.world.x, m.world.y + st.y, 0.4):
		m.world.y += st.y
