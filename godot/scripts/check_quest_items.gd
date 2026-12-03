## QUEST ITEMS IN THEIR OWN GREEN, THE PICTURES AND THE PROOF (`--only=questitems --shots=<dir> --phone=1266x585 --touch=1`,
## with `--fixed-fps 30`; quest_look.gd QUEST_ITEM_LOOK, ON in the game since his yes, 3 Dec 2026: this check puts it on or off for
## itself and puts back what it found). His words, 1 Dec 2026: “Question items dropped by enemies need to be a bright color.
## Green or cyan or something.  It’s hard to tell them apart from the white loot”.
##   On each floor of `--floors=` (default floor1, dark; floor7, bright; floor9, the Pinewood, green, where the ward-stone pieces drop): the hero set on open floor, and to his right a pile of loot lying
##   as an enemy leaves it: plain gear (white), magic (blue), rare (yellow), gold, and among them a piece of the ward-stone and a
##   page of the muster roll. TODAY (switch off), then NEW (on), each from the same luck, so the same pieces in the same places.
##   Then every quest item that lies, side by side (the ward-stone piece, the muster roll page, an unstruck page, the clapper,
##   the songbird's key and spring, a temple key, the Stoker's crank gear), today and new.
##   Its lines: each picture taken; off, nothing of the look made; on, every quest item's name green and its shaft there. The
##   last line QUESTITEMS: N checks, M wrong. Run on the game as it was (no quest_look.gd), it goes through the same steps in the
##   same time and from the same luck, so that its TODAY pictures and these can be laid one on the other, pixel for pixel.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")

var M
var h
var L
var QL = null
var dir := ""
var n := 0
var bad: Array = []
var _laid: Array = []
var _start := Vector2.ZERO


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("QUESTITEMS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _frame() -> void:
	M.loot.offer = ""
	if M._inv.visible:
		M._inv.toggle()
	await M.get_tree().process_frame


func _hold(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await _frame()
		t += M.get_process_delta_time()


func _look(on: bool) -> void:
	if QL != null:
		QL.QUEST_ITEM_LOOK = on


## The pile, as rows from the back to the front (s: x + y off its middle) and across (d: x - y), in tiles.
const PILE := [
	["magic", -2.5, 0.6], ["plain", -1.5, -1.6], ["piece", -0.5, 0.9], ["rare", 0.5, -0.9], ["plain", 1.5, 1.3],
	["roll", 2.5, -0.6], ["gold", 0.2, 2.6], ["plain", 3.2, 1.6],
]
## The side-by-side: every quest item that lies, across (d), on one row.
const AWAY := {"floor7": Vector2(-5, 5), "floor9": Vector2(-5, 5)}
const ALL := ["piece", "roll", "page", "clapper", "key", "spring", "templekey", "gear"]


func _at(mid: Vector2, s: float, d: float) -> Vector2:
	return mid + Vector2((s + d) / 2.0, (s - d) / 2.0)


## (the side-by-side: two rows behind him, out of his reach, their names clear of each other)
func _row_at(hero_at: Vector2, i: int) -> Vector2:
	return _at(hero_at, -5.0 if i % 2 == 0 else -6.6, -7.5 + i * 2.25)


## A spot for him with open floor to his right for the pile (and for the row of quest items): the floor's start, or near it.
func _spot(row: bool) -> Vector2:
	# (on the Ledge Road and in the Pinewood, off the floor's start, the waypoint and the rocks there, onto the open ground to its left)
	var start: Vector2 = _start + AWAY.get(str(M.place), Vector2.ZERO)
	for r in range(0, 14):
		for dy in range(-r, r + 1):
			for dx in range(-r, r + 1):
				if maxi(absi(dx), absi(dy)) != r:
					continue
				var p := Vector2(floori(start.x) + dx + 0.5, floori(start.y) + dy + 0.5)
				if _open(p, row):
					return p
	return start


func _open(p: Vector2, row: bool) -> bool:
	var spots: Array = []
	spots.append(p)
	var mid := p + Vector2(2.6, -2.6)
	if row:
		for i in ALL.size():
			spots.append(_row_at(p, i))
	else:
		for e in PILE:
			spots.append(_at(mid, float(e[1]), float(e[2])))
	for q in spots:
		for oy in [-1, 0, 1]:
			for ox in [-1, 0, 1]:
				if not M.map.walkable(floori(q.x) + ox, floori(q.y) + oy) or absf(M.map.lift_at(q.x + ox, q.y + oy) - M.map.lift_at(p.x, p.y)) > 0.5:
					return false
	return true


## One thing laid at `at`: gear of a rarity, gold, or a quest item; what it made, for clearing it away.
func _lay(what: String, at: Vector2) -> void:
	match what:
		"plain", "magic", "rare":
			var it: Dictionary = L._piece_of(L._tp(), ["plain", "magic", "rare"].find(what))
			L._drop("gear", at, it["icon"], {"item": it})
			_laid.append(L._drops[-1]["node"])
		"gold":
			L._drop("gold", at, "gold:2", {"amount": 64})
			_laid.append(L._drops[-1]["node"])
		"piece", "roll":
			M.quest610._thing(what, at, 0)
			_laid.append(M.quest610._things[-1]["node"])
		"page", "clapper":
			M.quest1115._thing(what, at, 0)
			_laid.append(M.quest1115._things[-1]["node"])
		"key", "spring":
			M.quest1620._thing(what, at)
			_laid.append(M.quest1620._things[-1]["node"])
		"templekey":
			var k = load("res://scripts/keybearers.gd").TempleKey.new()
			k.mgr = M._monsters
			k.at = at
			k.from = at
			k.t = 3.0
			M._monsters.stands.add_child(k)
			_laid.append(k)
		"gear":
			# (the Stoker's crank gear as it lies once its name shows, its name over it as furnace.gd gives it)
			var Stoker = load("res://scripts/stoker.gd")
			var g = Stoker.Gear.new()
			g.mgr = M._monsters
			g.at = at
			g.t = Stoker.DIES_LONG + 0.5
			M._monsters.perils.add_child(g)
			var tag = load("res://scripts/loot.gd")._Tag.new()
			tag.text = "Crank gear"
			tag.color = Color("#e8dcc0")
			tag.z_index = 60
			g.add_child(tag)
			if QL != null:
				QL.mark(g, tag, M.look)
			_laid.append(g)


func _clear() -> void:
	for node in _laid:
		if is_instance_valid(node):
			node.queue_free()
	_laid = []
	L._drops = L._drops.filter(func(d): return is_instance_valid(d["node"]) and not d["node"].is_queued_for_deletion())
	for q in [M.quest610, M.quest1115, M.quest1620]:
		q._things = []


## Every quest item's name lying now, and whether each is green and stands in its shaft.
func _names() -> Array:
	var out: Array = []
	for node in _laid:
		if not is_instance_valid(node):
			continue
		var tags: Array = []
		var shafts := 0
		for c in node.find_children("*", "", true, false):
			if c.get("text") != null and c.get("up") != null and c.get("color") != null:
				tags.append(c)
			if c.get("thing") != null and c.get("label") != null:
				shafts += 1
		for t in tags:
			out.append({"text": t.text, "color": t.color, "shaft": shafts > 0})
	return out


func _quest_names() -> Array:
	var gear_names: Array = []
	for d in L._drops:
		if d["kind"] == "gear" and d.has("tag"):
			gear_names.append(d["tag"].text)
	return _names().filter(func(e): return not gear_names.has(e["text"]))


## The floor's monsters stood still and out of the picture (none killed: what is killed drops), so that the loot is seen alone.
func _still_foes() -> void:
	var far: Vector2 = h.world + Vector2(60, 60)
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.process_mode = Node.PROCESS_MODE_DISABLED
			o.visible = false
			o.world = far
			o.position = Iso.to_screen(far.x, far.y)


func _floor(where: String) -> void:
	M.way_depth = maxi(M.way_depth, 20)
	await M.go_to(where, "down")
	_start = h.world
	await _hold(0.2)
	_still_foes()
	await _hold(1.4)
	var name := where
	# (THE PILE)
	h.world = _spot(false)
	h.position = Iso.to_screen(h.world.x, h.world.y)
	await _hold(1.0)
	var mid: Vector2 = h.world + Vector2(2.6, -2.6)
	for look in [false, true]:
		# (on the game as it was, the new pass is gone through all the same, its picture apart: the same time passes)
		_look(look)
		seed(4242)
		for e in PILE:
			_lay(str(e[0]), _at(mid, float(e[1]), float(e[2])))
		await _hold(1.2)
		var shot := "%s/%s_pile_%s.png" % [dir, name, ("new" if QL != null else "absent") if look else "today"]
		await M._snap(shot)
		var q := _quest_names()
		if look and QL != null:
			_line(q.size() == 2 and q.all(func(e): return e["color"] == QL.GREEN and e["shaft"]), "%s, new: the ward-stone piece and the muster roll page named in green, each in its shaft (%s)" % [name, ", ".join(q.map(func(e): return e["text"]))])
		elif not look:
			_line(q.size() == 2 and q.all(func(e): return e["color"] == Color("#e8dcc0") and not e["shaft"]), "%s, today: the two named in their near-white, no shaft (%s)" % [name, ", ".join(q.map(func(e): return e["text"]))])
		_line(FileAccess.file_exists(shot), "the picture %s" % shot.get_file())
		_clear()
		await _hold(0.3)
	# (EVERY QUEST ITEM, SIDE BY SIDE)
	h.world = _spot(true)
	h.position = Iso.to_screen(h.world.x, h.world.y)
	await _hold(1.0)
	var row_at: Vector2 = h.world
	for look in [false, true]:
		# (on the game as it was, the new pass is gone through all the same, its picture apart: the same time passes)
		_look(look)
		seed(5151)
		for i in ALL.size():
			_lay(ALL[i], _row_at(row_at, i))
		await _hold(1.2)
		var shot := "%s/%s_all_%s.png" % [dir, name, ("new" if QL != null else "absent") if look else "today"]
		await M._snap(shot)
		var q := _names()
		if look and QL != null:
			_line(q.size() == ALL.size() and q.all(func(e): return e["color"] == QL.GREEN and e["shaft"]), "%s, new: all %d named in green, each in its shaft (%s)" % [name, q.size(), ", ".join(q.map(func(e): return e["text"]))])
		elif not look:
			_line(q.size() == ALL.size() - 1 and q.all(func(e): return e["color"] == Color("#e8dcc0") and not e["shaft"]), "%s, today: %d named in their near-white (the temple key in none), no shaft (%s)" % [name, q.size(), ", ".join(q.map(func(e): return e["text"]))])
		_clear()
		await _hold(0.3)
	_look(false)


## One monster of `kinds` struck dead with the look on, the rest stood still out of the way, the hero 2.5 tiles off what it drops;
## then held until `named` (a Callable) gives its name over it, pictured.
func _drop_of(where: String, kinds: Array, shot: String, named: Callable) -> Array:
	_look(true)
	M.way_depth = maxi(M.way_depth, 20)
	await M.go_to(where, "down")
	await _hold(0.4)
	var target = null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and kinds.has(str(m.kind)) and target == null:
			target = m
	if target == null:
		return []
	for o in M._monsters.list:
		if is_instance_valid(o) and o != target:
			o.process_mode = Node.PROCESS_MODE_DISABLED
			o.visible = false
	h.world = M._free_near(target.world + Vector2(2.0, -2.0))
	h.position = Iso.to_screen(h.world.x, h.world.y)
	await _hold(0.3)
	target.hurt(1e9)
	# (floor 5's keybearers at the temple door, key_gate.gd, on in the game since 3 Dec 2026: the blow wakes both and lands on
	# nothing while they wait ("Not yet"); the wait over, struck dead again)
	if not target.dead and target.get("waits") == true:
		var w := 0.0
		while w < 6.0 and target.waits:
			await _frame()
			w += M.get_process_delta_time()
		target.hurt(1e9)
	var got: Array = []
	var t := 0.0
	while t < 9.0 and got.is_empty():
		await _frame()
		t += M.get_process_delta_time()
		got = named.call()
	await _hold(0.6)
	await M._snap("%s/%s" % [dir, shot])
	_look(false)
	return got


## The names over what lies of `nodes`, each with whether it is green and stands in its shaft, while shown.
func _named_on(nodes: Array) -> Array:
	var out: Array = []
	for node in nodes:
		if not is_instance_valid(node):
			continue
		var shafts := 0
		var tags: Array = []
		for c in node.find_children("*", "", true, false):
			if c.get("text") != null and c.get("up") != null and c.get("color") != null and c.is_visible_in_tree():
				tags.append(c)
			if c.get("thing") != null and c.has_method("shown") and c.shown():
				shafts += 1
		for tg in tags:
			out.append({"text": tg.text, "green": tg.color == QL.GREEN, "shaft": shafts > 0})
		# (lit, with no name over it: the Stoker's gear while furnace.gd's steps are off)
		if tags.is_empty() and shafts > 0:
			out.append({"text": "", "green": false, "shaft": true})
	return out


func _real() -> void:
	var gear := await _drop_of("floor3", ["stoker"], "floor3_real_stoker_gear_new.png", func():
		return _named_on(M._monsters.perils.get_children().filter(func(g): return g.get("at") != null and g.get("t") != null and g.has_method("_draw"))))
	if M.furnace_steps_on():
		_line(gear.size() == 1 and gear[0]["text"] == "Crank gear" and gear[0]["green"] and gear[0]["shaft"], "floor 3, the Stoker struck dead, the furnace's steps on: his crank gear named by furnace.gd, in green, in its shaft (%s)" % [gear])
	else:
		_line(gear.size() == 1 and gear[0]["text"] == "" and gear[0]["shaft"], "floor 3, the Stoker struck dead, the furnace's steps off as in the game: his crank gear, nameless as today, lit in its green shaft (%s)" % [gear])
	var keys := await _drop_of("floor5", ["keyblade", "keyflame"], "floor5_real_temple_key_new.png", func():
		return _named_on(M._monsters.stands.get_children().filter(func(k): return k.get("from") != null and k.get("_named") != null)))
	_line(keys.size() == 1 and keys[0]["text"] == "Temple key" and keys[0]["green"] and keys[0]["shaft"], "floor 5, a keybearer struck dead: his key named Temple key, in green, in its shaft (%s)" % [keys])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	L = M.loot
	dir = d
	h.unhurt = true
	# (no HOW TO PLAY over the pictures)
	L.taught = true
	h.walked = 1000.0
	if FileAccess.file_exists("res://scripts/quest_look.gd"):
		QL = load("res://scripts/quest_look.gd")
	var was: bool = QL.QUEST_ITEM_LOOK if QL != null else false
	# (on in the game since his yes, 3 Dec 2026: “Yes, put them in (Recommended)”; each step below puts it on or off for itself)
	_line(was if QL != null else true, "the switch QUEST_ITEM_LOOK is on in the game" if QL != null else "the game as it was: no quest_look.gd, today's pictures alone")
	var floors: Array = (M._arg("floors") if M._arg("floors") != "" else "floor1,floor7,floor9").split(",")
	for f in floors:
		if str(f) != "none":
			await _floor(str(f))
	# (THE REAL THING, after the pictures, so that it leaves them as they were: floor 3's Stoker and floor 5's keybearers struck
	# dead as the game has them fall, with the look on; what they drop named and lit by the game's own furnace.gd and keybearers.gd)
	if QL != null and M._arg("real") != "0":
		await _real()
	if QL != null:
		QL.QUEST_ITEM_LOOK = was
	h.unhurt = false
	print("QUESTITEMS: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
