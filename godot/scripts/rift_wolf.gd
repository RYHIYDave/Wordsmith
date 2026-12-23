## THE RIFT'S GUARDIAN IN THE COLD (rift_play.gd): the great wolf of floor 9 (act1/mistwolf.gd) with only the moves it needs, drawn in ink on
## paper (assets/rift/winterwolf), its marks the game's own warned circles, so that none of floor 9's films are wanted here:
##   ITS BITE (within 2.6 tiles): coiled and held, and at him: at 0.66 s whoever is in the circle before it, x1.
##   ITS LEAP (2 to 6.5 tiles; every 5.5 s): crouched, the circle where it will land marked at once; it is off the floor from 0.66 s and lands
##     at 0.9 s, x1.22. Nothing reaches it in the air.
##   ITS HOWL, once, from half its life: a last pack comes over the rim (rift_play.gd last_pack).
extends "res://scripts/act1/mistwolf.gd"

const MOVES := [
	{"id": "winterwolf:bite", "clip": "attack", "long": 1.6, "hit": 0.66, "dmg": 1.0, "cooldown": 0.0, "first": 0.5, "after": 0.6, "near": 0.0, "far": 2.6},
	{"id": "winterwolf:leap", "clip": "lunge", "long": 1.8, "hit": 0.66, "dmg": 1.22, "cooldown": 5.5, "first": 1.6, "after": 0.7, "near": 2.0, "far": 6.5},
	{"id": "winterwolf:howl", "clip": "howl", "long": 3.1, "hit": 0.9, "dmg": 0.0, "cooldown": 99.0, "first": 0.0, "after": 0.6, "near": 0.0, "far": 14.0},
]
const BITE_R := 1.0
const LAND_R := 1.7
const OFF := 0.66
const LAND := 0.9

var rift = null
var howled := false
var _from := Vector2.ZERO
var _to_at := Vector2.ZERO


func acts() -> Array:
	return MOVES


func can(m, a: Dictionary, _dist: float, _los: bool) -> bool:
	return not howled and m.life < m.max_life * 0.5 if a["id"] == "winterwolf:howl" else true


func start(m, a: Dictionary, hero) -> void:
	var to: Vector2 = hero.world - m.world
	var d := to.length()
	var way: Vector2 = to / d if d > 0.01 else m.face
	m.face = way
	_from = m.world
	match move_of(a["id"]):
		"bite":
			var at: Vector2 = m.world + way * minf(2.0, maxf(1.2, d))
			m.mgr.perils.warn(at.x, at.y, BITE_R, float(a["hit"]), m._roll(), m)
		"leap":
			# (it lands on whole floor, as near where he stands as there is)
			_to_at = _from
			for k in 12:
				var at: Vector2 = _from + way * d * (1.0 - k / 12.0)
				if m.mgr.clear(at.x, at.y, 0.42):
					_to_at = at
					break
			m.mgr.perils.warn(_to_at.x, _to_at.y, LAND_R, LAND, m._roll() * float(a["dmg"]), m)
		"howl":
			howled = true


func end(_m, _a: Dictionary, _hero) -> void:
	pass


func tick(_m, _dt: float, _dist: float, _hero) -> bool:
	return false


func _flying() -> bool:
	return act != null and MOVES[act["i"]]["id"] == "winterwolf:leap" and float(act["t"]) >= OFF and float(act["t"]) <= LAND


func reachable(m) -> bool:
	return not (m.state == "act" and _flying())


func aloft(m) -> bool:
	return m.state == "act" and _flying()


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	match move_of(a["id"]):
		"bite":
			carried(m, tiles(carry_of(CARRY["bite"], t1) - carry_of(CARRY["bite"], t0), WK))
			if crossed(t0, t1, a["hit"]):
				beat(m, hero, "bite")
		"leap":
			if t1 >= OFF and t0 < LAND:
				# (its pictures carry it 200 of its own lengths by themselves: tiles 5.6; here it goes where its mark is)
				m.world = _from.lerp(_to_at, smoothstep(0.0, 1.0, clampf((t1 - OFF) / (LAND - OFF), 0.0, 1.0)))
			if crossed(t0, t1, LAND):
				hero.kick(9.0)
				sound(m, "slam", 0.7)
				if rift != null and is_instance_valid(rift):
					rift.landed(m.world)
		"howl":
			if crossed(t0, t1, a["hit"]):
				sound(m, "boss_roar", 0.8)
				beat(m, hero, "howl")
				if rift != null and is_instance_valid(rift):
					rift.last_pack()
