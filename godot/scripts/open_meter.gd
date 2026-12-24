## HOW MUCH OF A FIGHT THE HERO CAN STRIKE HIM AT ALL (a check's, WS_OPEN=1; monsters.gd _ready): every step of a boss of the new fights, awake and out of his scene, is counted,
## and those in which a blow that reached him would hurt him: a line as he dies. `near`: of those, the ones he stands within four tiles of the hero.
extends Node

const Anew := preload("res://scripts/anew.gd")
var mgr = null
var _of := {}


func _process(dt: float) -> void:
	for m in mgr.list:
		if not is_instance_valid(m) or not (m.boss or m.kind in ["mistwolf", "warchief", "stoker"] or m.champion):
			continue
		var name := Anew.fight_name(m, m.art != null and str(m.art.name).begins_with("turnkey"))
		if not Anew.new_fight(m, name == "turnkey"):
			continue
		var id: int = m.get_instance_id()
		if not _of.has(id):
			_of[id] = {"all": 0.0, "open": 0.0, "near": 0.0, "life": m.max_life}
		var q: Dictionary = _of[id]
		if m.dead:
			if not q.has("told"):
				q["told"] = true
				print("OPEN %s %s: %.0f s, open %.0f (%d%%), near %.0f; his life %d" % [name, mgr.hero.cls, q["all"], q["open"], roundi(100.0 * q["open"] / maxf(0.1, q["all"])), q["near"], roundi(m.max_life)])
			continue
		if m.waits or m.cine != null or m.life >= m.max_life and q["all"] == 0.0 and m.world.distance_to(mgr.hero.world) > 8.0:
			continue
		q["all"] += dt
		var open: bool = mgr.friend_hurts(m) and not m.unseen and not m.passed and not mgr.shut_in(m) and not (m.h2 != null and m.h2.has_method("absorbs") and m.h2.absorbs(m))
		if open:
			q["open"] += dt
			if m.world.distance_to(mgr.hero.world) < 4.0:
				q["near"] += dt
