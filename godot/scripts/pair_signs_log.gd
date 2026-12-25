## For the films of the pair (check_pair_anew.gd, check_from_far.gd): each move that strikes a place on the ground, told on the log at half its warning: `SIGN <picture> <move> <where the hero is, tiles off>`.
extends RefCounted

static var _was := {}

static func step(D, hero) -> void:
	if D == null:
		return
	var now := {}
	if D.at == "falls":
		now["the sheet"] = D.t / D.SHEET_FLIES
	if D.at == "net":
		now["the net"] = D.t / D.NET_TAUT
	if not D.hem.is_empty() and D.hem["state"] == "slack":
		now["the hem pulled"] = float(D.hem["t"]) / 0.7
	for m in [D.sa, D.ql]:
		if D.up(m) and m.h2.act != null:
			var a: Dictionary = m.h2.acts()[int(m.h2.act["i"])]
			if str(a["id"]).get_slice(":", 1) in ["snipl", "snipr", "rip", "jab", "lance", "stab", "pin", "hem", "swing", "whirl"]:
				now[str(a["id"]).get_slice(":", 1)] = float(m.h2.act["t"]) / float(a["hit"])
	for k in now:
		if float(_was.get(k, 0.0)) < 0.5 and float(now[k]) >= 0.5 and float(now[k]) < 1.0:
			print("SIGN %d %s %.1f" % [Engine.get_frames_drawn(), k, minf(hero.world.distance_to(D.sa.world) if D.up(D.sa) else 99.0, hero.world.distance_to(D.ql.world) if D.up(D.ql) else 99.0)])
	_was = now
