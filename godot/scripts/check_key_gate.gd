## FLOOR 5'S TWO KEYBEARERS AT THE TEMPLE DOOR, FOUGHT TOGETHER (`--only=keygate`; key_gate.gd; main.gd KEY_HOLDERS_AT_GATE and
## KEY_HOLDERS_LINES, each set for a run by `--keyholders=1|0` and `--keyholderlines=1|0`; docs/gameplay/key_holders_together.md
## part d 6). His words, 30 Nov 2026: “I want to fight both of the key holders outside of the cultist chained gate in floor 5.”
## Story floor 5, its real monsters, the hero set where each case wants him (blows that do not harm him: shot mode's own):
##   OFF:  the Knife at (66.5, 139.5), the Flame at (120.5, 117.5), room 10's five shades on the floor, no key gate, the door's old
##         line.
##   ON:   the two on their spots before the door, asleep and waiting, neither in room 16; room 16's five daggers and two chests,
##         room 9's fifteen, where they were; room 10's packs off the floor; their life, blows, acts and hurry as today.
##         The hero at (113.4, 116.5), 9.1 from the Knife: nothing wakes. At (113.6, 116.5): both woken in the same step, nothing of
##         room 9 woken by it; the Knife's line at once, the Flame's 1.0 s after, the name once (the words on; none, off). A blow on
##         either in the 3.2 s does nothing (the words off, 1.0 s); after, it lands. The words on, both lines up with him at the
##         9-tile edge (the Flame past his sight, not drawn): each wholly on the screen, neither over the other nor over a name (a
##         still of it, keygate_edge_lines, in <shots>); he steps up to 117.5, both in sight: their two names apart (a still,
##         keygate_names_apart).
##         He falls after the meeting: both back on their spots, asleep and waiting; the meeting again on coming near. Back again,
##         a blow on the Flame from 12 tiles begins the meeting.
##         The Knife killed first: the Flame's line, his hurry 1.35; the Flame killed: the last line over him fallen. Both keys on
##         floor that can be walked to from where he came in; both taken, the door opens as today.
##         A fresh floor 5: the door's first line with no key (the new line, the words on; the old, off); the Flame killed first:
##         the Knife's line and hurry, the Knife's last line.
##   BOTH: an endless level's floor 5: neither keybearer there, the door open, no key gate.
## A line a thing; then the sum, KEYGATE.
## `--only=keygatefilm` (`film`): the pictures for him, the switches on: the meeting at the door as he walks up, both waking, the
## lines over them, the Knife falling and the Flame quickening, the keys falling, the Flame falling, the keys taken, the door
## opening; phone-size stills (the window's own size) and the frames of a film (every second frame, with what happens told in
## `captions.txt`) in <shots>/film.
extends RefCounted

const Keybearers := preload("res://scripts/keybearers.gd")
const KeyGate := preload("res://scripts/key_gate.gd")
const Temple := preload("res://scripts/temple.gd")
const Iso := preload("res://scripts/iso.gd")

var M
var h
var n := 0
var bad: Array = []
var dir := ""


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("KEYGATE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## (as the floors' own checks keep him: a word come by is not pressed on him here, the gear screen it opens holds the game)
func _wait(secs: float, until := Callable()) -> bool:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		M.loot.offer = ""
		if until.is_valid() and until.call():
			return true
	return false


func _go(place: String) -> void:
	M.go_to(place, "start")
	await _wait(0.3)
	var t := 0.0
	while (M.place != place or M._going) and t < 20.0:
		await _wait(0.2)
		t += 0.2
	await _wait(0.4)


func _kind(k: String):
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == k and not m.dead:
			return m
	return null


func _of_packs(ids: Array) -> Array:
	return M._monsters.list.filter(func(o): return is_instance_valid(o) and not o.dead and ids.has(o.pack_id))


func _near(a: Vector2, b: Vector2) -> bool:
	return a.distance_to(b) < 0.01


func _said(m) -> String:
	return str(m._said) if m != null and is_instance_valid(m) and m._said_t > 0.0 else ""


## The lines the floor has said (loot.gd say), newest last.
func _msgs() -> Array:
	return M.loot.msgs.map(func(o): return str(o["text"]))


## The floor's monsters as monsters.json has them, by pack.
func _json_packs(ids: Array) -> Array:
	var J: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/floor5/monsters.json"))
	return J["monsters"].filter(func(o): return ids.has(int(o["packId"])))


## Every tile that can be walked to from where he came in, the floor's doors and gates opened as he would open them (its lever
## pulled, a room's gates up), the temple door shut.
func _reach_from(start: Vector2) -> Dictionary:
	var map = M.map
	var opened := {}
	for dd in map.doors:
		if dd["kind"] == "templedoor":
			continue
		for t in dd["tiles"] + dd.get("way", []):
			opened[int(t)] = true
	var seen := {}
	var q := [Vector2i(floori(start.x), floori(start.y))]
	seen[q[0]] = true
	while not q.is_empty():
		var c: Vector2i = q.pop_back()
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var p: Vector2i = c + d
			if seen.has(p) or p.x < 0 or p.y < 0 or p.x >= map.w or p.y >= map.h or not (map.walkable(p.x, p.y) or opened.has(p.y * map.w + p.x)):
				continue
			seen[p] = true
			q.append(p)
	return seen


func _set_hero(at: Vector2) -> void:
	h.world = at
	h.auto_dir = Vector2.ZERO
	h._place()


## He falls, and is back where he came in (hero.gd _fall, _back: those after him put to sleep).
func _fall_and_back() -> void:
	h._fall()
	await _wait(0.2)
	h._back()
	await _wait(0.2)


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	await _go("floor5")
	var on: bool = M.key_holders_on()
	var words: bool = M.key_holder_lines_on()
	print("KEYGATE switches: KEY_HOLDERS_AT_GATE %s, KEY_HOLDERS_LINES %s (on floor 5: %s, %s)" % [M.KEY_HOLDERS_AT_GATE, M.KEY_HOLDERS_LINES, on, words])
	if on:
		await _on(words)
	else:
		await _off()
	await _endless()
	print("KEYGATE: %d of %d as they should be%s" % [n - bad.size(), n, "" if bad.is_empty() else "; wrong: %s" % [bad]])


func _off() -> void:
	var kn = _kind("keyblade")
	var fl = _kind("keyflame")
	var shades := _of_packs([20])
	_line(kn != null and fl != null and _near(kn.world, Vector2(66.5, 139.5)) and _near(fl.world, Vector2(120.5, 117.5)) and shades.size() == 5 and M.key_gate == null and not M.temple.keepers,
		"off: the Knife at %s, the Flame at %s, room 10's shades %d, key gate %s, the door's keepers line %s" % [kn.world if kn else "-", fl.world if fl else "-", shades.size(), M.key_gate, M.temple.keepers])
	_set_hero(Vector2(127.0, 115.5))
	await _wait(1.0, func(): return M.temple.told)
	_line(M.temple.told and _msgs().has(Temple.MINE_LINE) and not _msgs().has(Temple.KEEPERS_LINE), "off: the door's first line with no key: %s" % [_msgs().filter(func(s): return s.begins_with("Two chains"))])


func _on(words: bool) -> void:
	var G = M.key_gate
	var kn = _kind("keyblade")
	var fl = _kind("keyflame")
	if G == null or kn == null or fl == null:
		_line(false, "on: no key gate (%s) or a keybearer missing (%s, %s)" % [G, kn, fl])
		return
	# THE TWO ON THEIR SPOTS
	var in16 := func(m): return m.world.x >= 62.0 and m.world.x <= 70.0 and m.world.y >= 136.0 and m.world.y <= 142.0
	_line(_near(kn.world, Vector2(122.5, 116.5)) and _near(fl.world, Vector2(125.5, 114.5)) and kn.face == Vector2(-1, 0) and fl.face == Vector2(-1, 0)
		and kn.state == "sleep" and fl.state == "sleep" and kn.waits and fl.waits and not in16.call(kn) and not in16.call(fl),
		"on: the Knife at %s, the Flame at %s, facing %s and %s, %s and %s, waiting %s and %s; in room 16: %s, %s" % [kn.world, fl.world, kn.face, fl.face, kn.state, fl.state, kn.waits, fl.waits, in16.call(kn), in16.call(fl)])
	# ROOM 16, ROOM 10, ROOM 9
	var daggers := _of_packs([27])
	var want16 := _json_packs([27])
	var at16 := daggers.size() == 5
	for o in want16:
		at16 = at16 and daggers.any(func(m): return _near(m.world, Vector2(float(o["x"]), float(o["y"]))))
	var chests: Array = M.map.props.filter(func(p): return p["kind"] == "chest" and float(p["x"]) >= 62.0 and float(p["x"]) <= 70.0 and float(p["y"]) >= 136.0 and float(p["y"]) <= 142.0)
	var r10: Array = M._monsters.list.filter(func(o): return is_instance_valid(o) and o.pack_id >= 0 and o.pack_id < M.map.packs.size() and int(M.map.packs[o.pack_id]) == 10)
	var r9 := _of_packs([17, 18, 19])
	var want9 := _json_packs([17, 18, 19])
	var at9 := r9.size() == 15
	for o in want9:
		at9 = at9 and r9.any(func(m): return _near(m.world, Vector2(float(o["x"]), float(o["y"]))) and m.state == "sleep")
	_line(at16 and chests.size() == 2 and chests.all(func(p): return int(p["state"]) == 0) and r10.is_empty() and G.removed == 5 and at9,
		"on: room 16's daggers %d where they were %s, its chests %d shut; room 10's packs on the floor %d (taken off %d); room 9's %d where they were, asleep %s" % [daggers.size(), at16, chests.size(), r10.size(), G.removed, r9.size(), at9])
	# THEIR NUMBERS AS TODAY
	var nums := "the Knife %d life, blows %.1f to %.1f, hurry %.2f; the Flame %d life, blows %.1f to %.1f, hurry %.2f" % [kn.max_life, kn.dmg_min, kn.dmg_max, kn.h2.hurry, fl.max_life, fl.dmg_min, fl.dmg_max, fl.h2.hurry]
	_line(roundi(kn.max_life) == 312 and roundi(fl.max_life) == 260 and absf(kn.dmg_min - 15.0) < 0.06 and absf(kn.dmg_max - 22.6) < 0.06 and absf(fl.dmg_min - 16.9) < 0.06 and absf(fl.dmg_max - 24.4) < 0.06
		and kn.h2._acts() == Keybearers.KNIFE_ACTS and fl.h2._acts() == Keybearers.FLAME_ACTS and kn.h2.hurry == 1.0 and fl.h2.hurry == 1.0, "on: %s; their acts KNIFE_ACTS and FLAME_ACTS" % nums)
	# NOT YET: 9.1 tiles from the Knife (room 9's held so that only the meeting could wake them: monsters.wake wakes even one that waits)
	for m in r9:
		m.waits = true
	_set_hero(Vector2(113.4, 116.5))
	await _wait(0.6)
	_line(kn.state == "sleep" and fl.state == "sleep" and not G.met, "the hero 9.1 tiles from the Knife (%.2f): nothing wakes (%s, %s, met %s)" % [h.world.distance_to(kn.world), kn.state, fl.state, G.met])
	# THE MEETING
	var woke := {}
	var f0 := Engine.get_process_frames()
	_set_hero(Vector2(113.6, 116.5))
	await _wait(1.0, func():
		for m in [kn, fl]:
			if m.state != "sleep" and not woke.has(m.kind):
				woke[m.kind] = Engine.get_process_frames()
		return woke.size() == 2)
	var r9woke := r9.filter(func(m): return m.state != "sleep").size()
	_line(woke.size() == 2 and woke["keyblade"] == woke["keyflame"] and G.met and kn.waits and fl.waits and r9woke == 0,
		"the hero 8.9 tiles from the Knife: both awake in the same step (frames %s), waiting %s and %s; room 9 woken by it: %d" % [woke, kn.waits, fl.waits, r9woke])
	var meet_frame := _frame_of(G, "meet")
	await _wait(0.2)
	var knife_said := _said(kn)
	var card: Dictionary = M._hud.card.duplicate()
	# A blow in the wait does nothing
	var l0: float = kn.life
	var l1: float = fl.life
	kn.damage(20.0)
	fl.damage(20.0)
	await _wait(0.1)
	var not_yet: bool = kn._not_yet > 0.0 and fl._not_yet > 0.0
	await _wait(1.0)
	var flame_said := _said(fl)
	# (both lines up, he at the 9-tile edge, the Flame 12 tiles off: each line on the screen, none over another or over a name)
	var apart1 := _apart(kn, fl, false)
	var both_up: bool = kn.says_over() and fl.says_over()
	_line(apart1[0] and kn.pair == fl and fl.pair == kn and (both_up if words else not kn.says_over() and not fl.says_over()),
		"in the meeting, he at %.1f tiles from the Knife and %.1f from the Flame (the Flame drawn %s), both lines up %s: %s" % [h.world.distance_to(kn.world), h.world.distance_to(fl.world), fl.visible, both_up, apart1[1]])
	if words and dir != "":
		await _still("keygate_edge_lines")
	# (he steps up, both in his sight: their names apart)
	_set_hero(Vector2(117.5, 115.5))
	await _wait(0.25)
	var apart2 := _apart(kn, fl)
	_line(apart2[0], "he at 117.5, both in sight (drawn %s, %s): their names apart: %s" % [kn.visible, fl.visible, apart2[1]])
	if dir != "":
		await _still("keygate_names_apart" if words else "keygate_names_apart_words_off")
	_line(kn.life == l0 and fl.life == l1 and not_yet, "a blow on each in the wait: life %d and %d as before (%d, %d), 'Not yet' over them %s" % [kn.life, fl.life, l0, l1, not_yet])
	if words:
		var lk := _frame_of(G, "line keyblade")
		var lf := _frame_of(G, "line keyflame")
		_line(knife_said == KeyGate.KNIFE_LINE and flame_said == KeyGate.FLAME_LINE and lk == meet_frame and lf - meet_frame >= 29 and lf - meet_frame <= 31 and _count(G, "card") == 1 and str(card.get("name", "")) == KeyGate.NAME and absf(float(card.get("secs", 0.0)) - 3.2) < 0.001,
			"the words: the Knife '%s' at the meeting's step (%d, %d), the Flame '%s' %d frames after; the name '%s' for %.1f s, %d time(s)" % [knife_said, lk, meet_frame, flame_said, lf - meet_frame, card.get("name", ""), float(card.get("secs", 0.0)), _count(G, "card")])
	else:
		_line(knife_said == "" and flame_said == "" and _count(G, "card") == 0 and _count(G, "line keyblade") + _count(G, "line keyflame") == 0 and str(card.get("name", "")) != KeyGate.NAME,
			"the words off: nothing said over them ('%s', '%s'), no name across the screen (%s)" % [knife_said, flame_said, card.get("name", "")])
	await _wait(2.4, func(): return not kn.waits)
	await _wait(0.1)
	l0 = kn.life
	l1 = fl.life
	kn.damage(20.0)
	fl.damage(20.0)
	await _wait(0.1)
	var want_f := roundi(G.wait() * 30.0)
	_line(not kn.waits and not fl.waits and kn.life < l0 and fl.life < l1 and absi(_frame_of(G, "fight") - meet_frame - want_f) <= 1 and G.wait() == (KeyGate.WAIT if words else KeyGate.WAIT_SILENT),
		"after the wait (%d frames; %.1f s, the words %s): they fight, and a blow lands: %d to %d, %d to %d" % [_frame_of(G, "fight") - meet_frame, G.wait(), "on" if words else "off", l0, kn.life, l1, fl.life])
	kn.life = kn.max_life
	fl.life = fl.max_life
	await _wait(1.5)
	# HE FALLS
	await _fall_and_back()
	_line(_near(kn.world, Vector2(122.5, 116.5)) and _near(fl.world, Vector2(125.5, 114.5)) and kn.state == "sleep" and fl.state == "sleep" and kn.waits and fl.waits and not G.met and kn.face == Vector2(-1, 0),
		"he falls after the meeting: both back on their spots (%s, %s), asleep (%s, %s), waiting (%s, %s), met %s" % [kn.world, fl.world, kn.state, fl.state, kn.waits, fl.waits, G.met])
	_set_hero(Vector2(113.6, 116.5))
	await _wait(1.3, func(): return _count(G, "meet") == 2 and (not words or _count(G, "line keyflame") == 2))
	_line(_count(G, "meet") == 2 and kn.state != "sleep" and fl.state != "sleep" and kn.waits and (not words or (_count(G, "line keyblade") == 2 and _count(G, "line keyflame") == 2 and _count(G, "card") == 2)),
		"coming near again: the meeting again (%d meetings, the lines %d and %d, the name %d)" % [_count(G, "meet"), _count(G, "line keyblade"), _count(G, "line keyflame"), _count(G, "card")])
	# A BLOW FROM 12 TILES
	await _wait(2.5, func(): return not kn.waits)
	await _fall_and_back()
	_set_hero(Vector2(113.5, 114.5))
	await _wait(0.4)
	var before: bool = G.met
	l1 = fl.life
	fl.damage(10.0)
	await _wait(0.2)
	_line(not before and G.met and _count(G, "meet") == 3 and fl.life == l1 and kn.state != "sleep" and fl.state != "sleep",
		"a blow on the Flame from %.1f tiles (the Knife %.1f): met before %s, after %s; his life %d as before" % [h.world.distance_to(fl.world), h.world.distance_to(kn.world), before, G.met, fl.life])
	await _wait(3.2, func(): return not kn.waits)
	for m in r9:
		m.waits = false
	await _kills(kn, fl, words, "the Knife", "the Flame")
	# THE KEYS: on floor that can be walked to; both taken, the door opens
	var keys: Array = Keybearers.keys_lying(M._monsters)
	var reach := _reach_from(h.home)
	_line(keys.size() == 2 and keys.all(func(k): return reach.has(Vector2i(floori(k.x), floori(k.y)))), "both keys lying, on floor that can be walked to from where he came in: %s" % [keys])
	for k in keys:
		_set_hero(k)
		await _wait(1.0, func(): return not Keybearers.keys_lying(M._monsters).has(k))
	_set_hero(Vector2(127.0, 115.5))
	await _wait(6.0, func(): return M.temple.open)
	_line(M.temple.keys == 2 and M.temple.open and M.map.walk[int(M.temple._door["tiles"][1])] == 1, "both keys taken (%d); the door opens: %s, walked %s" % [M.temple.keys, M.temple.open, M.map.walk[int(M.temple._door["tiles"][1])]])
	# A FRESH FLOOR 5: THE DOOR'S FIRST LINE, AND THE FLAME KILLED FIRST
	await _go("town")
	await _go("floor5")
	G = M.key_gate
	kn = _kind("keyblade")
	fl = _kind("keyflame")
	if G == null or kn == null or fl == null:
		_line(false, "a fresh floor 5: no key gate or a keybearer missing")
		return
	_set_hero(Vector2(127.0, 115.5))
	await _wait(1.0, func(): return M.temple.told)
	var want := Temple.KEEPERS_LINE if words else Temple.MINE_LINE
	var other := Temple.MINE_LINE if words else Temple.KEEPERS_LINE
	_line(M.temple.told and _msgs().has(want) and not _msgs().has(other) and M.temple.keepers == words, "a fresh floor 5, the door's first line with no key: %s" % [_msgs().filter(func(s): return s.begins_with("Two chains"))])
	await _wait(4.0, func(): return G.met and not kn.waits)
	await _kills(fl, kn, words, "the Flame", "the Knife", true)


## The first killed, then the other: the one left's line and hurry; the last's line over him fallen.
func _kills(first, second, words: bool, a: String, b: String, fall := false) -> void:
	var G = M.key_gate
	first.damage(first.life + 1000.0)
	await _wait(0.1)
	var left_said := _said(second)
	_line(first.dead and not second.dead and second.h2.hurry == KeyGate.HURRY and first.h2.hurry == 1.0 and G.first_fell == first.kind and (left_said == KeyGate.LEFT_LINE if words else left_said == ""),
		"%s killed first: %s's hurry %.2f; said over him: '%s'" % [a, b, second.h2.hurry, left_said])
	await _wait(0.5)
	# (HE FALLS WITH ONE LEFT: the one left back on his spot, asleep, waiting for nothing, quickened still; woken by the game's own
	# rule as he comes near, nothing said, no meeting)
	if fall:
		await _wait(1.6)
		var meets := _count(G, "meet")
		var lines_n: int = G.told.filter(func(e): return str(e[1]).begins_with("line")).size()
		await _fall_and_back()
		var back: bool = _near(second.world, KeyGate.SPOTS[second.kind]) and second.state == "sleep" and not second.waits and second.h2.hurry == KeyGate.HURRY
		_set_hero(Vector2(113.6, 116.5) if second.kind == "keyblade" else Vector2(116.6, 114.5))
		await _wait(1.0, func(): return second.state != "sleep")
		var lines_after: int = G.told.filter(func(e): return str(e[1]).begins_with("line")).size()
		_line(back and second.state != "sleep" and not second.waits and _count(G, "meet") == meets and lines_after == lines_n and _said(second) == "",
			"he falls with %s left: back on his spot %s, asleep, waiting for nothing, hurry %.2f; coming near, he wakes (%s) with no meeting (%d) and nothing said ('%s')" % [b, back, second.h2.hurry, second.state, _count(G, "meet") - meets, _said(second)])
	second.damage(second.life + 1000.0)
	await _wait(0.1)
	var last := str(second._said) if second._said_t > 0.0 and second._said_fallen else ""
	_line(second.dead and (last == KeyGate.LAST_LINE if words else last == ""), "%s killed: said over him fallen: '%s'" % [b, last])
	await _wait(1.0)


## Their names' boxes and their lines' boxes on the screen (monster.gd name_view_box, slip_box): both names shown, no box over
## another, every line wholly on the screen (`both`: both names shown). [whether so, what was seen]
func _apart(kn, fl, both := true) -> Array:
	var view: Rect2 = M.get_viewport().get_visible_rect()
	var boxes := {}
	for m in [kn, fl]:
		var nb: Rect2 = m.name_view_box()
		if nb.has_area():
			boxes["%s name" % m.kind] = nb
		if m.says_over():
			boxes["%s line" % m.kind] = m.slip_box()
	var ok: bool = not both or (boxes.has("keyblade name") and boxes.has("keyflame name"))
	var said := []
	var keys: Array = boxes.keys()
	for i in keys.size():
		var a: Rect2 = boxes[keys[i]]
		said.append("%s %d,%d %dx%d" % [keys[i], a.position.x, a.position.y, a.size.x, a.size.y])
		if str(keys[i]).ends_with("line") and not view.encloses(a):
			ok = false
			said.append("(off the screen)")
		for j in range(i + 1, keys.size()):
			if a.intersects(boxes[keys[j]]):
				ok = false
				said.append("(over %s)" % keys[j])
	return [ok, "; ".join(said) + "; the Flame's name lifted %d" % fl.name_lift()]


func _frame_of(G, what: String) -> int:
	for e in G.told:
		if e[1] == what:
			return e[0]
	return -1


func _count(G, what: String) -> int:
	return G.told.filter(func(e): return e[1] == what).size()


## AN ENDLESS LEVEL'S FLOOR 5 (the switch as the run has it): neither there, the door open, no key gate.
func _endless() -> void:
	M.open_endless(20)
	M.endless_floor = 5
	M.go_endless()
	await _wait(0.3)
	var t := 0.0
	while not (M.in_endless and M.place == "floor5" and not M._going) and t < 20.0:
		await _wait(0.2)
		t += 0.2
	await _wait(0.4)
	var keyb: int = M._monsters.list.filter(func(o): return is_instance_valid(o) and (o.kind == "keyblade" or o.kind == "keyflame")).size()
	_line(M.in_endless and M.place == "floor5" and keyb == 0 and M.temple != null and M.temple.open and M.key_gate == null,
		"an endless level's floor 5: in endless %s, keybearers %d, the door open %s, key gate %s" % [M.in_endless, keyb, M.temple.open if M.temple != null else "-", M.key_gate])
	M.in_endless = false


# --- THE PICTURES FOR HIM ---

var _fdir := ""
var _fi := 0
var _filming := false
var _caps: Array = []
var _cap := ""
var _k := 0


## The window as it is, at its own size (the phone's).
func _still(name: String) -> void:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	img.save_png("%s/%s.png" % [dir, name])
	print("KEYGATEFILM still %s (%dx%d)" % [name, img.get_width(), img.get_height()])


## Frames go by, every second one kept for the film (15 a second), with what is happening.
func _roll(secs: float, until := Callable()) -> bool:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		M.loot.offer = ""
		h.life = h.max_life
		_k += 1
		if _filming and _k % 2 == 0:
			await RenderingServer.frame_post_draw
			var img: Image = M.get_viewport().get_texture().get_image()
			img.save_jpg("%s/f%04d.jpg" % [_fdir, _fi], 0.9)
			_caps.append("%04d\t%s" % [_fi, _cap])
			_fi += 1
		if until.is_valid() and until.call():
			return true
	return false


## He walks (as a stick held) toward `to` until within `near` of it (or `until` says so).
func _walk(to: Vector2, near: float, most: float, until := Callable()) -> void:
	var t := 0.0
	while h.world.distance_to(to) > near and t < most and not (until.is_valid() and until.call()):
		var w: Vector2 = (to - h.world).normalized()
		h.auto_dir = Iso.to_screen(w.x, w.y).normalized()
		await _roll(1.0 / 30.0)
		t += 1.0 / 30.0
	h.auto_dir = Vector2.ZERO


## He strikes at `m` for `secs` (turned to him), the blows the check's own so that it goes on: `to` his life's share at the end.
func _fight(m, secs: float, to: float) -> void:
	var t := 0.0
	var from: float = m.life
	while t < secs and not m.dead:
		var w: Vector2 = m.world - h.world
		if w.length() > 1.6:
			h.auto_dir = Iso.to_screen(w.x, w.y).normalized()
			h.auto_attack = false
		else:
			h.auto_dir = Vector2.ZERO
			h.auto_attack = true
		await _roll(0.2)
		t += 0.2
		var want: float = lerpf(from, m.max_life * to, clampf(t / secs, 0.0, 1.0))
		if m.life > want + 1.0 and not m.waits:
			m.damage(roundf(m.life - want))
	h.auto_attack = false
	h.auto_dir = Vector2.ZERO


func film(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	_fdir = d + "/film"
	DirAccess.make_dir_recursive_absolute(_fdir)
	await _go("floor5")
	var G = M.key_gate
	var kn = _kind("keyblade")
	var fl = _kind("keyflame")
	if G == null or kn == null or fl == null or not G.lines:
		print("KEYGATEFILM: the switches are not both on (key gate %s, words %s)" % [G, G.lines if G != null else "-"])
		return
	# (room 9's packs, met and killed on the way in before he comes to the ground: taken off for the film)
	for m in _of_packs([17, 18, 19]):
		M._monsters.list.erase(m)
		m.queue_free()
	# (he has walked before, so the first lesson is not up; and the check's hand walks him as a film of the game's does, the
	# touch stick's hands off him: hero.gd scene_pace)
	h.walked = 9999.0
	M.loot.taught = true
	h.scene_pace = 1.0
	# (their blows on him as the game shows them, his life kept full each frame: _roll)
	h.unhurt = false
	_set_hero(Vector2(108.5, 115.5))
	await _wait(1.0)
	_filming = true
	_cap = "Floor 5: he comes up the mine toward the temple door. Both keybearers wait before it."
	await _roll(1.0)
	await _still("keygate_01_before_the_meeting")
	await _walk(Vector2(122.0, 115.5), 0.5, 3.0, func(): return G.met)
	_cap = "Within 9 tiles of either: both wake together, say their lines, and wait 3.2 s, unharmed."
	# (he walks on a few steps in their wait, as a player would, so that both are in his sight)
	var met_t := 0.0
	var step := 1.0 / 30.0
	while met_t < 1.4:
		var w: Vector2 = Vector2(118.0, 115.5) - h.world
		h.auto_dir = Iso.to_screen(w.x, w.y).normalized() if w.length() > 0.3 else Vector2.ZERO
		await _roll(step)
		met_t += step
		if absf(met_t - 0.5) < step / 2.0:
			await _still("keygate_02_both_wake_the_knife_speaks")
	h.auto_dir = Vector2.ZERO
	await _still("keygate_03_both_lines_and_the_name")
	_cap = "A blow in the wait does nothing: \"Not yet\"."
	kn.damage(10.0)
	fl.damage(10.0)
	await _roll(1.0)
	_cap = "The fight: the Knife up close, the Flame casting from behind."
	await _roll(1.5, func(): return not kn.waits)
	await _fight(kn, 5.0, 0.15)
	await _still("keygate_04_the_fight")
	_cap = "The Knife falls; his key drops. The Flame: \"One chain still holds.\" Now quicker (x1.35)."
	kn.damage(ceilf(kn.life))
	await _roll(0.5)
	await _still("keygate_05_the_knife_falls_the_flame_speaks")
	await _roll(0.6)
	_cap = "The Flame alone, quickened: his fan every 3.0 s, not 4."
	await _fight(fl, 6.0, 0.1)
	await _still("keygate_06_the_flame_quickened")
	_cap = "The Flame falls: \"He will raise me.\" His key drops beside him."
	fl.damage(ceilf(fl.life))
	await _roll(0.6)
	await _still("keygate_07_the_flame_falls_the_last_line")
	await _roll(0.9)
	await _still("keygate_08_both_keys_lying")
	_cap = "Both keys taken."
	for k in Keybearers.keys_lying(M._monsters):
		await _walk(k, 0.3, 4.0)
		await _roll(0.4)
	_cap = "At the door with both keys: the chains fall, the doors open."
	await _walk(Vector2(127.6, 115.5), 0.3, 5.0)
	await _roll(1.0)
	await _still("keygate_09_the_chains_fall")
	await _roll(0.6)
	await _roll(4.0, func(): return M.temple.open)
	await _roll(0.8)
	await _still("keygate_10_the_door_open")
	_filming = false
	h.scene_pace = 0.0
	h.unhurt = true
	var f := FileAccess.open(_fdir + "/captions.txt", FileAccess.WRITE)
	f.store_string("\n".join(_caps) + "\n")
	f.close()
	print("KEYGATEFILM: %d frames, keys held %d, the door open %s" % [_fi, M.temple.keys, M.temple.open])
