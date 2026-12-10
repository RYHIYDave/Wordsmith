## CHECKS: THE SONGBIRD MADE PLAIN (act3/quest1620.gd SONGBIRD_SIGNS), `--only=songbirdsigns --shots=<dir>`. His words, 6 Dec 2026:
## “The song bird needs its name over it, a quest marker over it, and a quest banner telling you to pick it up after you defeat the
## king”. With its switch on for the check (signs_now): floor 19, the key and the spring held, the King standing: no name, no rune,
## no map mark, no banner; the King fallen: the bird named, the rune over it, its mark on the maps, the banner up (THE SONGBIRD),
## once; walked up to, it is his (3 of 3), and its name, rune and mark gone. With the switch off: none of it. Pictures: the banner
## up; the throne, the King fallen, the bird named and marked; the large map. A line a step (SONGBIRD nn OK or WRONG).
extends RefCounted

const Quest := preload("res://scripts/act3/quest1620.gd")

var M
var h
var Q
var n := 0
var bad: Array = []
var dir := ""


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("SONGBIRD %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _run(secs: float, until := Callable()) -> bool:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
		M.loot.offer = ""
		if until.is_valid() and until.call():
			return true
	return not until.is_valid()


func _snap(name: String) -> void:
	if dir != "":
		await M._snap("%s/%s.png" % [dir, name])


func _king():
	for o in M._monsters.list:
		if is_instance_valid(o) and o.boss and o.kind == "gking":
			return o
	return null


## What is shown of it now: [named, rune, map mark, banner].
func _shown() -> Array:
	var marks: Array = M._mini._marks().filter(func(x): return x.size() > 6 and x[6] == "bird")
	var b: Dictionary = M.guide.banner(false)
	return [Q.bird_named(), Q.bird_mark() != null, marks.size(), str(b.get("text", ""))]


func _none(s: Array) -> bool:
	return not s[0] and not s[1] and int(s[2]) == 0 and s[3] != "THE SONGBIRD"


## Floor 19, the key and the spring his, the King left alone with him (asleep), the hero a few tiles up the screen from the bird.
func _keep() -> void:
	Q.bird = "asked"
	Q.bird_parts = int(Q.Q["bits"]["key"]) | int(Q.Q["bits"]["spring"])
	await M.go_to("floor19", "down")
	await _run(1.2)
	if M.sight != null:
		M.sight.see_all()
	var king = _king()
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o != king:
			M._monsters.list.erase(o)
			o.queue_free()
	if king != null:
		king.state = "sleep"
	var at = Q._bird_at
	if at != null:
		var placed := false
		for rr in [2.6, 3.0, 2.2, 3.5]:
			for k in 9:
				var a2 := deg_to_rad(225.0 + (k - 4) * 12.0)
				var p2: Vector2 = at + Vector2(cos(a2), sin(a2)) * rr
				if not placed and h._clear(p2.x, p2.y) and M._monsters.sees(at, p2):
					h.world = p2
					h.face = (at - p2).normalized()
					h._place()
					placed = true
		if not placed:
			h.world = M._spot_near(at, 2.6, h.world)
	# (the floor's name card first: the lines at the top wait for it)
	await _run(4.0)


## The King killed as a blow would (his death: the bird before his throne winds itself up and sings: act3/gking.gd).
func _fell(king) -> void:
	if king == null:
		return
	if king.get("h2") != null and king.h2.get("a1") is Dictionary:
		king.h2.a1["cdShield"] = 999.0
		await _run(0.6, func(): return not king.h2.shielding(king))
	king.state = "idle"
	king.hurt(king.life + 1e6)
	if not await _run(2.0, func(): return king.dead):
		king.dead = true


func run(main, hero, out: String) -> void:
	M = main
	h = hero
	dir = out
	Q = M.quest1620
	var loot = M.loot
	loot.level = 40
	loot.ring_lit = true
	loot.quest = ""
	loot.taught = true
	loot.furnace = "done"
	loot.meld_ask = true
	loot.meld = "open"
	loot.chained_told = true
	loot.derive()
	h.walked = 50.0
	h.unhurt = true
	M.quest610.feather = "given"
	M.quest610.city_seen = true
	M.quest1115.jar = "given"
	M.quest1115.pages = 7
	M.quest1115.clapper = "given"
	loot.cleared = 18
	M.way_depth = maxi(int(M.way_depth), 19)
	Q.court = ""
	Q.captain_jar = ""
	_line(Quest.SONGBIRD_SIGNS, "its switch (SONGBIRD_SIGNS) is on in the game, at his yes (6 Dec 2026); turned off by the check for its last line")
	Quest.signs_now = true
	# THE SWITCH ON
	await _keep()
	var king = _king()
	_line(Q._bird_at != null and king != null and Q.parts_taken() == 2, "floor 19: the broken bird before the throne at %s, the King standing, 2 of 3 held" % [Q._bird_at])
	var s := _shown()
	_line(_none(s) and Q.bird_spot() == null, "the King standing: no name %s, no rune %s, no map mark %d, no banner '%s'" % s)
	await _snap("sb_01_king_standing")
	await _fell(king)
	await _run(0.3)
	s = _shown()
	_line(king != null and king.dead and Q.bird_spot() != null, "the King fallen (dead %s): the bird lies for him to take" % [king.dead if king != null else "-"])
	_line(s[0] and s[1] and int(s[2]) == 1 and s[3] == "THE SONGBIRD", "fallen: named %s, the rune over it %s, its map mark %d, the banner '%s'" % s)
	var b: Dictionary = M.guide.banner(false)
	_line(str(b.get("sub", "")) == "Pick up the King's broken songbird before the throne." and str(b.get("caption", "")) == "", "the banner's words: '%s' / '%s'" % [b.get("text", ""), b.get("sub", "")])
	await _run(0.6)
	await _snap("sb_02_banner_up")
	# (its time run out, it is not raised again on this visit)
	await _run(Quest.BIRD_BANNER + 1.5, func(): return M.guide.bird_t <= 0.0)
	await _run(1.5)
	s = _shown()
	_line(M.guide.bird_t <= 0.0 and s[0] and s[1] and int(s[2]) == 1 and s[3] != "THE SONGBIRD", "%d s on: the banner gone, not raised again ('%s'); the name %s and rune %s stay" % [int(Quest.BIRD_BANNER), s[3], s[0], s[1]])
	await _snap("sb_03_throne_bird_named_and_marked")
	M._mini.show_panel("map")
	await _run(0.5)
	await _snap("sb_04_large_map")
	M._mini.show_panel("")
	await _run(0.3)
	# (walked up to: his, 3 of 3; its signs gone)
	var at: Vector2 = Q._bird_at
	h.world = M._spot_near(at, 0.3, h.world)
	await _run(1.0, func(): return Q._bird_at == null)
	await _run(0.3)
	s = _shown()
	_line(Q._bird_at == null and Q.bird_parts == 7 and M._said_or_heard("You take the songbird (3 of 3)") != "", "walked up to: it is his (parts %d): '%s'" % [Q.bird_parts, M._said_or_heard("You take the songbird")])
	_line(_none(s), "taken: no name %s, no rune %s, no map mark %d, no banner '%s'" % s)
	await _snap("sb_05_taken")
	# THE SWITCH OFF (the quest guard, quest_guard.gd, kept off for this step: it names and marks every quest piece lying,
	# the songbird with them, whatever SONGBIRD_SIGNS; it is checked in check_quest_guard.gd)
	var qg = preload("res://scripts/quest_guard.gd")
	var qg_was: bool = qg.QUEST_PIECE_GUARD
	qg.QUEST_PIECE_GUARD = false
	Quest.signs_now = false
	Quest.signs_off = true
	await _keep()
	king = _king()
	await _fell(king)
	await _run(0.5)
	var seen_any := false
	for i in 30:
		await M.get_tree().process_frame
		var s2 := _shown()
		if not _none(s2) or M.guide.bird_t > 0.0:
			seen_any = true
	s = _shown()
	_line(Q.bird_spot() != null and not seen_any, "switch off, the King fallen, the bird untaken: no name %s, no rune %s, no map mark %d, no banner '%s'" % s)
	await _snap("sb_06_switch_off")
	Quest.signs_off = false
	qg.QUEST_PIECE_GUARD = qg_was
	print("SONGBIRD DONE %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])
