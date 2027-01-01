## THE SPELLSLINGER'S BIG MOVE WHILE HE IS DRAWN NEW (first.gd BIG; in place of heroes/big/spellslinger.gd): THE DANCE, a channel (six_big.gd): up to 3 seconds he dances where his thumb leads him, five beats a second, both wands
## out straight on every beat at whoever they find: hurt, but pushed, dazed or broken off by no shot (his word, 27 Dec 2026: “remove the knockback or stagger from the spellslingers dance”), they keep coming; nothing grabs, stuns or pushes him; at its end he stands reloaded (first/spellslinger_kit.gd dances).
##   HE TURNS HIMSELF (spellslinger_kit.gd `dances`): an eighth of the round a picture, between one beat and the next; let go, he comes out of it the way he faces.
extends "res://scripts/heroes/six_big.gd"

const MOVE := {"name": "DANCE", "verb": "DANCE", "icon": "dance", "kind": "channel", "longest": 3.0, "mark": "", "still": 0.1, "cast": "sixbig", "sound_in": ["equip", -3.0]}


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
		h._turn(Vector2.from_angle(h.kit.whirling))
	h.kit.danced_out()
