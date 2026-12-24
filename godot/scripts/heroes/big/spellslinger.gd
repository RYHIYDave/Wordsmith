## THE SPELLSLINGER'S BIG MOVE: THE DANCE, a channel (six_big.gd): up to 3 seconds he spins where his thumb leads him, eight shots a second into all round
## him; nothing grabs, stuns or pushes him; at its end he stands reloaded (heroes/spellslinger.gd dances).
##   HIS OWN PICTURES TURN HIM (big_on, one turn a second at 24 a second, each side beginning where he already faces): so with them his side stays as it was
##   when he began; his stand-in is turned round and round by the rules.
extends "res://scripts/heroes/six_big.gd"

const MOVE := {"name": "THE GUNSLINGER'S DANCE", "verb": "DANCE", "icon": "repeat", "kind": "channel", "longest": 3.0, "mark": "", "still": 0.1, "cast": "sixbig", "sound_in": ["equip", -3.0],
	"pics": {"big_on": {"fps": 24.0}}}


func shaped() -> void:
	D["longest"] = float(MOVE["longest"]) + (h.kit._secs("big_in") if h.kit.own() else 0.0)


func turn_to(want: Vector2, dt: float) -> void:
	if not h.kit.own():
		super(want, dt)


func pour(dt: float) -> void:
	if not h.kit.own():
		h._turn(Vector2.from_angle(t * TAU * 1.6))
	h.kit.dances(dt, _way, dir)


func ended(broken: bool) -> void:
	super(broken)
	h.kit.danced_out()
