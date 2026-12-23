## THE HORNET, the walking herd's own as it is (folk_hornet.gd), on the forest's side of the camp's war.
extends "res://scripts/jungle/folk_hornet.gd"

func reachable(_m) -> bool:
	return true


func aloft(_m) -> bool:
	return false


func takes(m) -> float:
	S.struck(m)
	return super(m)


func pace(m) -> float:
	return super(m) * S.pace_of(m)


func to_him(m, who) -> Vector2:
	return super(m, who) if m.get_meta("at_him", true) else (who.world - m.world).normalized()


func step(m, dt: float, who) -> void:
	if act == "" and S.under(m.world, 0.35) and m.state != "sleep":
		var o: Vector2 = S.out_of(m.world)
		go(m, o, 5.0, dt, 0.2)
		look(o)
		return
	super(m, dt, who)
