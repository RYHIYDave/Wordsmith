## THE BOSS FOUGHT AGAIN, CHECKED (--only=bossretry [--bossretry=1]; main.gd BOSS_RETRY, boss_fight_begun, retry_here, _retry_wake;
## doors.gd _outside; monsters.gd remake). For the Warden (floor 1), the Headsman (floor 2) and the Ossuary Amalgamation (floor 4), a
## Normal hero with 1,000 gold as he came into the floor: one of the floor's monsters struck dead and 100 gold and a word found; he
## walks into the boss's hall (the gate falls behind him), the fight goes on a while, the boss hurt and what he calls up on the floor;
## he falls.
##   ON: the screen says he wakes outside the boss's hall, the cost the share of 1,000 assets/boss_retry.json says; its button: he
##   is up at the spot (outside the hall, on clear floor), his life full; the boss one, at his own place, at full life, waiting; what
##   he called up gone; the gate up; the monster struck dead still dead; the word and the found gold kept, the share taken; the save
##   as written at the fall the same. Then he walks in again: the gate falls, and the boss is at full life as the fight begins.
##   A HARDCORE hero falls in the Warden's fight: lost as before. A fall on an endless level: as before. OFF (--bossretry=0): the
##   screen is today's ("You wake in town.", what he found lost).
## Pictures of the Warden's case (WS_BOSSRETRY_STRIP=1 for every step at the screen's size).
## A line a thing; the last, "BOSSRETRY: N checks, M wrong".
extends RefCounted

const Save := preload("res://scripts/save.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const FLOOR_OF := {"warden": 1, "headsman": 2, "amalgam": 4}

var M
var h
var dir := ""
var n := 0
var bad := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("BOSSRETRY %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _boss():
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss and not m.dead:
			return m
	return null


func _gate() -> Dictionary:
	for d in M._doors.map.doors:
		if d["kind"] == "bossgate":
			return d
	return {}


## A spot well inside the boss's hall, on the line through the gate's middle.
func _inside(d: Dictionary, k: float) -> Vector2:
	var mid := Vector2(d["middle"]["x"], d["middle"]["y"])
	var c := float(d["plane"]) - float(d["out"]) * k
	return Vector2(mid.x, c) if d["alongX"] else Vector2(c, mid.y)


## He walks (at a walk's pace, a frame at a time) from where he is to `to`.
func _walk_to(to: Vector2) -> void:
	var t := 0.0
	while h.world.distance_to(to) > 0.1 and t < 6.0:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		h.world = h.world.move_toward(to, 4.0 * dt)
		h.face = (to - h.world).normalized() if h.world.distance_to(to) > 0.01 else h.face


func _snap(name: String) -> void:
	if OS.get_environment("WS_BOSSRETRY_STRIP") == "1" or name.begins_with("warden"):
		await M._snap(dir.path_join("bossretry_%s.png" % name))


## He falls, and the screen comes up: whether it did.
func _falls() -> bool:
	h.unhurt = false
	h._invuln = 0.0
	h.life = 0.0
	h._fall()
	var t := 0.0
	while t < 4.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if M._mini.open == "death":
			return true
	return false


## Back up after a fall the check does not press through (Hardcore, endless, off): as the check's own, not as the game.
func _up_again() -> void:
	M._mini.show_panel("")
	M.get_tree().paused = false
	M._fell_for = -1.0
	M.fall_retry = false
	h.revive(0.0)


## Onto floor f as a Normal hero with 1,000 gold as he came in.
func _onto(f: int) -> void:
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", f))
	M.loot.derive()
	M.hero_mode = "normal"
	M.in_endless = false
	M.loot.gold = 1000
	await M.go_to("floor%d" % f, "down")
	await M._wait(1.0)
	M.loot.derive()
	h.life = h.max_life
	h.unhurt = true


## Into the boss's hall: the gate falls behind him, and the fight begins (and goes on `secs`, the hero unharmed).
func _into_fight(secs: float) -> bool:
	var d := _gate()
	if d.is_empty():
		return false
	h.world = _inside(d, -3.0)
	await M._wait(0.3)
	await _walk_to(_inside(d, 3.5))
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
	return int(d["want"]) == 0


func _case(kind: String) -> void:
	var f: int = FLOOR_OF[kind]
	await _onto(f)
	var b = _boss()
	if b == null or b.kind != kind:
		_line(false, "%s: floor %d laid with him as its boss (found %s)" % [kind, f, "none" if b == null else b.kind])
		return
	var rec: Dictionary = {}
	for r in M._monsters.boss_recs:
		if str(r["m"]["kind"]) == kind:
			rec = r
	var at0: Vector2 = Vector2(rec["m"]["x"], rec["m"]["y"]) if not rec.is_empty() else b.world
	# (one of the floor's own struck dead, far from the hall; 100 gold and a word found)
	var gone = null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.boss and not m.dead and m.world.distance_to(b.world) > 25.0:
			gone = m
			break
	if gone != null:
		gone.life = 1.0
		gone.hurt(1e9)
	var gone_id: int = int(gone.id) if gone != null else -1
	M.loot.gold += 100
	var word0 := int(M.loot.words.get("power", 0))
	M.loot.words["power"] = word0 + 1
	await M._wait(0.5)
	# (into the hall; the fight; the boss hurt; what he calls up on the floor)
	var fell: bool = await _into_fight(4.5)
	b = _boss()
	if b != null:
		b.life = b.max_life * 0.45
		if kind == "warden":
			M._monsters.summon(b)
		elif kind == "amalgam":
			# (a Bone Mite of his, as his skulls' bones gather: amalgam.gd _form_mite)
			var Am := preload("res://scripts/amalgam.gd")
			var o = Am.new_monster(M._monsters, preload("res://scripts/monster.gd"), Am.MITE_DEF, b.world + Vector2(2.0, 0.5), Vector2(1, 0), b.pack_id, 1.0)
			Am.put(M._monsters, o)
		else:
			M._monsters.call_up("skeleton", b.world + Vector2(1.5, 0.5), b.pack_id, Vector2(1, 0))
	await M._wait(1.5)
	if kind == "warden" and b != null:
		# (for the pictures: he steps up to the Warden, in the light, the boss's bar under half)
		await _walk_to(b.world + (h.world - b.world).normalized() * 2.5)
		await M._wait(0.4)
		await _snap("warden_1_fight")
	var adds := 0
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not M.retry.get("before", {}).has(int(m.id)):
			adds += 1
	_line(fell and not M.retry.is_empty() and adds > 0, "%s: into his hall, the gate fallen behind him (%s), the fight begun (%s), the boss at %.0f%%, %d called up" % [kind, fell, not M.retry.is_empty(), 100.0 * b.life / b.max_life if b != null else -1.0, adds])
	var spot: Vector2 = M.retry.get("spot", Vector2.ZERO)
	var before: Dictionary = (M.retry.get("before", {}) as Dictionary).duplicate()
	# (he falls)
	var up: bool = await _falls()
	await M._wait(0.3)
	if kind == "warden":
		await _snap("warden_2_fallen")
	var di: Dictionary = M.death_info()
	var want_share := floori(1000.0 * M.retry_gold_share())
	var saved: Dictionary = M.retry_save()
	_line(up and M.fall_retry and di["line"] == "You wake outside the boss's hall." and int(M.fall_lost.get("share", -1)) == want_share and int(saved.get("gold", -1)) == 1100 - want_share,
		"%s: he falls: \"%s\" \"%s\", its button \"%s\"; the save as it will stand: gold %d (want %d)" % [kind, di["line"], di["after"], di["button"], int(saved.get("gold", -1)), 1100 - want_share])
	# (the button)
	M._mini._press("death")
	await M._wait(0.6)
	if kind == "warden":
		await _snap("warden_3_woken")
	var d := _gate()
	var hall: Dictionary = M._doors.map.room(int(d["room"]))
	_line(h.alive and h.life >= h.max_life - 0.01 and h.world.distance_to(spot) < 0.6 and not FloorMap.in_room(hall, h.world) and M._monsters.clear(h.world.x, h.world.y, 0.3),
		"%s: he is up at the spot %s (%.2f from it), outside the hall, on clear floor, life %.0f of %.0f" % [kind, str(spot), h.world.distance_to(spot), h.life, h.max_life])
	var bosses: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss and not m.is_queued_for_deletion())
	var nb = bosses[0] if bosses.size() == 1 else null
	_line(nb != null and not nb.dead and absf(nb.life - nb.max_life) < 0.01 and nb.world.distance_to(at0) < 0.01 and nb.state == "sleep",
		"%s: the boss one (%d), at full life (%s), at his own place (%.2f off), asleep (%s)" % [kind, bosses.size(), "%.0f/%.0f" % [nb.life, nb.max_life] if nb != null else "-", nb.world.distance_to(at0) if nb != null else -1.0, nb.state if nb != null else "-"])
	var left := 0
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.is_queued_for_deletion() and not m.boss and not before.has(int(m.id)):
			left += 1
	_line(int(d["want"]) == 1 and left == 0 and M.retry.is_empty(), "%s: the hall as before the fight: the gate up (%s), none he called up left (%d)" % [kind, int(d["want"]) == 1, left])
	var still_dead: bool = gone == null or (is_instance_valid(gone) and gone.dead and M._monsters.list.has(gone))
	_line(still_dead and gone_id >= 0, "%s: the floor's dead still dead (monster %d)" % [kind, gone_id])
	_line(int(M.loot.words.get("power", 0)) == word0 + 1 and int(M.loot.gold) == 1100 - want_share,
		"%s: what he found kept (the word: %s), the gold %d (1,100 less the share %d)" % [kind, int(M.loot.words.get("power", 0)) == word0 + 1, int(M.loot.gold), want_share])
	# (he walks in again: the fight begins anew, the boss at full life)
	h.unhurt = true
	await _walk_to(_inside(d, 3.5))
	await M._wait(1.2)
	if kind == "warden":
		await _snap("warden_4_again")
	var b2 = _boss()
	_line(int(d["want"]) == 0 and b2 != null and absf(b2.life - b2.max_life) < 0.01 and not M.retry.is_empty(),
		"%s: he walks in again: the gate falls (%s), the boss at full life as the fight begins (%s)" % [kind, int(d["want"]) == 0, "%.0f/%.0f" % [b2.life, b2.max_life] if b2 != null else "-"])
	await M._wait(2.5)
	if kind == "warden" and b2 != null:
		await _walk_to(b2.world + (h.world - b2.world).normalized() * 2.5)
		await M._wait(0.3)
		await _snap("warden_5_fight_again")


func run(main, hero, out: String) -> void:
	M = main
	h = hero
	dir = out
	var on: bool = M.BOSS_RETRY
	print("BOSSRETRY: the switch %s; goldShare %.2f" % ["on" if on else "off", M.retry_gold_share()])
	if on:
		for kind in ["warden", "headsman", "amalgam"]:
			await _case(kind)
		# HARDCORE: lost as before
		await _onto(1)
		M.hero_mode = "hardcore"
		await _into_fight(2.0)
		var up: bool = await _falls()
		var di: Dictionary = M.death_info()
		_line(up and not M.fall_retry and di["title"] == "YOU DIED" and di["button"] == "New run", "hardcore: he falls in the Warden's fight: %s, \"%s\"" % [di["title"], di["button"]])
		_up_again()
		# ENDLESS: as before (a fall on an endless level is the hero's end)
		await _onto(1)
		await _into_fight(2.0)
		M.in_endless = true
		up = await _falls()
		di = M.death_info()
		_line(up and not M.fall_retry and di["title"] == "YOU DIED", "endless: he falls in a boss's fight on an endless level: %s, \"%s\"" % [di["title"], di["button"]])
		M.in_endless = false
		_up_again()
	else:
		# OFF: today's fall exactly
		await _onto(1)
		M.loot.gold += 100
		await _into_fight(2.0)
		var up: bool = await _falls()
		var di: Dictionary = M.death_info()
		var want: Dictionary = {"items": 0, "words": 0, "gold": 100, "share": 250}
		_line(up and not M.fall_retry and di["line"] == "You wake in town." and di["button"] == "Back to town" and M.fall_lost == want,
			"off: he falls in the Warden's fight: \"%s\" \"%s\", \"%s\"; what it costs %s (want %s)" % [di["line"], di["after"], di["button"], str(M.fall_lost), str(want)])
		_up_again()
	print("BOSSRETRY: %d checks, %d wrong" % [n, bad])
