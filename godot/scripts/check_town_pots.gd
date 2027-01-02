## CHECKS: THE FOUR POTTED PLANTS TAKEN OUT OF THE MIDDLE OF THE TOWN (his words, from the queue's drop box, 29 Nov 2026, 15:32:
## “there are 4 plants in pots in town that seem almost strategically placed to block the character from moving in the center of
## town.  two just in the middle, one blocking the mystic, and one blocking the wordsmith.  please remove them”).
##   `--only=townpots --shots=<dir>` (and `--phone=1266x585 --touch=1` for a phone's screen): the castle hall's twelve pots as the
##   game laid them (game/castle_way.ts CASTLE_POTS, the ones it set), each numbered in a picture; the four gone from the layout,
##   the walk grid and the look, the floor under them floor; the eight others standing and shutting their tiles; a hero walked
##   straight across the middle, straight to the mystic and straight to the wordsmith; the middle pictured by night and by day.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")

## The hall's twelve pots, in the order the game laid them: what, where (its floor point; its tile is the one under it).
const POTS := [
	["potted flowers", 12.45, 6.45], ["potted herbs", 12.35, 11.4], ["potted flowers", 14.1, 11.35], ["a fern in a pot", 17.35, 10.35],
	["potted flowers", 17.4, 14.5], ["a bay tree in a pot", 21.55, 8.5], ["potted flowers", 11.4, 15.6], ["a fern in a pot", 13.2, 19.45],
	["a bay tree in a pot", 6.42, 10.0], ["potted flowers", 6.42, 13.0], ["potted herbs", 6.42, 16.0], ["potted flowers", 8.7, 6.42],
]
## His four, by their numbers in the picture (1 the first above): the two in the middle, the mystic's, the wordsmith's.
const GONE := [2, 3, 5, 7]
## (the bay tree before the wagon's niche, gone since the Record Stone stands in it, 27 Dec 2026)
const SINCE := [9]
const NAMES := ["potted herbs", "potted flowers", "a bay tree in a pot", "a fern in a pot"]

var M
var h
var n := 0
var bad: Array = []
var _marks: Node2D = null


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("TOWNPOTS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _tile(p: Array) -> Vector2i:
	return Vector2i(floori(float(p[1])), floori(float(p[2])))


## The look's picture of a pot standing at this floor point, if it has one.
func _drawn(p: Array) -> bool:
	# (THE TOWN PAINTED ANEW, `--townanew=1`: it is a piece of the place)
	if M.town.anew != null:
		return M.town.anew.stands_on(Vector2(float(p[1]), float(p[2])))
	# (the look's places are in game pixels, two picture pixels each)
	var at: Vector2 = Iso.to_screen(float(p[1]), float(p[2])) / 2.0
	for it in M.look.data["items"]:
		if str(it.get("what", "")) in NAMES and absf(float(it["x"]) - at.x) <= 1.5 and absf(float(it["y"]) - at.y) <= 1.5:
			return true
	return false


## The layout's piece on this pot's tile, if it has one.
func _laid(p: Array) -> bool:
	for q in M.town.data["props"]:
		if str(q["kind"]) == "piece" and Vector2i(floori(float(q["x"])), floori(float(q["y"]))) == _tile(p):
			return true
	return false


func _town(day: bool, at: Vector2, face := Vector2(-0.7071, -0.7071)) -> void:
	M.loot.morning = day
	await M.go_to("town", "gate")
	M.loot.prompt_t = 0.0
	M.guide._speak = {}
	_put(at, face)
	await M._wait(0.9)


func _put(at: Vector2, face: Vector2) -> void:
	h.world = at
	h.home = at
	h.face = face
	h._place()


## Each pot the look still draws, numbered over it (its number in POTS), for the picture.
func _number() -> void:
	_marks = Node2D.new()
	_marks.z_index = 4000
	M.look.add_child(_marks)
	_marks.draw.connect(func():
		var font: Font = ThemeDB.fallback_font
		for i in POTS.size():
			if not _drawn(POTS[i]):
				continue
			var at: Vector2 = Iso.to_screen(float(POTS[i][1]), float(POTS[i][2])) + Vector2(0, -24)
			var gone: bool = (i + 1) in GONE + SINCE
			_marks.draw_circle(at, 6.5, Color(0, 0, 0, 0.9))
			_marks.draw_arc(at, 6.5, 0.0, TAU, 24, Color(1, 0.35, 0.3) if gone else Color(1, 1, 1), 1.0)
			var s := str(i + 1)
			_marks.draw_string(font, at + Vector2(-3.0 * s.length(), 3.5), s, HORIZONTAL_ALIGNMENT_LEFT, -1, 9, Color(1, 0.6, 0.55) if gone else Color(1, 1, 1)))
	_marks.queue_redraw()


func _unnumber() -> void:
	if _marks != null:
		_marks.queue_free()
		_marks = null


## The way pushed: a phone's left thumb on its stick where the screen is touched (touch.gd), else the keys' way.
func _push(d: Vector2) -> void:
	var T = M._touch
	if T != null and T.on:
		T.stick["active"] = d != Vector2.ZERO
		T.stick["dx"] = d.x
		T.stick["dy"] = d.y
	else:
		h.auto_dir = d


## Walked from `a` straight at `b`, the way held as a stick is: how near he came, and how far off the line he was pushed.
func _walk(a: Vector2, b: Vector2, secs := 6.0) -> Array:
	_put(a, (b - a).normalized())
	await M._wait(0.2)
	var t := 0.0
	var off := 0.0
	var line := (b - a).normalized()
	while t < secs and h.world.distance_to(b) > 0.2:
		var wd: Vector2 = b - h.world
		_push(Iso.to_screen(wd.x, wd.y).normalized())
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		var r: Vector2 = h.world - a
		off = maxf(off, absf(r.x * line.y - r.y * line.x))
	_push(Vector2.ZERO)
	await M._wait(0.15)
	return [h.world.distance_to(b), off, t]


func _go(name: String, a: Vector2, b: Vector2, through: Array, want := "") -> void:
	var r: Array = await _walk(a, b)
	var near: String = M.town.station_near()
	var ok: bool = float(r[0]) <= 0.3 and float(r[1]) <= 0.25 and (want == "" or near == want)
	_line(ok, "%s: walked straight from %s to %s over %s: he ended %.2f tiles from it, pushed %.2f off the line, in %.1f s%s" % [name, a, b, through, r[0], r[1], r[2], "" if want == "" else "; in reach of '%s' (wanted '%s')" % [near, want]])


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	M.loot.quest_given = true
	h.walked = 5.0
	# (his first talks heard: they would open by themselves and hold the game, town_talk.gd)
	preload("res://scripts/town_talk.gd").told(M).merge({"met": true, "trip": true, "life": true, "wheel": true}, true)
	await M._wait(1.0)
	var mid := Vector2(13.5, 13.5)

	# THE PICTURES: every pot numbered (by day, the whole hall lit), then the middle by night and by day, as it plays
	await _town(true, mid)
	_number()
	await M._snap("%s/numbered.png" % dir)
	_unnumber()
	await M._wait(0.2)
	await M._snap("%s/middle_day.png" % dir)
	await _town(false, mid)
	await M._snap("%s/middle_night.png" % dir)
	# (as a new game begins: where he first stands)
	var st: Dictionary = M.town.data["start"]
	_put(Vector2(float(st["x"]), float(st["y"])), Vector2(float(st["fx"]), float(st["fy"])))
	await M._wait(0.5)
	await M._snap("%s/start_night.png" % dir)

	# THE FOUR GONE: not laid, not drawn, their tiles open, floor under them
	var W: int = M.map.w
	# (THE PORTAL stands where the bush by the gate did, pot 1: it is not painted there, and its ground is open)
	var by_wheel := 1 if M.town.portal != null else 0
	for i in range(by_wheel, POTS.size()):
		var p: Array = POTS[i]
		var t := _tile(p)
		var open: bool = M.map.walkable(t.x, t.y)
		if (i + 1) in GONE + SINCE:
			var at: Vector2 = Iso.to_screen(float(t.x), float(t.y)) / 2.0
			var floor_n := 0
			var over := 0
			for it in M.look.data["items"]:
				if str(it["layer"]) == "floor" and str(it["kind"]) == "floor" and Vector2(float(it["x"]), float(it["y"])) == at:
					floor_n += 1
				# (anything else that would stand or lie on the tile: a shadow, a light of its own)
				elif str(it["layer"]) in ["stand", "flat"] and str(it.get("what", "")) != "the stairs down" and it.get("d") != null and absf(float(it["x"]) - (at.x)) <= 12.0 and absf(float(it["y"]) - (at.y + 16.0)) <= 7.0:
					over += 1
			# (the town painted anew: its floor is one picture, whole; what stands is asked of the place)
			if M.town.anew != null:
				floor_n = 1
				over = 1 if _drawn(p) else 0
			_line(not _laid(p) and not _drawn(p) and open and floor_n >= 1 and over == 0 and M.map.tile(t.x, t.y) == M.map.FLOOR,
				"pot %d (%s at %s,%s) gone: laid %s, drawn %s, its tile %s open %s, %d floor picture(s) under it, %d thing(s) standing on it" % [i + 1, p[0], p[1], p[2], _laid(p), _drawn(p), t, open, floor_n, over])
		else:
			# (its own ground closed, not its tile: town_feet.gd)
			open = M.map.fits(float(p[1]), float(p[2]), 0.05)
			_line(_laid(p) and _drawn(p) and not open, "pot %d (%s at %s,%s) stands: laid %s, drawn %s, its tile %s open %s" % [i + 1, p[0], p[1], p[2], _laid(p), _drawn(p), t, open])
	var drawn := 0
	for it in M.look.data["items"]:
		if str(it.get("what", "")) in NAMES:
			drawn += 1
	if M.town.anew != null:
		drawn = POTS.filter(_drawn).size()
	var laid := 0
	for q in M.town.data["props"]:
		if str(q["kind"]) == "piece":
			laid += 1
	_line(drawn == POTS.size() - GONE.size() - SINCE.size() - by_wheel and laid == drawn + by_wheel, "the hall's pots: %d drawn, %d laid (wanted %d of each)" % [drawn, laid, POTS.size() - GONE.size() - SINCE.size()])
	# (every tile of the hall that can be walked can be walked to from where he begins: nothing cut off)
	var seen := {}
	var q := [Vector2i(floori(float(st["x"])), floori(float(st["y"])))]
	seen[q[0]] = true
	while not q.is_empty():
		var c: Vector2i = q.pop_back()
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var e: Vector2i = c + d
			if not seen.has(e) and M.map.walkable(e.x, e.y):
				seen[e] = true
				q.append(e)
	var all := 0
	for i in M.map.walk.size():
		if M.map.walk[i] != 0:
			all += 1
	_line(seen.size() == all, "every open tile of the hall is walked to from where he begins: %d of %d" % [seen.size(), all])

	# WALKED: straight across the middle (over both the middle pots' tiles), straight to the mystic, straight to the wordsmith
	await _go("across the middle, along the hall", Vector2(9.5, 11.5), Vector2(16.5, 11.5), ["pot 2's tile", "pot 3's tile"])
	await _go("across the middle, the other way", Vector2(16.5, 11.5), Vector2(9.5, 11.5), ["pot 3's tile", "pot 2's tile"])
	await _go("across the middle, up the hall", Vector2(14.5, 15.5), Vector2(14.5, 9.5), ["pot 3's tile"])
	await _go("across the middle, corner to corner", Vector2(11.5, 10.5), Vector2(15.5, 12.5), ["pot 3's tile"])
	# (and over the tile the Lexicon stood on, between the two: it is in the stash now, town.gd LEXICON_IN_STASH, and its tile floor)
	await _go("across the middle, over where the Lexicon stood", Vector2(13.5, 10.5), Vector2(13.5, 14.5), ["the Lexicon's tile, open %s" % M.map.walkable(13, 12)])
	await _go("to the mystic from where he begins", Vector2(float(st["x"]), float(st["y"])), Vector2(18.7, 14.5), ["pot 5's tile"], "mystic")
	await M._snap("%s/at_mystic.png" % dir)
	await _go("to the wordsmith from the stairs' top", Vector2(13.5, 17.7), Vector2(10.55, 14.75), ["pot 7's tile"], "wordsmith")
	await M._snap("%s/at_wordsmith.png" % dir)
	await _go("to the wordsmith along the ring's near side", Vector2(12.5, 15.5), Vector2(10.5, 15.5), ["pot 7's tile"], "wordsmith")

	M.loot.morning = false
	print("TOWNPOTS: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
