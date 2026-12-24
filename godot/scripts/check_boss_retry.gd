## THE BOSS FOUGHT AGAIN, CHECKED (--only=bossretry [--bossretry=1]; main.gd BOSS_RETRY, boss_fight_begun, retry_here, _retry_wake,
## _clear_spot, _wake_lines; doors.gd _outside; monsters.gd remake). For each boss asked (WS_BOSSRETRY_KINDS, a comma list; the
## kinds of main.gd RETRY_KINDS by default; one not among them tried through RETRY_TRY), a Normal hero with 1,000 gold as he came
## into the boss's floor: one of the floor's monsters struck dead and 100 gold and a word found; into the boss's fight (through his
## gate, or out on his ground till the boss meets him); the boss hurt and one of the floor's kinds called up beside him; he falls.
##   ON: the screen says he wakes outside the boss's hall, the cost a quarter of 1,000; its button: he is up, out of the hall (or out
##   of the boss's reach on open ground), nothing living of the floor's within WAKE_CLEAR, life full; every boss of the floor one
##   each, at his own place, at full life, asleep; what was called up gone; the gate up (the ground not met); the dead still dead;
##   the word and the found gold kept, the quarter taken once; the line of what it cost said, not under a lesson's panel. Then he
##   goes in again: the fight begins anew, every boss at full life.
##   A HARDCORE hero falls in the Warden's fight: lost as before. A REAL ENDLESS LEVEL (floor 1 as endless level 1): as before. OFF
##   (--bossretry=0): the screen is today's.
##   --only=bossretry_live (the game saving): he falls in the Warden's fight and the game is closed on the YOU FELL card and opened
##   again; then he falls again, presses Fight again, and the game is closed and opened again: where he is, his gold, the floor.
## Pictures of the Warden's case and of anything new (WS_BOSSRETRY_STRIP=1: every boss's).
## A line a thing; the last, "BOSSRETRY: N checks, M wrong".
extends RefCounted

const Save := preload("res://scripts/save.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const Profile := preload("res://scripts/check_boss_profile.gd")
const BossGround := preload("res://scripts/act1/boss_ground.gd")

## (bossretry_live: 0 before the first close, 1 after it, 2 after the second)
static var stage := 0

var M
var h
var dir := ""
## (static, so that the live check's count runs on through the game begun again)
static var n := 0
static var bad := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("BOSSRETRY %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _boss(kind := ""):
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss and not m.dead and not m.is_queued_for_deletion() and (kind == "" or m.kind == kind):
			return m
	return null


func _bosses() -> Array:
	return M._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss and not m.is_queued_for_deletion())


func _gate() -> Dictionary:
	for d in M._doors.map.doors:
		if d["kind"] == "bossgate":
			return d
	return {}


## A spot well inside the boss's hall, on the line through the gate's middle.
func _inside(d: Dictionary, k: float) -> Vector2:
	var mid := Vector2(d["middle"]["x"], d["middle"]["y"])
	var c: float = float(d["plane"]) - float(d["out"]) * k
	return Vector2(mid.x, c) if d["alongX"] else Vector2(c, mid.y)


## He walks (at a walk's pace, a frame at a time) toward `to`, till there or `stop` says so.
func _walk_to(to: Vector2, stop := Callable()) -> void:
	var t := 0.0
	while h.world.distance_to(to) > 0.1 and t < 8.0:
		if stop.is_valid() and stop.call():
			return
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		var nx: Vector2 = h.world.move_toward(to, 4.0 * dt)
		if h._clear(nx.x, nx.y):
			h.world = nx
		else:
			# (a wall or a drop in the way: on to the first spot past it, along the line, that a body may stand on; none, he stops)
			var way: Vector2 = (to - h.world).normalized()
			var hop := false
			for k in range(1, 16):
				var p: Vector2 = h.world + way * (k * 0.5)
				if p.distance_to(h.world) > h.world.distance_to(to):
					break
				if h._clear(p.x, p.y):
					h.world = p
					hop = true
					break
			if not hop:
				return
		if h.world.distance_to(to) > 0.01:
			h.face = (to - h.world).normalized()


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


## A walkable spot about `k` tiles from `at`, out on the floor (nearest to that ring), for coming at a boss on his ground.
func _ring(at: Vector2, k: float) -> Vector2:
	var best := Vector2.INF
	var bd := INF
	for i in 48:
		for r in [k, k + 2.0, k - 2.0, k + 4.0]:
			var a := TAU * i / 48.0
			var p: Vector2 = at + Vector2(cos(a), sin(a)) * float(r)
			if M._monsters.clear(p.x, p.y, 0.35) and h._clear(p.x, p.y):
				var d: float = absf(float(r) - k)
				if d < bd:
					bd = d
					best = p
	return best


## Into the boss's fight (through his gate, or out on his ground till he meets him); it goes on `secs`, the hero unharmed. Whether
## it began.
func _into_fight(secs: float) -> bool:
	var d := _gate()
	if not d.is_empty():
		h.world = _inside(d, -3.0)
		await M._wait(0.3)
		await _walk_to(_inside(d, 3.5))
	elif M.stone != null and is_instance_valid(M.stone):
		# (floor 10: along the causeway to its far end (act1/f10_gate.gd, on) or to the landing, carried over to his stone as the game
		# carries him, then on toward him till his fight begins)
		var b = _boss()
		if b == null:
			return false
		var G = M.map.f10gate
		if G != null:
			h.world = G.at(2.0)
			await M._wait(0.3)
			await _walk_to(G.at(G.len), func(): return M.stone.on_stone())
		else:
			h.world = M.stone.landing + Vector2(2.0, 2.0)
			await M._wait(0.3)
			await _walk_to(M.stone.landing, func(): return M.stone.on_stone())
		var t0 := 0.0
		while not M.stone.on_stone() and t0 < 4.0:
			await M.get_tree().process_frame
			t0 += M.get_process_delta_time()
		await M._wait(1.5)
		await _walk_to(b.world, func(): return not M.retry.is_empty())
	elif M.tower != null and M.tower.on() and not M.tower.plan.is_empty():
		# (floor 20: up the tower's stair onto its top, as the stair takes him, and toward the Moth till the trapdoor slams)
		var b = _boss()
		if b == null:
			return false
		var at: Dictionary = M.tower.plan["top"]["arrive"]
		h.world = Vector2(at["x"], at["y"])
		await M._wait(0.3)
		await _walk_to(b.world, func(): return not M.retry.is_empty() and M.tower.shut)
	else:
		var b = _boss()
		if b == null:
			return false
		var from: Vector2 = _ring(b.world, 14.0)
		# (one whose entrance says the way he is come at by, as check_boss_intro.gd comes: the Queen of the High City waits in her glass, at the
		# head of her hall, and 14 tiles from it is deep in the hall's far end; the hero comes in by the door)
		var Cine := preload("res://scripts/boss_cine.gd")
		var asks: Dictionary = Cine.spec_of(str(b.kind)) if Cine.takes(b) else {}
		var to: Vector2 = b.world
		if asks.has("way"):
			var by: Dictionary = load("res://scripts/boss_cines/%s.gd" % str(b.kind)).call(str(asks["way"]), b)
			from = by["from"]
			to = by["to"]
		if from != Vector2.INF:
			h.world = from
		await M._wait(0.3)
		await _walk_to(to, func(): return not M.retry.is_empty())
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
	return not M.retry.is_empty()


## The nearest living monster of the floor's (not a boss) to `at`.
func _nearest_foe(at: Vector2) -> float:
	var best := INF
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and not m.is_queued_for_deletion():
			best = minf(best, m.world.distance_to(at))
	return best


func _case(kind: String) -> void:
	var f: int = Profile.FLOOR_OF[kind]
	if not (kind in M.RETRY_KINDS):
		M.RETRY_TRY = [kind]
	await _onto(f)
	# (every boss the floor laid tried together: floor 13's pair)
	if not (kind in M.RETRY_KINDS):
		M.RETRY_TRY = M._monsters.boss_recs.map(func(r): return str(r["m"]["kind"]))
	var b = _boss(kind)
	if b == null:
		_line(false, "%s: floor %d laid with him as its boss" % [kind, f])
		return
	var recs: Dictionary = {}
	for r in M._monsters.boss_recs:
		recs[str(r["m"]["kind"])] = Vector2(r["m"]["x"], r["m"]["y"])
	# (one of the floor's own struck dead, far from the boss; 100 gold and a word found)
	var gone = null
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss and not m.dead and m.world.distance_to(b.world) > 25.0:
			m.life = 1.0
			m.hurt(1e9)
			# (one the blow truly killed: a floor 7 crawler on its wall takes none)
			if m.dead:
				gone = m
				break
	var gone_id: int = int(gone.id) if gone != null else -1
	var gone_kind: String = str(gone.kind) if gone != null else "-"
	M.loot.gold += 100
	var word0 := int(M.loot.words.get("power", 0))
	M.loot.words["power"] = word0 + 1
	await M._wait(0.5)
	# (into the fight; the bosses hurt; one of the floor's kinds called up beside him)
	var began: bool = await _into_fight(4.5)
	for o in _bosses():
		if not o.dead:
			o.life = o.max_life * 0.45
	b = _boss()
	if b != null:
		if kind == "warden":
			M._monsters.summon(b)
		elif kind == "amalgam":
			var Am := preload("res://scripts/amalgam.gd")
			var o = Am.new_monster(M._monsters, preload("res://scripts/monster.gd"), Am.MITE_DEF, b.world + Vector2(2.0, 0.5), Vector2(1, 0), b.pack_id, 1.0)
			Am.put(M._monsters, o)
		elif not M._monsters._plain.is_empty():
			M._monsters.call_up(str(M._monsters._plain.keys()[0]), b.world + Vector2(1.5, 0.5), b.pack_id, Vector2(1, 0))
	await M._wait(1.5)
	if kind == "warden" and b != null:
		# (for the pictures: he steps up to the Warden, in the light, the boss's bar under half)
		await _walk_to(b.world + (h.world - b.world).normalized() * 2.5)
		await M._wait(0.4)
		await _snap("warden_1_fight")
	var before: Dictionary = (M.retry.get("before", {}) as Dictionary).duplicate()
	var adds := 0
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not before.has(int(m.id)):
			adds += 1
	var how := "the gate fallen behind him" if not _gate().is_empty() else "met on his ground"
	_line(began and adds > 0, "%s (floor %d): the fight begun (%s: %s), the boss at %.0f%%, %d called up" % [kind, f, how, began, 100.0 * b.life / b.max_life if b != null else -1.0, adds])
	var spot0: Vector2 = M.retry.get("spot", Vector2.ZERO)
	var gold0: int = int(M.loot.gold)
	# (he falls)
	var up: bool = await _falls()
	await M._wait(0.3)
	if kind == "warden":
		await _snap("warden_2_fallen")
	var di: Dictionary = M.death_info()
	var want_share := floori(1000.0 * M.retry_gold_share())
	var saved: Dictionary = M.retry_save()
	_line(up and M.fall_retry and di["line"] == "You wake outside the boss's hall." and di["button"] == "Fight again" and int(M.fall_lost.get("share", -1)) == want_share and int(saved.get("gold", -1)) == gold0 - want_share,
		"%s: he falls: \"%s\" \"%s\", its button \"%s\"; the save as it will stand: gold %d (want %d)" % [kind, di["line"], di["after"], di["button"], int(saved.get("gold", -1)), gold0 - want_share])
	# (the button)
	M._mini._press("death")
	# (the nearest of the floor's as he wakes, before anything has moved)
	var foe0: float = _nearest_foe(h.world)
	await M._wait(0.6)
	if kind == "warden" or OS.get_environment("WS_BOSSRETRY_STRIP") == "1":
		await _snap("%s_3_woken" % kind)
	var d := _gate()
	var outside := true
	if not d.is_empty():
		outside = not FloorMap.in_room(M._doors.map.room(int(d["room"])), h.world)
	else:
		for k in recs:
			outside = outside and h.world.distance_to(recs[k]) >= M.WAKE_CLEAR
	var foe: float = foe0
	if kind == "eye" and M.map.f10gate != null:
		print("BOSSRETRY eye spot: hero clear %s, on the deck %s, fits %s, the Eye %.1f tiles off" % [h._clear(h.world.x, h.world.y), M.map.f10gate.on_deck(h.world), M.map.fits(h.world.x, h.world.y, 0.3), h.world.distance_to(_boss("eye").world) if _boss("eye") != null else -1.0])
	# (and, as he stands there, nothing of the floor's awake and within a monster's reach of him)
	var woke := 0
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and not m.is_queued_for_deletion() and m.state != "sleep" and m.world.distance_to(h.world) <= 9.0:
			woke += 1
	if OS.get_environment("WS_BOSSRETRY_DBG") == "1":
		print("BOSSRETRY DBG %s: the boss %s, his state %s, waits %s" % [kind, str(_boss().world) if _boss() != null else "-", _boss().state if _boss() != null else "-", _boss().waits if _boss() != null else "-"])
		var mp = M._doors.map
		var ti: int = clampi(floori(h.world.y) * mp.w + floori(h.world.x), 0, mp.walk.size() - 1)
		print("BOSSRETRY DBG %s: clear %s, fits held %s, fits %s, walk %d, shut %d, fence %s, monsters.map is doors.map %s" % [kind, M._monsters.clear(h.world.x, h.world.y, 0.3), mp.fits(h.world.x, h.world.y, 0.3, false, true), mp.fits(h.world.x, h.world.y, 0.3), int(mp.walk[ti]), int(mp.shut[ti]), mp.fence != null, M._monsters.map == mp])
	_line(h.alive and h.life >= h.max_life - 0.01 and outside and foe >= M.WAKE_NEAR and woke == 0 and h._clear(h.world.x, h.world.y) and (h.world.distance_to(spot0) <= M.WAKE_LOOK * 1.5 or M._crumbs.any(func(c): return (c as Vector2).distance_to(h.world) < 0.1)),
		"%s: he is up at %s (%.1f from the spot at the fight's start%s), out of the hall or the boss's reach (%s), the nearest of the floor's %.1f tiles off as he wakes (%.1f 0.6 s on; none within 4, nor any seeing him within 10), none of them awake within 9 (%d), life %.0f of %.0f" % [kind, str(h.world), h.world.distance_to(spot0), "; back along the way he came" if M._crumbs.any(func(c): return (c as Vector2).distance_to(h.world) < 0.1) else "", outside, foe, _nearest_foe(h.world), woke, h.life, h.max_life])
	var bosses := _bosses()
	var whole := bosses.size() == recs.size()
	var rows: Array = []
	for o in bosses:
		# (the Drowned Eye sees across the water to the causeway and wakes, as he did when the hero first came into his ground there
		# (act1/stone.gd _meet): his fight new, on his stone, is what is asked of him)
		var fi2 = o.h2.a1.get("fight") if o.kind == "eye" and o.h2 != null else null
		var as_first: bool = o.state == "sleep" or (o.kind == "eye" and (fi2 == null or fi2.mode == "idle"))
		# (the Unfinished, UNF_NO_REPLAY on: laid again out of his wall, where his tearing out set him: act1/unfinished.gd retry_out)
		var UF := preload("res://scripts/act1/unfinished.gd")
		var off: float = float(UF.UF_2["tear"]["step"]) if o.kind == "unfinished" and UF.UF2 and UF.UNF_NO_REPLAY else 0.0
		var ok: bool = not o.dead and absf(o.life - o.max_life) < 0.01 and recs.has(o.kind) and absf(o.world.distance_to(recs[o.kind]) - off) < 0.01 and as_first
		whole = whole and ok
		# (one painted again, his switch on: his new figure on him from the first, no picture of the old: anew.gd)
		var New = preload("res://scripts/anew.gd")
		if New.on(str(o.kind)):
			_line(New.whose(o.art.name) == str(o.kind) or (str(o.kind) == "ratking" and o.art.has_method("pic")), "%s: come back in his new figure (%s, its pictures in the list's colours %s)" % [o.kind, o.art.name, o._sprite.texture == null or New.listed(o._sprite)])
		rows.append("%s %.0f/%.0f %.2f off %s" % [o.kind, o.life, o.max_life, o.world.distance_to(recs.get(o.kind, o.world)), o.state])
	_line(whole, "%s: every boss of the floor made again as laid (%d of %d): %s" % [kind, bosses.size(), recs.size(), "; ".join(PackedStringArray(rows))])
	var left := 0
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.is_queued_for_deletion() and not m.boss and not before.has(int(m.id)):
			left += 1
	# (the Princess's own eleven, made again with her and round her as she waits, are not called up: act3/princess_fight.gd)
	if left == 11 and M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.is_queued_for_deletion() and m.kind == "pswan").size() == 11:
		left = 0
	var gate_up: bool = int(d["want"]) == 1 if not d.is_empty() else not M._doors._met
	if M.tower != null and M.tower.on():
		gate_up = gate_up and not M.tower.shut
	if M.stone != null and is_instance_valid(M.stone):
		var pl = M.quest610.pillars if M.quest610 != null else null
		gate_up = M.stone._armed and (pl == null or (pl.pillars as Array).is_empty())
		var arms: int = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.is_queued_for_deletion() and not m.boss and m.kind == "eye").size()
		var eb = _boss("eye")
		var fi = eb.h2.a1.get("fight") if eb != null and eb.h2 != null else null
		var idle: bool = fi == null or fi.mode == "idle"
		print("BOSSRETRY eye: the stone met %s, the way over armed %s, the obelisks %s, his arms left %d, his fight %s" % [M.stone.met, M.stone._armed, "unlit" if pl == null or (pl.pillars as Array).is_empty() else "lit", arms, "new" if idle else fi.mode])
		gate_up = gate_up and arms == 0 and idle
	_line(gate_up and left == 0 and M.retry.is_empty(), "%s: as before the fight: %s (%s), none called up left (%d)" % [kind, "the gate up" if not d.is_empty() else "his ground not met", gate_up, left])
	var still_dead: bool = gone == null or not is_instance_valid(gone) or gone.is_queued_for_deletion() or gone.dead
	_line(still_dead and gone_id >= 0, "%s: the floor's dead still dead (monster %d, a %s; now dead %s)" % [kind, gone_id, gone_kind, gone.dead if is_instance_valid(gone) else "gone"])
	_line(int(M.loot.words.get("power", 0)) == word0 + 1 and int(M.loot.gold) == gold0 - want_share,
		"%s: what he found kept (the word: %s), the gold %d (%d less the quarter %d, once)" % [kind, int(M.loot.words.get("power", 0)) == word0 + 1, int(M.loot.gold), gold0, want_share])
	# (the line of what it cost: said as he wakes, in two lines, each marked to start below a lesson's panel: hud.gd)
	var lines: Array = M.loot.msgs.filter(func(m): return str(m["text"]) == "You wake outside the boss's hall." or str(m["text"]).begins_with("Lost: "))
	var low: bool = lines.size() == 2 and lines.all(func(m): return bool(m.get("low", false)))
	var panel: bool = M.guide._last is Dictionary and not (M.guide._last as Dictionary).is_empty()
	_line(low, "%s: the lines \"%s\" said as he wakes, each marked to start below a lesson's panel (%s; a panel up now: %s)" % [kind, "\" \"".join(PackedStringArray(lines.map(func(m): return str(m["text"])))), low, panel])
	# (he goes in again: the fight begins anew, every boss at full life)
	h.unhurt = true
	var again: bool = await _into_fight(1.2)
	if not again and OS.get_environment("WS_BOSSRETRY_DBG") == "1":
		var bb = _boss()
		print("BOSSRETRY DBG %s again: hero %s, boss %s state %s waits %s, distance %.1f" % [kind, h.world, bb.world if bb != null else "-", bb.state if bb != null else "-", bb.waits if bb != null else "-", h.world.distance_to(bb.world) if bb != null else -1.0])
	if kind == "warden":
		await _snap("warden_4_again")
	elif OS.get_environment("WS_BOSSRETRY_STRIP") == "1" and _boss() != null:
		# (the bosses whole again as he comes back: for the pictures, near them)
		await _walk_to(_boss().world + (h.world - _boss().world).normalized() * 4.0)
		await M._wait(0.3)
		await _snap("%s_4_again" % kind)
	var full := true
	for o in _bosses():
		full = full and not o.dead and absf(o.life - o.max_life) < 0.01
	var b2 = _boss()
	_line(again and full, "%s: he goes in again: the fight begins anew (%s), every boss at full life (%s)" % [kind, again, "%.0f/%.0f" % [b2.life, b2.max_life] if b2 != null else "-"])
	if kind == "warden" and b2 != null:
		await M._wait(2.5)
		await _walk_to(b2.world + (h.world - b2.world).normalized() * 2.5)
		await M._wait(0.3)
		await _snap("warden_5_fight_again")
	M.RETRY_TRY = []


func run(main, hero, out: String) -> void:
	M = main
	h = hero
	dir = out
	M.RETRY_DBG = OS.get_environment("WS_BOSSRETRY_DBG") == "1"
	var on: bool = M.BOSS_RETRY
	print("BOSSRETRY: the switch %s; goldShare %.2f" % ["on" if on else "off", M.retry_gold_share()])
	if on:
		var kinds: Array = M.RETRY_KINDS.duplicate()
		if OS.get_environment("WS_BOSSRETRY_KINDS") != "":
			kinds = Array(OS.get_environment("WS_BOSSRETRY_KINDS").split(","))
		for kind in kinds:
			await _case(str(kind).strip_edges())
		if OS.get_environment("WS_BOSSRETRY_KINDS") == "" or OS.get_environment("WS_BOSSRETRY_MODES") == "1":
			# HARDCORE: lost as before
			await _onto(1)
			M.hero_mode = "hardcore"
			await _into_fight(2.0)
			var up: bool = await _falls()
			var di: Dictionary = M.death_info()
			_line(up and not M.fall_retry and di["title"] == "YOU DIED" and di["button"] == "New run", "hardcore: he falls in the Warden's fight: %s, \"%s\"" % [di["title"], di["button"]])
			_up_again()
			# A REAL ENDLESS LEVEL: floor 1 as endless level 1 (main.gd enter_endless): as before, the hero's end
			M.set_class("warrior", true)
			Save.restore_run(M, M.trial_run("warrior", 1))
			M.loot.derive()
			M.hero_mode = "normal"
			M.endless = 1
			M.endless_floor = 1
			M.in_endless = true
			await M.go_to("floor1", "start")
			await M._wait(1.0)
			h.life = h.max_life
			h.unhurt = true
			var began: bool = await _into_fight(2.0)
			up = await _falls()
			di = M.death_info()
			_line(up and began and M.in_endless and not M.fall_retry and di["title"] == "YOU DIED", "endless: he falls in the Warden's fight on endless level 1 (in it: %s, the fight begun: %s): %s, \"%s\"" % [M.in_endless, began, di["title"], di["button"]])
			_up_again()
			M.in_endless = false
			M.endless = 0
			# THE WARPED WORDSMITH, at the bottom of the shaft (main.gd go_final): an endless level, a death the hero's end, as before
			M.set_class("warrior", true)
			Save.restore_run(M, M.trial_run("warrior", 20))
			M.loot.derive()
			M.hero_mode = "normal"
			M.go_final()
			await M._wait(2.0)
			h.life = h.max_life
			h.unhurt = true
			var ws = _boss("wsboss")
			if ws != null:
				await _walk_to(ws.world, func(): return ws.state != "sleep")
				await M._wait(1.0)
			up = await _falls()
			di = M.death_info()
			_line(up and M.in_endless and ws != null and not M.fall_retry and di["title"] == "YOU DIED" and di["button"] == "New run",
				"the Warped Wordsmith: a Normal hero falls in his fight at the bottom of the shaft (an endless level: %s; he awake: %s): %s, \"%s\" (the hero's end, as before)" % [M.in_endless, ws != null and ws.state != "sleep", di["title"], di["button"]])
			_up_again()
			M.in_endless = false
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


## --only=bossretry_live: as in play, the game saving. Stage 0: onto floor 1 with 1,000 gold, 100 found; into the Warden's fight; he
## falls; the game closed on the YOU FELL card (begun again from its save). Stage 1: where he is and his gold; then onto floor 1
## again, into the fight, he falls, Fight again, he is up outside the hall (the game saves as it does every 5 s), and the game closed
## again. Stage 2: where he is and his gold. The save deleted, as the check's own.
func live(main, hero, out: String) -> void:
	M = main
	h = hero
	dir = out
	await M._wait(0.5)
	if stage == 0:
		await _onto(1)
		M.loot.gold += 100
		M.loot.words["power"] = int(M.loot.words.get("power", 0)) + 1
		var began: bool = await _into_fight(2.0)
		var up: bool = await _falls()
		var file := Save.read()
		var run: Dictionary = file.get("run", {}) if file.get("run") is Dictionary else {}
		_line(began and up and M.fall_retry and int(run.get("gold", -1)) == 850, "live: he falls in the Warden's fight; the save as written at the fall: gold %d (want 850)" % int(run.get("gold", -1)))
		print("BOSSRETRY LIVE stage 0: %d checks, %d wrong" % [n, bad])
		stage = 1
		M.get_tree().paused = false
		M._begin_again()
		return
	if stage == 1:
		await M._wait(0.6)
		await M._snap(dir.path_join("bossretry_live_1_reopened.png"))
		_line(M.place == M.open_at()[0] and h.alive and int(M.loot.gold) == 850 and int(M.loot.words.get("power", 0)) >= 1,
			"live: closed on the YOU FELL card and opened again: in %s (where every run is brought back), up (%s), gold %d (want 850), the word found kept (%s)" % [M.place, h.alive, M.loot.gold, int(M.loot.words.get("power", 0)) >= 1])
		M.hero_mode = "normal"
		await M.go_to("floor1", "down")
		await M._wait(1.0)
		h.life = h.max_life
		h.unhurt = true
		var began: bool = await _into_fight(2.0)
		var up: bool = await _falls()
		M._mini._press("death")
		await M._wait(0.6)
		var b = _boss()
		_line(began and up and h.alive and b != null and absf(b.life - b.max_life) < 0.01 and int(M.loot.gold) == 638,
			"live: in again with 850, he falls, Fight again: up outside the hall, the Warden whole, gold %d (want 638: 850 less its quarter, 212)" % int(M.loot.gold))
		await M._wait(5.5)
		var file := Save.read()
		var run: Dictionary = file.get("run", {}) if file.get("run") is Dictionary else {}
		_line(int(run.get("gold", -1)) == 638, "live: the game saved after he woke (its 5 s save): gold %d" % int(run.get("gold", -1)))
		print("BOSSRETRY LIVE stage 1: %d checks, %d wrong" % [n, bad])
		stage = 2
		M._begin_again()
		return
	await M._wait(0.6)
	await M._snap(dir.path_join("bossretry_live_2_reopened.png"))
	_line(M.place == M.open_at()[0] and h.alive and int(M.loot.gold) == 638,
		"live: closed after he woke and opened again: in %s (where every run is brought back: his town, or floor 1's start with its stairs fallen), up (%s), gold %d (want 638)" % [M.place, h.alive, M.loot.gold])
	DirAccess.remove_absolute(ProjectSettings.globalize_path(Save.PATH))
	print("BOSSRETRY LIVE: %d checks, %d wrong" % [n, bad])
	M.get_tree().quit()
