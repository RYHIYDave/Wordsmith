## THE QUILL, IN THE FIGHT AS IT WAS DRAWN (floor 13, painted anew): she sews. Her part of what they do together is told her by duet.gd: her end of the net; and
## blind under a sheet that came down on her, she staggers about till she is struck five times or shakes it off.
extends "res://scripts/act2/pair/hand.gd"

const GAIT := {"pace": 1.65, "cycle": 1.0 / 8.0, "setOff": 0.0, "halt": 0.0, "stopAt": 2.4, "slack": 0.6, "trueBack": true}
const ACTS := [
	{"id": "quill:net", "clip": "net", "long": 60.0, "hit": 0.7, "dmg": 1.0, "after": 0.4, "far": 99.0, "forced": true, "loop": {"at": 0.7, "span": 0.5, "extra": 99.0}},
	{"id": "quill:tied", "clip": "tied", "long": 2.4, "hit": 0.0, "dmg": 0.0, "after": 0.3, "far": 99.0, "forced": true},
	{"id": "quill:blind", "clip": "blind", "long": 3.4, "hit": 0.0, "dmg": 0.0, "after": 0.5, "far": 99.0, "forced": true, "loop": {"at": 0.0, "span": 1.6, "extra": 99.0}},
]

var _high := 0.0
var _stagger := Vector2.ZERO
var _turns := 0.0
var _life := 0.0


## (while he is under the sheet she keeps off, a shadow at its edge)
static var _off := GAIT.merged({"stopAt": 3.4, "slack": 0.8}, true)

func gait() -> Dictionary:
	return _off if duet != null and duet.at == "under" else GAIT


func acts() -> Array:
	return ACTS


func spawned(m) -> void:
	duet = Duet.of(m)


## In the air as she crosses the hall: low, a few wingbeats.
func aloft(_m) -> bool:
	return _high > 0.05


func _in_air(_m) -> bool:
	return _high > 0.05


func lift(_m) -> float:
	return 17.0 * _high


func life_floor(_m) -> float:
	return 1.0 if _high > 0.3 else 0.0


func tick(m, dt: float, _dist: float, hero) -> bool:
	duet.step(dt, hero)
	_high = move_toward(_high, 1.0 if _go != null else 0.0, dt * 5.0)
	if act != null:
		return false
	return _goes(m, dt)


func shown(m) -> Dictionary:
	if _high > 0.12 and act == null and not m.dead and m.art.has("fly"):
		return {"list": "fly", "i": int(duet.clock * 20.0) % maxi(1, m.art.count(0, "fly"))}
	return {}


func start(m, a: Dictionary, _hero) -> void:
	if str(a["id"]) == "quill:blind":
		_life = float(m.get_meta("struck_n", 0))
		_turns = 0.0


func acting(m, a: Dictionary, t0: float, t1: float, dt: float, _hero) -> void:
	match str(a["id"]):
		"quill:tied":
			if a1.has("to") and t1 < 0.24:
				var to: Vector2 = a1["to"] - m.world
				slide(m, to * clampf((t1 - t0) / maxf(0.02, 0.24 - t0), 0.0, 1.0))
		"quill:blind":
			_turns -= dt
			if _turns <= 0.0:
				_turns = randf_range(0.5, 0.9)
				_stagger = Vector2.from_angle(randf() * TAU)
			m.face = m.face.slerp(_stagger, clampf(dt * 5.0, 0.0, 1.0)).normalized()
			slide(m, m.face * 1.3 * dt)
			if float(m.get_meta("struck_n", 0)) - _life >= float(Duet.BLIND_BLOWS) or t1 >= float(a["long"]) - 0.02:
				duet._rags(m.world, 12)
				duet._sound("cloth", -6.0)
				let_go(m)
