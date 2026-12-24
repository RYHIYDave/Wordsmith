## THE CANNONEER'S BIG MOVE: THE BIG ONE, a charge (six_big.gd): the ring put up to 9 tiles off, 2, 3 or 4 wide; let go, the shot throws him back 1, 2 or 3
## tiles, nothing touching him till he lands (what the ball does: heroes/cannoneer.gd _go, _lands).
extends "res://scripts/heroes/six_big.gd"

const MOVE := {"name": "THE BIG ONE", "verb": "FIRE THE BIG ONE", "icon": "cbig", "mark": "ring", "place": true, "reach": 9.0, "near": 1.0, "go": [0.21, 0.21, 0.3, 0.39], "still": 0.15,
	"safe": true, "cast": "sixbig", "sound_in": ["equip", -3.0]}
var _back := Vector2.ZERO
var _left := 0.0
var _all := 0.0


func shaped() -> void:
	var K = h.kit
	D["go"] = (MOVE["go"] as Array).map(func(x): return float(x) + lands())
	D["r"] = [K.ring_r(1), K.ring_r(1), K.ring_r(2), K.ring_r(3)]


func go(n: int, at: Vector2) -> void:
	super(n, at)
	_back = -h.face
	_all = float(h.kit.N["back"][maxi(0, n - 1)])
	_left = _all


func going(dt: float, _k: float) -> void:
	# (thrown from the moment of the shot)
	if t < lands():
		return
	var by_: float = minf(_left, _all / maxf(0.05, float(_go_for) - lands()) * dt)
	h._slide(_back * by_)
	_left -= by_


func landed(_n: int) -> void:
	h._slide(_back * _left)
	_left = 0.0
	h.kit.comes_down()
