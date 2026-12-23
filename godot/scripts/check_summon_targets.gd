## CHECKS: WHAT GOES FOR THE ENEMY ON ITS OWN GOES FOR THE DROWNED EYE'S TENTACLES (`--only=summontargets`; monsters.gd friend_sees,
## friend_hurts; act1/colossus.gd sighted, ward_up; heroes/tinkerer.gd, heroes/warlock.gd, companions.gd). His words, 1 Dec 2026:
## “the contraptions from the tinkerer dont shoot at the drowned eyes tentacles”; then “i dont think the golem shoots at them either.
## but if you tap and hold it will shoot the big shot at the tentacle”.
## A Normal hero of level 17 goes down to floor 10, is carried across to the Swamp Colossus's stone and stands near its back edge
## while his fight goes on; he strikes nothing himself. Then, by `--cls`:
##   tinkerer (the default): her Golem whistled out beside her, its small shots counted at what it goes for, and the tentacles'
##     life taken by it alone; her Contraptions thrown down before her, their bolts (her pick ENERGY) and then their little bombs (BOMBS),
##     each alone, the tentacles' life taken by them; in his third phase, while an obelisk burns, none of it wasted on him (no blow of
##     theirs turned by his ward); with the obelisks out, his eye struck by them;
##   warlock: his Bound Demon torn out beside him, its rakes at the tentacles, the tentacles' life taken by it; in his third phase,
##     while they burn, nothing at him; with the obelisks out, at him;
##   ranger: her two companions (with both companion talents: the hawk and the bat), their bites at the tentacles; in his third
##     phase as the others.
## With `--touch=1`, his own lock-on with fingers (touch.gd) too: a tentacle; in his third phase nothing while the obelisks burn, him
## once they are out. Never at his body in phases 1 and 2, where nothing reaches him. A line a step and the sum, SUMMONTARGETS.
extends RefCounted

const F := preload("res://scripts/act1/colossus_fight.gd")

var M
var h
var dir := ""
var n := 0
var bad: Array = []
var S := Vector2.ZERO
# (what the friends went for, counted from what the kit says it did: kit._say is watched)
var aimed := {}


func _line(ok: bool, what: String, shot := "") -> void:
	n += 1
	if not ok:
		bad.append(n)
	if shot != "" and dir != "":
		await M._snap(dir + "/st%02d_%s.png" % [n, shot])
	print("SUMMONTARGETS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _secs(s: float) -> void:
	await M._wait(s)


func _boss():
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss and m.kind == "eye":
			return m
	return null


func _fight():
	var b = _boss()
	return b.h2.a1.get("fight") if b != null and b.h2 != null else null


## His tentacles standing now, the monsters the fight keeps for them.
func _arms() -> Array:
	var b = _boss()
	var out: Array = []
	if b == null or b.h2 == null:
		return out
	for t in (b.h2.a1.get("arms", {}) as Dictionary).values():
		if is_instance_valid(t) and not t.dead:
			out.append(t)
	return out


func _arms_life() -> float:
	var s := 0.0
	for t in _arms():
		s += t.life
	return s


## The hero kept whole and where he stands, striking nothing, for `secs`: his fight going on round him.
func _hold(secs: float, at: Vector2, keep := Callable()) -> void:
	var t := 0.0
	while t < secs:
		h.life = h.max_life
		h.world = at
		h.auto_attack = false
		if keep.is_valid():
			keep.call()
		_watch()
		await M.get_tree().process_frame
		t += 1.0 / 30.0


## The fight's tentacles standing and to be struck (phase 1 or 2, in the fight).
func _arms_up() -> bool:
	var f = _fight()
	if f == null or f.mode != "fight" or f.ph == 3:
		return false
	for t in _arms():
		if t.h2.reachable(t):
			return true
	return false


## Each phase's tentacles killed as a player's blows would, till his third phase.
func _to_phase3() -> void:
	var f = _fight()
	var t := 0.0
	while t < 120.0 and f != null and not (f.ph == 3 and f.mode == "fight"):
		h.life = h.max_life
		for a in _arms():
			if f.mode == "fight" and a.h2 != null and a.h2.reachable(a):
				a.hurt(1e9)
		await _secs(0.25)
		t += 0.25


## Where the hero stands: on his stone, near its back edge, between the tentacles' roots.
func _spot() -> Vector2:
	return F.stone_to_world(S, F.STONE["w"] / 2.0, 1.6)


## What a point is: one of his tentacles, his body, or something else.
func _what_at(at: Vector2) -> String:
	for a in _arms():
		if a.world.distance_to(at) <= a.r + 0.4:
			return "arm"
	var b = _boss()
	if b != null and b.world.distance_to(at) <= b.r + 0.4:
		return "eye"
	return "else"


func _what(m) -> String:
	if m == null or not is_instance_valid(m):
		return "none"
	if m.kind == "eye" and m.h2 != null and m.h2.a1.has("arm"):
		return "arm"
	if m.kind == "eye":
		return "eye"
	return "else"


func _add(k: String) -> void:
	aimed[k] = int(aimed.get(k, 0)) + 1


## Each frame, what the friends set about: the Golem's small shots (its cannon act begun, and at what), the Contraptions' little
## bombs (each lobbed, and where it is going), the Bound Demon's rakes, the companions' bites.
var _was := {}
var _vials_seen: Array = []
func _watch() -> void:
	var K = h.kit
	if K == null:
		return
	if K.get("golems") != null:
		for g in K.golems:
			var key := "g%d" % int(g["id"])
			if g["act"] == "cannon" and _was.get(key) != "cannon":
				_add("golem:" + _what(g["target"]))
			_was[key] = g["act"]
	if K.get("vials") != null:
		for v in K.vials:
			if v.get("bomb", false) and not _vials_seen.has(v):
				_vials_seen.append(v)
				_add("bomb:" + _what_at(Vector2(v["x1"], v["y1"])))
	if K.get("bound") != null and not (K.bound as Dictionary).is_empty():
		var b: Dictionary = K.bound
		if b["act"] == "rake" and _was.get("bound") != "rake":
			_add("demon:" + _what(b["target"]))
		_was["bound"] = b["act"]
	if M._companions != null:
		for p in M._companions.pets:
			var key := "p%s" % str(p.get("kind", ""))
			if p.get("act") == "bite" and _was.get(key) != "bite":
				_add("pet:" + _what(p.get("target")))
			_was[key] = p.get("act")


func _count(k: String) -> int:
	return int(aimed.get(k, 0))


func run(main, hero, d: String) -> void:
	preload("res://scripts/heroes/tinkerer_turrets.gd").off_for("check_summon_targets")
	preload("res://scripts/heroes/ranger_bow.gd").off_for("check_summon_targets")
	M = main
	h = hero
	dir = d
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "tinkerer"
	M.set_class(cls, true)
	var loot = M.loot
	loot.ring_lit = true
	loot.furnace = "done"
	loot.meld = "open"
	loot.meld_taught = true
	loot.level = 17
	loot.taught = true
	loot.cleared = 9
	loot.derive()
	h.walked = 100.0
	h.unhurt = true
	M.way_depth = 10
	var q6 = M.quest610
	q6.feather = "given"
	q6.pieces = 7
	M.go_to("floor10", "down")
	await M._w_until(func(): return M.place == "floor10" and not M._going, 4.0)
	await _secs(1.4)
	if M.sight != null:
		M.sight.see_all()
	h.life = h.max_life
	var boss = _boss()
	for m in M._monsters.list:
		if is_instance_valid(m) and m != boss and not m.boss:
			m.dead = true
			m.queue_free()
	await _secs(0.3)
	h.world = M._free_near(Vector2(float(M.map.landing["x"]), float(M.map.landing["y"])) + Vector2(0.3, 0.3))
	S = Vector2(float(M.map.stone["cx"]), float(M.map.stone["cy"]))
	await M._w_until(func(): return F.on_stone_or_jetty(F.world_to_stone(S, h.world.x, h.world.y)), 5.0)
	await _secs(1.0)
	h.world = _spot()
	await M._w_until(func(): return _arms_up(), 12.0)
	await _hold(0.6, _spot())
	var f = _fight()
	await _line(_arms_up(), "floor 10 (%s), on his stone: his fight begun, phase %d, his tentacles standing (%d)" % [cls, f.ph if f != null else 0, _arms().size()], "arms_up")
	# (what is between them: the line from where he stands to each tentacle, over his stone and the water)
	for a in _arms():
		print("SUMMONTARGETS .. tentacle at (%.2f, %.2f), r %.2f: in sight of him %s; its tile %d" % [a.world.x, a.world.y, a.r, M._monsters.sees(h.world, a.world), M.map.tile(floori(a.world.x), floori(a.world.y))])
	# (his own lock-on with fingers: a tentacle, not his body out of reach)
	var lk = _lock()
	if not (lk is String):
		await _line(lk != null and _what(lk) == "arm", "his own lock-on with fingers (AUTO AIM) takes %s" % ("a tentacle" if _what(lk) == "arm" else ("his body" if _what(lk) == "eye" else "nothing")))
	match cls:
		"tinkerer":
			await _tinkerer()
		"warlock":
			await _warlock()
		"ranger":
			await _ranger()
	print("SUMMONTARGETS: %d of %d (%s)%s" % [n - bad.size(), n, cls, "" if bad.is_empty() else " (wrong: %s)" % str(bad)])


## His own lock-on with fingers (touch.gd _lock_update, his phone's AUTO AIM), taken afresh where he stands: what it locks onto, or
## null; "" without fingers.
func _lock():
	var T = M._touch
	if T == null or not T.on:
		return ""
	T.lock = null
	return T._lock_update(0.0)


## The slot of his move `id` on his bar, or -1.
func _slot(id: String) -> int:
	for i in 4:
		if h.loadout.id(i) == id:
			return i
	return -1


## Phase 3's two halves: while the obelisks burn, nothing of the friends' wasted on him (no blow of theirs turned by his ward);
## then with the three set out, his eye struck by them alone. `out` puts the friends out again as they were (the checks' own).
func _phase3(who: String, keys: Array, out: Callable) -> void:
	await _to_phase3()
	var boss = _boss()
	var f = _fight()
	var P = M.quest610.pillars
	var at := F.stone_to_world(S, F.STONE["w"] / 2.0, 7.6)
	h.world = at
	out.call()
	await _hold(0.5, at)
	var lit: int = P.burning() if P != null else 0
	aimed = {}
	var ward0 = boss.h2.a1.get("wardHit")
	var life0: float = boss.life
	await _hold(7.0, at)
	var at_eye := 0
	for k in keys:
		at_eye += _count(k + ":eye")
	var turned: bool = boss.h2.a1.get("wardHit") != ward0
	await _line(f.ph == 3 and lit == 3 and at_eye == 0 and not turned and absf(boss.life - life0) < 0.01, "his third phase, the three obelisks burning (%d), his ward up: %s wasted nothing on him (%d set about him, his ward turned %s; his life %.0f, was %.0f)" % [lit, who, at_eye, "one" if turned else "none", boss.life, life0], "p3_warded")
	var lk = _lock()
	if not (lk is String):
		await _line(lk == null, "while they burn, his own lock-on with fingers takes nothing (%s), not him behind his ward" % _what(lk))
	for i in 3:
		P.set_piece(i)
	await _hold(0.6, at)
	out.call()
	aimed = {}
	# (his life taken in the window, counted as it drops)
	var acc := {"lost": 0.0, "last": boss.life}
	await _hold(9.0, at, func() -> void:
		if boss.life < float(acc["last"]):
			acc["lost"] = float(acc["lost"]) + float(acc["last"]) - boss.life
		acc["last"] = boss.life)
	var lost: float = acc["lost"]
	at_eye = 0
	for k in keys:
		at_eye += _count(k + ":eye")
	lk = _lock()
	if not (lk is String):
		await _line(lk == boss, "his ward down, his own lock-on with fingers takes him (%s)" % _what(lk))
	await _line(P.siege_broken() and at_eye > 0 and lost > 0.0, "the three set, his ward down: %s set about his eye %d times, his life %.0f taken (%.0f of %.0f left)" % [who, at_eye, lost, boss.life, boss.max_life], "p3_struck")


func _tinkerer() -> void:
	var K = h.kit
	var gi := _slot("golem")
	print("SUMMONTARGETS .. her bar: %s, %s, %s; the Golem's slot %d" % [h.loadout.id(0), h.loadout.id(1), h.loadout.id(2), gi])
	var at := _spot()
	# --- HER GOLEM, alone ---
	K.golems = []
	K.contraptions.clear()
	K.vials.clear()
	K._whistle(gi, at, 1.0, 1)
	aimed = {}
	var a0 := _arms_life()
	await _hold(9.0, at)
	var lost := a0 - _arms_life()
	await _line(_count("golem:arm") >= 2 and _count("golem:eye") == 0 and lost > 0.0, "her Golem whistled out beside her: its small shots at his tentacles %d, at his body %d, at anything else %d; the tentacles' life taken %.0f (of %.0f)" % [_count("golem:arm"), _count("golem:eye"), _count("golem:else"), lost, a0], "golem")
	K.golems = []
	await _hold(0.5, at)
	# --- HER CONTRAPTIONS, their pick ENERGY ---
	h.talents = ["bombsaway", "contraptions"]
	h.picks["contraptions"] = "energy"
	h.talents_changed()
	var cs: Array = [F.stone_to_world(S, F.STONE["w"] / 2.0 - 2.5, 1.2), F.stone_to_world(S, F.STONE["w"] / 2.0 + 2.5, 1.2), F.stone_to_world(S, F.STONE["w"] / 2.0, 2.8)]
	var throw := func() -> void:
		K.contraptions.clear()
		K.vials.clear()
		for c in cs:
			K._throw_contraption(0, h.world, c, 1.0)
	throw.call()
	await _hold(float(K._C()["set"]) + 0.2, at)
	a0 = _arms_life()
	await _hold(5.0, at)
	lost = a0 - _arms_life()
	await _line(K.contraptions.size() == 3 and lost > 0.0, "her Contraptions thrown down before her (%d), their pick ENERGY: the tentacles' life taken by their bolts alone %.0f (of %.0f)" % [K.contraptions.size(), lost, a0], "con_energy")
	# --- their pick BOMBS ---
	h.picks["contraptions"] = "bombs"
	h.talents_changed()
	throw.call()
	await _hold(float(K._C()["set"]) + 0.2, at)
	aimed = {}
	a0 = _arms_life()
	await _hold(5.0, at)
	lost = a0 - _arms_life()
	await _line(_count("bomb:arm") >= 2 and _count("bomb:eye") == 0 and lost > 0.0, "their pick BOMBS: their little bombs lobbed at his tentacles %d, at his body %d, elsewhere %d; the tentacles' life taken %.0f (of %.0f)" % [_count("bomb:arm"), _count("bomb:eye"), _count("bomb:else"), lost, a0], "con_bombs")
	# --- HIS THIRD PHASE: the Golem and the Contraptions out together ---
	await _phase3("her Golem and her Contraptions", ["golem", "bomb"], func() -> void:
		K.golems = []
		K._whistle(gi, h.world, 1.0, 1)
		throw.call())


func _warlock() -> void:
	var K = h.kit
	var at := _spot()
	h.talents = ["bounddemon"]
	h.talents_changed()
	var full: float = float(preload("res://scripts/heroes/warlock.gd").W["pact"]["full"])
	var tear := func() -> void:
		K.bound = {}
		K.pact = full
		K._tear_out()
	var keep := func() -> void:
		K.pact = full
	tear.call()
	aimed = {}
	var a0 := _arms_life()
	await _hold(9.0, at, keep)
	var lost := a0 - _arms_life()
	await _line(_count("demon:arm") >= 2 and _count("demon:eye") == 0 and lost > 0.0, "his Bound Demon torn out beside him: its rakes at his tentacles %d, at his body %d, at anything else %d; the tentacles' life taken %.0f (of %.0f)" % [_count("demon:arm"), _count("demon:eye"), _count("demon:else"), lost, a0], "demon")
	await _phase3("his Bound Demon", ["demon"], tear)


func _ranger() -> void:
	var at := _spot()
	h.talents = ["huntcompanion", "wildcompanion"]
	h.talents_changed()
	aimed = {}
	var a0 := _arms_life()
	await _hold(9.0, at)
	var lost := a0 - _arms_life()
	var kinds: Array = M._companions.pets.map(func(p): return str(p["kind"]))
	await _line(_count("pet:arm") >= 2 and _count("pet:eye") == 0 and lost > 0.0, "her companions out (%s): their bites at his tentacles %d, at his body %d, at anything else %d; the tentacles' life taken %.0f (of %.0f)" % [", ".join(kinds), _count("pet:arm"), _count("pet:eye"), _count("pet:else"), lost, a0], "pets")
	await _phase3("her companions", ["pet"], func() -> void: pass)
