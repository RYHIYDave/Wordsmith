## THE SALT FLAT'S OWN THREE (the desert's last floor), what they share: young.gd (the worm's young), crab.gd, cultist.gd, on the dunes' running
## (dunefolk/folk.gd) and behind its switch. Painted by src/art/saltfolk_*.ts, baked by tools/godot_bake_saltfolk.ts into assets/saltfolk/.
##   ONE PACK, ONE BLOW AT A TIME: a blow is begun only if it would fall GAP seconds or more from every other its pack has begun (`may`), and
##     one that comes too close all the same (a chill, a stagger between) does him nothing (folk.gd hit_hero asks `fair`).
##   THE WATER: `wet` lays what a thing does to it (salt_fx.gd), only where it can be seen.
extends "res://scripts/dunefolk/folk.gd"

const Fx := preload("res://scripts/saltfolk/salt_fx.gd")
## (seconds a blow is told before it falls, at the least; between two blows of one pack)
const GAP := 0.42
static var _due := {}


## The flat itself (salt.gd), or null on another ground.
static func flat(m):
	var main = m.mgr.main
	return main.desert if main != null and main.desert != null and main.desert.has_method("salt_at") else null


static func clock(m) -> float:
	return float(m.mgr.perils._clock)


static func pack_of(m) -> String:
	return "%d:%d" % [m.mgr.get_instance_id(), m.pack_id]


## Whether its blow may fall `secs` from now; if so it is written down.
static func may(m, secs: float) -> bool:
	var now := clock(m)
	var L: Array = _due.get(pack_of(m), []).filter(func(q): return q[0] > now - 1.0 and q[0] < now + 6.0 and q[1] != m.get_instance_id())
	for q in L:
		if absf(float(q[0]) - now - secs) < GAP:
			_due[pack_of(m)] = L
			return false
	L.append([now + secs, m.get_instance_id()])
	_due[pack_of(m)] = L
	return true


## (its blow broken off: another may have its moment)
static func give_up(m) -> void:
	_due[pack_of(m)] = _due.get(pack_of(m), []).filter(func(q): return q[1] != m.get_instance_id())


## Whether a place on the floor is on his screen, or nearly.
static func seen(m, at: Vector2) -> bool:
	if m.mgr.hero == null:
		return false
	var d := Iso.to_screen(at.x, at.y) - Iso.to_screen(m.mgr.hero.world.x, m.mgr.hero.world.y)
	return absf(d.x) < 720.0 and absf(d.y) < 420.0


## `kind`: splash, jump, shards, crack (salt_fx.gd); `size` its reach, picture pixels.
static func wet(m, kind: String, at: Vector2, size: float, way := Vector2(1, 0)) -> void:
	if not seen(m, at):
		return
	var to := Iso.to_screen(way.x, way.y) * Vector2(1, 2)
	var x = Fx.make(kind, Iso.to_screen(at.x, at.y), size, to)
	if kind == "crack":
		var S = flat(m)
		(S.flats if S != null and S.flats != null else m.mgr.stands).add_child(x)
	else:
		m.mgr.stands.add_child(x)


static func ripple(m, at: Vector2, size: float, strong := 1.0) -> void:
	var S = flat(m)
	if S != null and seen(m, at):
		S.ring(at, size, 0.0, strong)


## Dry salt at a place (its picture is ragged and cracked: a crack in it is no water).
static func dry(m, at: Vector2) -> bool:
	var S = flat(m)
	if S == null:
		return false
	var n := 2 if S.salt_at(at) != null else 0
	for v in [Vector2(0.35, 0), Vector2(-0.35, 0), Vector2(0, 0.35), Vector2(0, -0.35)]:
		if n >= 2:
			return true
		if S.salt_at(at + v) != null:
			n += 1
	return n >= 2


func gait() -> Dictionary:
	return {"pace": 1.0, "cycle": 1.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 1.0, "slack": 0.2, "trueBack": true}


## How far up the screen (picture pixels) the hero stands from it: more than 0, he is in front of it, drawn after it.
static func before_it(m) -> float:
	var h = m.mgr.hero
	return Iso.to_screen(h.world.x, h.world.y).y - Iso.to_screen(m.world.x, m.world.y).y if h != null else 0.0


## (a frame of a list of its own, with no act running: {list, i})
func at_frame(list: String, t: float) -> Dictionary:
	return {"list": list, "i": floori(t * FPS)}


func died(_m) -> void:
	pass


## Its body is off the floor at once.
static func cleared(m) -> void:
	m._dead_for = maxf(m._dead_for, m.BODY_LIES)
