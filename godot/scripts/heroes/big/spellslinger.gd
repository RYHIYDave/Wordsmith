## THE SPELLSLINGER'S BIG MOVE: THE DANCE, a channel (six_big.gd): up to 3 seconds he whirls where his thumb leads him, a wand out on either side, and
## whoever a wand sweeps past is shot at: hurt, but pushed, dazed or broken off by no shot (his word, 27 Dec 2026: “remove the knockback or stagger from the spellslingers dance”), they keep coming; nothing grabs, stuns or pushes him; at its end he stands reloaded (heroes/spellslinger.gd dances).
##   HIS OWN PICTURES TURN HIM (big_on, two and a half turns a second, 24 pictures a turn, each side beginning where he already faces): so with them his side stays as it was
##   when he began; let go, he takes the way he will stand in from where the whirl is, a last quarter turn on (big_end); his stand-in is turned round and round by the rules.
extends "res://scripts/heroes/six_big.gd"

const MOVE := {"name": "THE GUNSLINGER'S DANCE", "verb": "DANCE", "icon": "dance", "kind": "channel", "longest": 3.0, "mark": "", "still": 0.1, "cast": "sixbig", "sound_in": ["equip", -3.0],
	"pics": {"big_on": {"fps": 60.0}}}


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
	if h.kit.own() and h.alive and h.kit.danced > 0 and not broken:
		h._turn(Vector2.from_angle(roundf((h.kit.whirling - PI / 2.0) / (PI / 4.0)) * PI / 4.0))
	h.kit.danced_out()
