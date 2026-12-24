## A JACKAL OF THE RIFT'S HORDE (rift_play.gd PLACES "dunes"): the dunes' own (dunefolk/jackal.gd), its leap as it is there; but a horde does
## not go round him waiting its turn: it comes straight in, and leaps whenever it is ready.
extends "res://scripts/dunefolk/jackal.gd"

const NEAR := 1.7


func tick(m, dt: float, dist: float, hero) -> bool:
	if m.state == "act" or act != null or not hero.alive:
		return false
	var to: Vector2 = hero.world - m.world
	var way: Vector2 = to / dist if dist > 0.01 else m.face
	var los: bool = m.sees_hero(hero)
	if los and m._cd <= 0.0 and dist <= 3.4 and dist >= 0.8:
		start_act(m, ACTS, 0, hero)
		return true
	if los and dist <= NEAR:
		if mode != "stand":
			_to("stand")
		gt += dt
		m.face = way
		_show(m)
		return true
	if not los or dist > 6.0:
		way = m.mgr.flow_dir(m.world)
		if way == Vector2.ZERO:
			return false
	gone_by(m, way, m.speed * m.slow() * m.rage(), dt, float(GAIT["pace"]))
	_show(m)
	return true
