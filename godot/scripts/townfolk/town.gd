## WHAT THE OASIS TOWN'S KINDS SHARE, on dunefolk/folk.gd's running (deal.gd says who they are): the place each keeps when it is not in a blow,
## how many things may burn near him, the marks where a blow will fall.
extends "res://scripts/dunefolk/folk.gd"

const Deal := preload("res://scripts/townfolk/deal.gd")
const Fx := preload("res://scripts/townfolk/fx.gd")
## (no more than five things burning near him at one time: a run counts only from its first flame on, and one more may be under way, so
## the next is begun only while there are fewer than this)
const BURNING := 4
var _push := Vector2.ZERO
var _push_in := 0


func fx(m):
	return Fx.of(m.mgr)


## Whether one more fire may be lit near him.
func may_burn(m, hero) -> bool:
	return fx(m).burning(hero.world) < BURNING


## THE ROOM IT KEEPS: a way off whoever stands nearer than a body's breadth to it, him most of all (reckoned every fifth frame).
func room(m, hero, wide := 1.0, off_him := 1.5) -> Vector2:
	_push_in -= 1
	if _push_in <= 0:
		_push_in = 5
		_push = Vector2.ZERO
		for o in m.mgr.list:
			if not is_instance_valid(o) or o == m or o.dead or o.held_in:
				continue
			var d: Vector2 = m.world - o.world
			var w: float = wide + (0.7 if o.kind == "town_camel" else 0.0)
			if absf(d.x) < w and absf(d.y) < w and d.length() < w:
				_push += (d.normalized() if d.length() > 0.02 else Vector2.from_angle(m.own_seed * TAU)) * (1.0 - d.length() / w) * 1.6
		_push = _push.limit_length(1.6)
	var h: Vector2 = m.world - hero.world
	var v := _push
	if h.length() < off_him:
		v += (h.normalized() if h.length() > 0.02 else Vector2.from_angle(m.own_seed * TAU)) * (1.0 - h.length() / off_him) * 3.0
	return v


## (the town has stone for a floor: the dead lie as any floor's do, and fade)
func died(_m) -> void:
	pass


## The way on to him: straight, where it sees him and is near; else by the floor's own field.
func toward(m, hero, near := 6.0) -> Vector2:
	var to: Vector2 = hero.world - m.world
	if to.length() < near and m.sees_hero(hero):
		return to.normalized()
	return m.mgr.flow_dir(m.world)


## Pink on the floor where a blow of its act will fall, filling as it comes: a circle, or any shape by its corners (tiles). Gone as it lands,
## or if it is stopped.
func ring(m, at: Vector2, r: float, secs: float, bound := true) -> void:
	peril(m, "town:ring", at, {"hit": secs, "dur": secs, "a": r, "bound": bound})


func shape(m, pts: Array, secs: float, bound := true) -> void:
	peril(m, "town:shape", pts[0], {"hit": secs, "dur": secs, "pts": pts, "bound": bound})


## A blow of its own on him: `mult` of its measure. Whether it landed.
func lands(m, hero, mult: float, way: Vector2, far: float, shake: float) -> bool:
	if not open_to(hero) or not Deal.may(m):
		return false
	m.harm_hero(hero, m._roll() * mult)
	if way != Vector2.ZERO:
		hero.knock(way.normalized(), far)
	hero.kick(shake)
	fx(m).spark(hero)
	return true


## A frame of a list of its own that goes round and round.
func round_of(m, list: String, secs: float) -> Dictionary:
	return {"list": list, "i": floori(secs * FPS) % maxi(1, m.art.count(0, list))}


func broken(m, _a: Dictionary, _hero) -> void:
	Deal.unbook(m)
	m.mgr.perils.list = m.mgr.perils.list.filter(func(p): return not (p.get("src") == m and str(p.get("a1", "")).begins_with("town:")))
