## THE BRUTE REDRAWN, CHECKED IN THE GAME (--only=brute2; act1/brute2.gd BRUTE_REDRAW, on at his word; art/brute2_*.ts, baked by
## tools/godot_bake_brute2.ts). On floor 3 (floor 1's brutes are all champions, the red troll, figure "guardian", not touched), at
## the phone's size:
##   THE SWITCH: off, its brutes drawn from the game's own figure (`brute`), as they have always been; on, from the redrawn one
##     (`brute4`), painted from four sides, every list he has as long on each of them; what of the old brute's lists he has not yet
##     said (with any missing the switch draws him so only for a check: Brute2.PARTIAL_OK).
##   HIS RAMPAGE, the switch on: one brute, the hero (unhurt) two tiles before him; the brute's rampage begun; its pictures its
##     `attack` list from the first frame; its slam landing (the game's own moment, 71/30 s: monster_moves.gd bruteRampage windup)
##     on his slam's frame (71); the list played to its last frame (93) before he stands again; no frame of him shown without its
##     picture. Pictures of him: standing, mid-swing and at the slam.
extends RefCounted

const Brute2 := preload("res://scripts/act1/brute2.gd")

var M
var h
var n := 0
var bad: Array = []
## (his slam's frame and his rampage's last: art/brute2_moves.ts RAMPAGE_HITS, BR_RAMPAGE frames)
const SLAM_FRAME := 71
const LAST_FRAME := 93


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print(("  ok  " if ok else "  NO  ") + what)


func _shot(path: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(path)


func _brutes() -> Array:
	var out: Array = []
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "brute" and not m.champion and not m.dead:
			out.append(m)
	# (one with no words first: a word's meld can lengthen or shorten his wind-up, the game's own doing, not his pictures')
	out.sort_custom(func(a, b): return a.words.size() < b.words.size() and not a.elite)
	return out


## Floor 3 again, the switch as given.
func _floor3(on: bool) -> Array:
	Brute2.BRUTE_REDRAW = on
	Brute2.PARTIAL_OK = on
	await M.go_to("town", "down")
	await M._wait(0.5)
	await M.go_to("floor3", "down")
	await M._wait(1.0)
	return _brutes()


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	M.way_depth = maxi(M.way_depth, 3)
	# THE SWITCH
	var bs := await _floor3(false)
	_line(not bs.is_empty() and bs.all(func(m): return m.art.name == "brute"), "the switch off: %d brutes on floor 3, drawn from the game's own figure (%s)" % [bs.size(), bs[0].art.name if not bs.is_empty() else "-"])
	if M._arg("old") == "1":
		# (the old figure's slam measured the same way, for comparison)
		bs = await _floor3(false)
		await _rampage(bs[0], dir)
		_finish()
		return
	if M._arg("leader") == "1":
		await _leader(dir)
		_finish()
		return
	bs = await _floor3(true)
	_line(not bs.is_empty() and bs.all(func(m): return m.art.name == Brute2.DRAWN and m.art.sides == 4), "the switch on: %d of them, drawn from the redrawn figure, painted from four sides" % bs.size())
	var missing: Array = Brute2.missing()
	print("  (of the old brute's lists, not made yet: %s; the switch draws him only once there are none: ready %s)" % [missing, Brute2.ready()])
	if bs.is_empty() or bs[0].art.name != Brute2.DRAWN:
		_finish()
		return
	var art = bs[0].art
	var lists_ok := true
	var said := []
	for l in (Brute2.lists_of()["lists"] as Array):
		var nm: String = l["name"]
		for v in 4:
			if art.count(v, nm) == 0 or art.count(v, nm) != art.count(0, nm):
				lists_ok = false
				said.append("%s side %d: %d frames" % [nm, v, art.count(v, nm)])
	_line(lists_ok, "every list he has, on each of his four sides, as long%s" % ("" if lists_ok else ": " + str(said)))
	_line(art.count(0, "attack") == LAST_FRAME + 1, "his rampage %d frames (the game's 94)" % art.count(0, "attack"))
	# (his moves' pictures named as the brute's: his bull rush's wind-up its own list, not his rampage's)
	var MMs = load("res://scripts/monster_moves.gd")
	_line(MMs.picture_of(Brute2.DRAWN, "rampage") == "attack" and MMs.picture_of(Brute2.DRAWN, "charge") == "chargeWind", "his rampage shown as `attack`, his bull rush's wind-up as `chargeWind` (monster_moves.gd PICTURE)")
	if missing.is_empty():
		_line(art.count(0, "charge") == 6, "his bull rush's run six frames round (monster_moves.gd RUSH end_on counts on six): %d" % art.count(0, "charge"))
	await _rampage(bs[0], dir)
	_finish()


## HIS RAMPAGE: one brute, the rest out of the way, the hero before him.
func _rampage(m, dir: String) -> void:
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o != m:
			o.visible = false
			o.queue_free()
	M._monsters.list.clear()
	M._monsters.list.append(m)
	m.max_life = 100000.0
	m.life = 100000.0
	# (the hero two tiles before him, along the way he faces)
	var f: Vector2 = m.face.normalized() if m.face.length() > 0.01 else Vector2(1, 0)
	h.world = M._free_near(m.world + f * 2.0)
	h.face = -f
	M.sight.see_all()
	m.wake_up()
	await M._wait(0.2)
	await _shot("%s/brute2_stand.png" % dir)
	var t := 0.0
	var began := false
	var landed := -1
	var last := -1
	var shown_missing := 0
	var shot_swing := false
	var rampages := 0
	# (the longest step between the check's frames: as slow as the machine is, so many of his pictures go by unseen between two)
	var step := 0.0
	while t < 14.0 and rampages < 2:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		step = maxf(step, M.get_process_delta_time())
		if not is_instance_valid(m):
			break
		var rid: String = m._moves[m._move]["id"] if m._move >= 0 and m._move < m._moves.size() else ""
		var fr := int(m._anim_t * m.art.fps(m._list)) if m.art.has(m._list) else -1
		# (from a quarter second after he wakes: the frame he wakes on has its picture laid on at the next drawing, as any monster's)
		if t > 0.25 and m.visible and m._sprite != null and m._sprite.texture == null and not (m.art.near and not m.art.whole()):
			shown_missing += 1
			print("  (no picture: list %s frame %d, state %s, at %.2f s)" % [m._list, fr, m.state, t])
		if m.state == "windup" and rid == "rampage":
			if not began:
				began = true
				rampages += 1
				print("  (his rampage begun %.2f s in, his list %s frame %d)" % [t, m._list, fr])
			if not shot_swing and fr >= 18:
				shot_swing = true
				await _shot("%s/brute2_swing.png" % dir)
		elif began and m.state == "recover" and rid == "rampage" and landed < 0:
			# (the frame showing as it landed: his pictures' clock less the time since, by his recovery's own clock)
			var since: float = float(m._moves[m._move]["recover"]) / m._mrate - m._t
			landed = int(round((m._anim_t - since) * m.art.fps("attack")))
			await _shot("%s/brute2_slam.png" % dir)
		if began and m._list == "attack":
			last = maxi(last, fr)
		if began and m.state == "chase" and landed >= 0:
			break
	_line(began, "he began his rampage at the hero")
	_line(landed >= SLAM_FRAME - 1 and landed <= SLAM_FRAME + 1, "his slam landed (the game's moment) on his slam's frame: %d (his %d; words %s, elite %s, rate %.2f)" % [landed, SLAM_FRAME, m.words, m.elite, m._mrate])
	var skip := maxi(1, ceili(step * 30.0))
	_line(last >= LAST_FRAME - skip, "his rampage's pictures played to their end: frame %d of %d (the check's frames %d of his apart)" % [last, LAST_FRAME, skip])
	_line(shown_missing == 0, "no frame of him shown without its picture (%d missing)" % shown_missing)


## THE PACK LEADER (`--leader=1`; figure "chieftain", act1/brute2.gd LEADER_REDRAW): the switch off, drawn from the game's own
## figure; on, from the redrawn one (chief4), four sides, every list as long on each; his one blow (the game's plain attack, its
## wind-up defs 1.03 s) landing on his blow's frame (art/brute2_moves.ts CH_ATTACK slam, 31/30 s); no frame without its picture.
## Pictures of him: standing, mid-swing and as it lands.
const LEADER_HIT := 31
const LEADER_LAST := 42


func _chief() -> Array:
	var out: Array = []
	for fl in ["floor3", "floor4"]:
		await M.go_to("town", "down")
		await M._wait(0.5)
		await M.go_to(fl, "down")
		await M._wait(1.0)
		for m in M._monsters.list:
			if is_instance_valid(m) and m.kind == "chieftain" and not m.dead:
				out.append(m)
		if not out.is_empty():
			print("  (the pack leader found on %s)" % fl)
			return out
	return out


func _leader(dir: String) -> void:
	Brute2.LEADER_REDRAW = false
	var cs := await _chief()
	_line(not cs.is_empty() and cs[0].art.name == "chieftain", "the switch off: the pack leader drawn from the game's own figure (%s)" % [cs[0].art.name if not cs.is_empty() else "-"])
	Brute2.LEADER_REDRAW = true
	Brute2.PARTIAL_OK = true
	cs = await _chief()
	_line(not cs.is_empty() and cs[0].art.name == Brute2.LEADER and cs[0].art.sides == 4, "the switch on: drawn from the redrawn figure (%s), painted from four sides" % [cs[0].art.name if not cs.is_empty() else "-"])
	print("  (of the old leader's lists, not made yet: %s; ready %s)" % [Brute2.missing(Brute2.LEADER), Brute2.ready(Brute2.LEADER)])
	if cs.is_empty() or cs[0].art.name != Brute2.LEADER:
		return
	var m = cs[0]
	var art = m.art
	var lists_ok := true
	var said := []
	for l in (Brute2.lists_of(Brute2.LEADER)["lists"] as Array):
		var nm: String = l["name"]
		for v in 4:
			if art.count(v, nm) == 0 or art.count(v, nm) != art.count(0, nm):
				lists_ok = false
				said.append("%s side %d: %d frames" % [nm, v, art.count(v, nm)])
	_line(lists_ok, "every list he has, on each of his four sides, as long%s" % ("" if lists_ok else ": " + str(said)))
	_line(art.count(0, "attack") == LEADER_LAST + 1, "his blow %d frames (the old leader's 43)" % art.count(0, "attack"))
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o != m:
			o.visible = false
			o.queue_free()
	M._monsters.list.clear()
	M._monsters.list.append(m)
	m.max_life = 100000.0
	m.life = 100000.0
	var f: Vector2 = m.face.normalized() if m.face.length() > 0.01 else Vector2(1, 0)
	h.world = M._free_near(m.world + f * 1.4)
	h.face = -f
	M.sight.see_all()
	m.wake_up()
	await M._wait(0.2)
	await _shot("%s/chief4_stand.png" % dir)
	var t := 0.0
	var began := false
	var landed := -1
	var last := -1
	var shown_missing := 0
	var shot_swing := false
	while t < 14.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if not is_instance_valid(m):
			break
		var fr := int(m._anim_t * m.art.fps(m._list)) if m.art.has(m._list) else -1
		# (from a quarter second after he wakes: the frame he wakes on has its picture laid on at the next drawing, as any monster's)
		if t > 0.25 and m.visible and m._sprite != null and m._sprite.texture == null and not (m.art.near and not m.art.whole()):
			shown_missing += 1
			print("  (no picture: list %s frame %d, state %s, at %.2f s)" % [m._list, fr, m.state, t])
		if m.state == "windup" and m._move < 0 and m._list == "attack":
			if not began:
				began = true
				print("  (his blow begun %.2f s in)" % t)
			if not shot_swing and fr >= 14:
				shot_swing = true
				await _shot("%s/chief4_swing.png" % dir)
		elif began and landed < 0 and m.state != "windup":
			landed = fr
			await _shot("%s/chief4_hit.png" % dir)
		if began and m._list == "attack":
			last = maxi(last, fr)
		if began and landed >= 0 and m._list != "attack":
			break
	_line(began, "he began his blow at the hero")
	_line(landed >= LEADER_HIT - 1 and landed <= LEADER_HIT + 1, "his blow landed (the game's moment) on his blow's frame: %d (his %d; words %s)" % [landed, LEADER_HIT, m.words])
	print("  (his blow's pictures shown to frame %d of %d before he went on)" % [last, LEADER_LAST])
	_line(shown_missing == 0, "no frame of him shown without its picture (%d missing)" % shown_missing)


func _finish() -> void:
	Brute2.LEADER_REDRAW = false
	Brute2.BRUTE_REDRAW = false
	Brute2.PARTIAL_OK = false
	h.unhurt = false
	print("BRUTE2: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
