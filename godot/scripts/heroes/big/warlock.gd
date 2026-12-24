## THE WARLOCK'S BIG MOVE: HELLGATE, the Demon's (big/demon.gd), but he does not sink: he walks at 40% while he holds it, and it bursts where the thumb put it.
extends "res://scripts/heroes/big/demon.gd"

const MOVE_OWN := {
	"walk": 0.4, "go": 0.16, "still": 0.0,
	"pics": {"big_in": {"list": 20, "from": 0, "to": 14}, "big_1": {"list": 20, "from": 12, "to": 17, "fps": 12.0}, "big_go": {"list": 20, "from": 22, "to": 28},
		"big_end": {"list": 20, "from": 29, "to": 52}},
}


func sinks() -> bool:
	return false


func alight(m) -> void:
	h.kit._hell_on(m, h.avg_hit(0, 1.0))
