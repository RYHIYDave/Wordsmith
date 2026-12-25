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
		if Anew.FIGHTS.has(name) and not Anew.new_fight(m, name == "turnkey"):
			continue
		var id: int = m.get_instance_id()
		if not _of.has(id):
			_of[id] = {"moves": 0, "carried": 0, "against": 0, "act": null, "from": m.world, "was": m.world, "hero_was": mgr.hero.world, "path": 0.0, "pressed": 0.0, "hero_pressed": 0.0, "all": 0.0, "open": 0.0, "near": 0.0, "life": m.max_life}
		var q: Dictionary = _of[id]
		if m.dead:
			if not q.has("told"):
				q["told"] = true
				print("OPEN %s %s: %.0f s, open %.0f (%d%%), near %.0f; his life %d" % [name, mgr.hero.cls, q["all"], q["open"], roundi(100.0 * q["open"] / maxf(0.1, q["all"])), q["near"], roundi(m.max_life)])
				print("ROOM " + JSON.stringify({"fight": name, "cls": mgr.hero.cls, "s": roundi(q["all"]), "moves": q["moves"], "carried": q["carried"], "against": q["against"],
					"pressed": snappedf(q["pressed"], 0.1), "hero_pressed": snappedf(q["hero_pressed"], 0.1), "a_minute": roundi(60.0 * q["path"] / maxf(1.0, q["all"]))}))
			continue
		if m.waits or m.cine != null or m.life >= m.max_life and q["all"] == 0.0 and m.world.distance_to(mgr.hero.world) > 8.0:
			continue
		q["all"] += dt
		_room(m, q, dt)
		var open: bool = mgr.friend_hurts(m) and not m.unseen and not m.passed and not mgr.shut_in(m) and not (m.h2 != null and m.h2.has_method("absorbs") and m.h2.absorbs(m))
		if open:
			q["open"] += dt
			if m.world.distance_to(mgr.hero.world) < 4.0:
				q["near"] += dt


## ROOM TO FIGHT: how many of his moves carry him (a tile and more) and how many of those end with him against something; how long he, who would come nearer, or the hero,
## who would walk, stands pressed against something; how far he goes.
func _room(m, q: Dictionary, dt: float) -> void:
	var step: float = m.world.distance_to(q["was"])
	q["was"] = m.world
	if step < 4.0:
		q["path"] += step
	var act = m.h2.get("act") if m.h2 != null else null
	if act == null and m.state == "act":
		act = "act"
	# (the wolf's: what it is at, by name)
	if act == null and m.h2 != null and m.h2.get("ph") is String and m.h2.get("ph") != "prowl":
		act = m.h2.get("ph")
	if typeof(act) != typeof(q["act"]) or (act is String and act != q["act"]) or (act != null and not act is String and not is_same(act, q["act"])):
		if q["act"] != null:
			q["moves"] += 1
			if m.world.distance_to(q["from"]) > 1.0:
				q["carried"] += 1
				if _touches(m.world, minf(m.r, 0.6), true):
					q["against"] += 1
		q["from"] = m.world
		q["act"] = act
	var hero = mgr.hero
	if act == null and step < 0.5 * dt and m.world.distance_to(hero.world) > 2.5 and _touches(m.world, minf(m.r, 0.6), true):
		q["pressed"] += dt
	var hs: float = hero.world.distance_to(q["hero_was"])
	q["hero_was"] = hero.world
	if hero.auto_dir.length() > 0.1 and hs < 0.8 * dt and _touches(hero.world, 0.3, false):
		q["hero_pressed"] += dt


func _touches(at: Vector2, r: float, his: bool) -> bool:
	for k in 8:
		var p := at + Vector2.from_angle(TAU * k / 8.0) * 0.4
		if not (mgr.clear(p.x, p.y, r) if his else mgr.map.fits(p.x, p.y, r)):
			return true
	return false
