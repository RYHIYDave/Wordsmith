## For the films of the pair, the Cantor and the Crier (check_pair_simple.gd, check_from_far.gd, check_cantor_fight.gd, check_crier_fight.gd): each move that strikes a place on the ground, told on the log at half its warning: `SIGN <picture> <move> <where the hero is, tiles off>`.
extends RefCounted

static var _was := {}

static func step(D, hero) -> void:
	if D == null:
		return
	var now := {}
	for q in D.now:
		now[q["id"]] = float(q["k"])
	for k in now:
		if float(_was.get(k, 0.0)) < 0.5 and float(now[k]) >= 0.5 and float(now[k]) < 1.0:
			print("SIGN %d %s %.1f" % [Engine.get_frames_drawn(), k, minf(hero.world.distance_to(D.sa.world) if D.up(D.sa) else 99.0, hero.world.distance_to(D.ql.world) if D.up(D.ql) else 99.0)])
	_was = now


## (each move of the other two that strikes a place: from when its mark lies, to when it strikes, s into the move)
const MARKS := {"cantor:toll": [0.15, 0.9], "cantor:sand": [0.4, 2.2], "cantor:bellow": [0.0, 1.0], "cantor:point": [0.34, 1.04], "cantor:chord": [0.25, 2.0]}

static func one(m, hero) -> void:
	var now := {}
	if is_instance_valid(m) and not m.dead and m.h2 != null and m.h2.has_method("signs"):
		for q in m.h2.signs():
			now[q["key"]] = float(q["k"])
	elif is_instance_valid(m) and not m.dead and m.h2 != null and m.h2.act != null:
		var id := str(m.h2.acts()[int(m.h2.act["i"])]["id"])
		if MARKS.has(id):
			now[id.get_slice(":", 1)] = (float(m.h2.act["t"]) - float(MARKS[id][0])) / (float(MARKS[id][1]) - float(MARKS[id][0]))
	for k in now:
		if float(_was.get(k, 0.0)) < 0.5 and float(now[k]) >= 0.5 and float(now[k]) < 1.0:
			print("SIGN %d %s %.1f" % [Engine.get_frames_drawn(), k, hero.world.distance_to(m.world)])
	_was = now
