## A RAIDER OF THE RIFT'S HORDE (rift_play.gd PLACES "dunes"): the dunes' own (dunefolk/raider.gd), his cut and his spring back as they are
## there; but he does not go round him waiting his turn: he comes straight in, again and again.
extends "res://scripts/dunefolk/raider.gd"


func tick(m, dt: float, dist: float, hero) -> bool:
	if m.state != "act" and act == null and float(a1["back"]) < 0.0 and hero.alive:
		a1["in"] = 1
		if dist <= 1.75 and m._cd > 0.0:
			# (there, his arm not yet ready: he stands before him)
			m.face = (hero.world - m.world) / maxf(0.01, dist)
			if mode != "stand":
				_to("stand")
			gt += dt
			_show(m)
			return true
	return super.tick(m, dt, dist, hero)
