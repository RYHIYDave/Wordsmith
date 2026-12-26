## THE TALENT TREES SHAPED LIKE THEIR HEROES (tree_shapes.gd; `--only=treeshapes --menusanew=1 --shots=<dir> --phone=1266x585 --touch=1`):
##   `--part=dump`: every tree as the game has it, for tools/tree_shapes/lay.py: <shots>/trees.json.
##   `--part=pics` (`--who=warrior,mage`): each hero's TALENTS page with four points spent.
##   `--part=pour`: one talent taken by a finger, five pictures of the cyan on its way.
##   `--part=take` (`--who=`): with each hero every talent of his tree taken by the page's own TAKE, the shortest road to it, on a hero of level 50 who is saved and read back.
##   `--part=rules`: a line a thing, OK or WRONG: every line of every tree drawn, no finger's place smaller and none nearer than on the painted things, every talent within
##     reach, the Warrior's ten points with each weapon, a hero saved before and after.
extends RefCounted

const T := preload("res://scripts/talents.gd")
const Shapes := preload("res://scripts/tree_shapes.gd")
const TC := preload("res://scripts/tree_change.gd")
const TWELVE := ["warrior", "ranger", "mage", "tinkerer", "brawler", "demon", "necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]
## four points a hero has spent, for his picture
const TAKEN := {
	"warrior": ["greatsword", "sweepingcut", "drilledleap", "secondwind", "footwork"],
	"necromancer": ["ncswap", "ncmore", "nckeen", "ncgiant"],
	"spellslinger": ["ssload", "ssjump", "ssaim", "sssixth"],
	"assassin": ["asthrough", "asvenom", "asnumb", "asshadow"],
	"cannoneer": ["cnfour", "cnbigger", "cnchain", "cnnails"],
	"gladiator": ["glside", "glwall", "glborn", "glquick"],
	"cleric": ["clpush", "clember", "clhot", "clblaze"],
	"demon": ["dmpursuit", "dmfours", "dmlust", "dmfan"],
	"ranger": ["fleet", "steadyaim", "quickdraw", "longshot"],
	"mage": ["kindling", "searing", "aura", "flamewarp"],
	"tinkerer": ["bombsaway", "clustervials", "tar", "contraptions"],
	"brawler": ["vlightfeet", "vfirestarter", "vhangtime", "vfullset"],
}

var M
var h
var inv
var dir := ""
var n := 0
var bad := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	bad += 0 if ok else 1
	print("TREESHAPES %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _wait(s: float) -> void:
	await M.get_tree().create_timer(s, true).timeout


func _shot(name: String) -> void:
	RenderingServer.render_loop_enabled = true
	for i in 4:
		await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])
	RenderingServer.render_loop_enabled = false


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	inv = M._inv
	dir = d
	var part: String = M._arg("part") if M._arg("part") != "" else "rules"
	# (nothing is drawn but what is kept: without a graphics chip the rest of the run is then quick. It needs --fixed-fps, and goes should the game come to have particles
	# of the graphics chip's own)
	RenderingServer.render_loop_enabled = false
	h.unhurt = true
	h.walked = 9999.0
	M.loot.word_tried = true
	M.loot.taught = true
	for k in ["met", "low", "quick", "slow", "evade", "flask"]:
		M.guide.set(k, true)
	await _wait(1.0)
	if part == "dump":
		_dump()
		return
	if part == "pics":
		# (`--points=0`: nothing spent, one point in hand; `1`: one spent, one in hand)
		var many: String = M._arg("points")
		for c in (M._arg("who").split(",") if M._arg("who") != "" else PackedStringArray(TWELVE)):
			var four: Array = TAKEN.get(c, _four(c))
			var base: int = four.filter(func(q): return T.is_weapon(c, q)).size()
			await _page(c, four if many == "" else four.slice(0, base + int(many)), 20 if many == "" else 5 + 5 * int(many))
			await _shot("tree_" + c)
	if part == "weapons":
		await _weapons()
	if part == "pour":
		await _pour()
	if part == "rules":
		await _rules()
	if part == "take":
		for c in (M._arg("who").split(",") if M._arg("who") != "" else PackedStringArray(TWELVE)):
			await _take_all(c)
	print("TREESHAPES: %d checks, %d wrong" % [n, bad])


## THE WARRIOR'S THREE BUTTONS, pressed as a finger presses them: with nothing spent a tap changes the weapon at once; with a point on the one he holds its card says what must come
## first and nothing changes; the words of it all. A picture of the page with each weapon, and of two cards.
func _weapons() -> void:
	await _page("warrior", ["greatsword"], 5)
	var seen := []
	var tap := func(id: String) -> void: inv._pressed((inv._tal.lay["at"][id]["r"] as Rect2).get_center() * inv.K)
	for id in ["greatsword", "battleaxe", "warhammer"]:
		if id != "greatsword":
			tap.call(id)
		var got: Array = [h.talents.duplicate(), h.weapon, inv._tal.sel]
		_line(got == [[id], id, ""], "a tap on %s, nothing spent: %s in his hands at once, no card (%s)" % [Shapes.WEAPONS[id], h.weapon, got])
		inv._tal.flash = {}
		inv.queue_redraw()
		await _wait(0.4)
		await _shot("weapon_" + str(Shapes.WEAPONS[id]).to_lower())
	tap.call("warhammer")
	inv.queue_redraw()
	await _wait(0.3)
	await _shot("card_selected")
	seen.append(inv._tal.foot)
	inv._tal.sel = ""
	inv._tal_press("tal_take", "heavyhead")
	inv._tal.flash = {}
	tap.call("battleaxe")
	inv.queue_redraw()
	await _wait(0.3)
	await _shot("card_switch")
	seen.append(inv._tal.foot)
	var live: bool = inv._tal_buttons.any(func(b): return b[1] == "tal_take")
	_line(h.talents == ["warhammer", "heavyhead"] and inv._tal.sel == "battleaxe" and not live, "a tap on AXE with a point on the hammer: nothing changed (%s), its card open, its button dead" % [h.talents])
	_line(seen == ["SELECTED", "SWITCH TO AXE (FREE)"], "the cards say %s" % [seen])


## Four that can be taken one after the other.
func _four(c: String) -> Array:
	var out := T.starting(c)
	for i in 4:
		for t in T.tree(c)["talents"]:
			if T.take_problem(c, 20, out, t["id"]) == "":
				out.append(t["id"])
				break
	return out


func _page(c: String, taken: Array, level: int) -> void:
	if h.cls != c:
		if inv.visible:
			inv.toggle()
		M.set_class(c, true)
		M._kit_look()
		await _wait(0.4)
	M.loot.level = level
	M.loot.derive()
	h.life = h.max_life
	h.talents = T.clean(c, level, taken)
	if h.talents.size() != taken.size():
		print("  not all of them can be taken: ", taken, " ", h.talents)
	h.talents_changed()
	if not inv.visible:
		inv.toggle()
		await _wait(0.3)
	inv._page = "talents"
	inv._tal.sel = ""
	inv._tal.flash = {}
	inv.queue_redraw()
	await _wait(0.5)


func _pour() -> void:
	await _page("necromancer", TAKEN["necromancer"], 25)
	inv._tal_press("tal_take", "ncshards")
	for i in 6:
		await _shot("pour_%d" % i)


func _take_all(c: String) -> void:
	var Save2 = load("res://scripts/save.gd")
	await _page(c, T.starting(c), 50)
	var tree: Dictionary = T.tree(c)
	var by := {}
	for t in tree["talents"]:
		by[t["id"]] = t
	var no := []
	var lost := []
	var far := 0
	for id in by:
		if T.is_weapon(c, id):
			continue
		# (the shortest road: from what can be taken first, along what is joined; the Warrior's with each weapon)
		var done := false
		for start in ([["greatsword"], ["battleaxe"], ["warhammer"]] if c == "warrior" else [[]]):
			var roads: Array = by.keys().filter(func(q): return not T.is_weapon(c, q) and T.take_problem(c, 50, start, q) == "").map(func(q): return [q])
			var seen := {}
			var road := []
			while not roads.is_empty():
				var r: Array = roads.pop_front()
				if seen.has(r[-1]):
					continue
				seen[r[-1]] = true
				if r[-1] == id:
					road = r
					break
				for q in by[r[-1]]["joined"]:
					if not T.is_weapon(c, q) and T.take_problem(c, 50, start + r, q) == "":
						roads.append(r + [q])
			if road.is_empty():
				continue
			h.talents = start.duplicate()
			h.talents_changed()
			for q in road:
				inv._tal_press("tal_take", q)
			done = h.talents == start + road
			far = maxi(far, road.size())
			if done:
				var had: Array = h.talents.duplicate()
				var r: Dictionary = JSON.parse_string(JSON.stringify(Save2.run_of(M)))
				h.talents = T.starting(c)
				M.slot_note = []
				M.restore_talents(r)
				if h.talents != had or TC.mend_save(M, r):
					lost.append([id, had, h.talents.duplicate()])
				break
		if not done:
			no.append(id)
	_line(no.is_empty() and lost.is_empty(), "%s: each of %d talents taken, saved and read back; the longest road %d points; not taken %s, not read back %s" % [c, by.size() - (3 if c == "warrior" else 0), far, no, lost])


func _dump() -> void:
	var out := {}
	for c in TWELVE:
		var t: Dictionary = T.tree(c)
		out[c] = {"nodes": t["talents"].map(func(q): return {"id": q["id"], "name": q["name"], "path": q["path"], "big": q["big"], "from": q["from"], "weapon": T.is_weapon(c, q["id"]), "text": q["text"],
			"rune": inv._tal._rune_of(t, q)["rows"], "color": (inv._tal._rune_of(t, q)["color"] as Color).to_html(false)}),
			"paths": t["paths"], "root": t["root"]}
	var f := FileAccess.open(dir + "/trees.json", FileAccess.WRITE)
	f.store_string(JSON.stringify(out))
	f.close()
	print("written: ", dir, "/trees.json")


## Every talent's place for a finger as the page lays it now {id: dots}, and how near the nearest two are.
func _fingers(c: String) -> Dictionary:
	h.cls = c
	inv._tal._anew()._places = []
	var lay: Dictionary = inv._tal._anew().lay_out(c)
	var out := {}
	for q in lay["nodes"]:
		if not q.get("weapon", false):
			out[q["def"]["id"]] = q["r"].size.x * 2.0
	return out


func _reach(c: String, start: Array) -> Array:
	var got := start.duplicate()
	for i in 40:
		var more := false
		for t in T.tree(c)["talents"]:
			# (a fork's other side is within reach too, only not beside it)
			if not got.has(t["id"]) and not T.is_weapon(c, t["id"]) and T._way_open(t, got) and not T._not_his_weapon(c, t, got) and T.ported(c, t["id"]):
				got.append(t["id"])
				more = true
		if not more:
			break
	return got


func _rules() -> void:
	await _page("warrior", ["greatsword"], 50)
	for c in TWELVE:
		if not Shapes.has(c):
			_line(false, c + ": no shape")
			continue
		var tree: Dictionary = T.tree(c)
		var want := {}
		for t in tree["talents"]:
			for f in t["from"]:
				if T.is_weapon(c, f):
					continue
				want["%s-%s" % ([f, t["id"]] if f < t["id"] else [t["id"], f])] = true
		var have := {}
		for w in Shapes.shape(c)["ways"]:
			var a := Shapes._named(w[0])
			var b := Shapes._named(w[1])
			have["%s-%s" % ([a, b] if a < b else [b, a])] = true
		var miss: Array = want.keys().filter(func(k): return not have.has(k))
		var over: Array = have.keys().filter(func(k): return not want.has(k) and not k.contains("root") and not T._weapons().any(func(w): return k.contains(w)))
		_line(miss.is_empty() and over.is_empty(), "%s: %d lines, each where one talent opens another %s %s" % [c, have.size(), miss, over])
		var now := _fingers(c)
		Shapes.ON = false
		var was := _fingers(c)
		Shapes.ON = true
		var less: Array = now.keys().filter(func(k): return was.has(k) and now[k] < was[k] - 0.6)
		_line(less.is_empty(), "%s: a finger's place %d dots at least (before %d), no talent's smaller %s" % [c, roundi(now.values().min()), roundi(was.values().min()), less.map(func(k): return "%s %d<%d" % [k, now[k], was[k]])])
		# (where it begins: one to three talents, and the word START beside each on no talent, no road, no name: on the page with nothing spent)
		var bare: Array = ["greatsword"] if c == "warrior" else []
		await _page(c, bare, 5)
		var A = inv._tal._anew()
		var first: Array = A.starts_of(c, tree, "gsword" if c == "warrior" else "")
		var takes: Array = tree["talents"].filter(func(t): return not T.is_weapon(c, t["id"]) and T.take_problem(c, 5, bare, t["id"]) == "").map(func(t): return t["id"])
		RenderingServer.render_loop_enabled = true
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		RenderingServer.render_loop_enabled = false
		var words: Array = A._words[1] if not A._words.is_empty() else []
		_line(first.size() in [1, 2, 3] and first == takes and words.size() == first.size() and words.all(func(q): return q[2] < 10.0), "%s begins at %s; START beside each, clear of all else, %s" % [c, first, words.map(func(q): return "%d dots high%s" % [7 * q[1], "" if q[2] < 10.0 else ", lies on something (%.1f) at %s" % [q[2], q[0] - inv._tal._anew().where.position]])])
		# (the branches' titles: one each, at the one distance from its own last talent, no other branch's talent as near, on the page)
		var T2: Array = A._titles(c, tree)
		var ways: Array = tree["paths"].filter(func(p): return str(p["name"]) != "" and tree["talents"].any(func(t): return t["path"] == p["id"]) and c != "warrior").map(func(p): return p["id"])
		var off := func(box: Rect2, n: Dictionary) -> float:
			var d: Vector2 = ((box.get_center() - n["dot"]).abs() - box.size / 2.0).max(Vector2.ZERO)
			return d.length() - (29.0 if n["def"]["big"] else 23.0)
		var ill := []
		for q in T2:
			var own: float = off.call(q[3], inv._tal.lay["at"][q[5]])
			var far := own
			if str(Shapes.shape(c)["titles"][q[4]][1]) == "foot":
				# (one title for a figure of two halves: under its middle, that far under the lowest of its lines)
				var low := 0.0
				for g in A._lines["ways"].filter(func(w): return [w[0], w[1]].any(func(i): return i != "root" and inv._tal.lay["at"][i]["def"]["path"] == q[4])).map(func(w): return w[2]) + A._lines["thin"]:
					for u in g:
						low = maxf(low, u.y)
				far = q[3].position.y - low
				own = tree["talents"].filter(func(t): return t["path"] == q[4]).map(func(t): return off.call(q[3], inv._tal.lay["at"][t["id"]])).min()
			if absf(far - Shapes.TITLE) > 1.0 or inv._tal.lay["at"][q[5]]["def"]["path"] != q[4]:
				ill.append("%s %.1f off" % [q[1], far])
			for n2 in inv._tal.lay["nodes"]:
				if n2["def"]["path"] != q[4] and off.call(q[3], n2) <= own:
					ill.append("%s as near to %s" % [q[1], n2["def"]["id"]])
			if q[3].position.x < inv._nu.x0 - 6.0 or q[3].end.x > inv._nu.x1 + 6.0 or q[3].position.y < inv._page_y + 24.0 or q[3].end.y > inv._vh():
				ill.append("%s off the page" % q[1])
		_line(ill.is_empty() and T2.map(func(q): return q[4]) == ways, "%s: %d titles for %d branches, each %d dots from its last talent and nearest to it %s %s" % [c, T2.size(), ways.size(), int(Shapes.TITLE), T2.map(func(q): return q[1]), ill])
		var starts: Array = [["greatsword"], ["battleaxe"], ["warhammer"]] if c == "warrior" else [[]]
		var all := {}
		for s in starts:
			for id in _reach(c, s):
				all[id] = true
		var gone: Array = tree["talents"].filter(func(t): return not all.has(t["id"])).map(func(t): return t["id"])
		_line(gone.is_empty(), "%s: all %d talents within reach %s" % [c, tree["talents"].size(), gone])
	h.cls = "warrior"
	inv._tal._anew()._places = []
	_ten()
	await _saves()


## THE WARRIOR'S TEN POINTS with each weapon: how many he can choose from at each.
func _ten() -> void:
	for turn in 2:
		for w in ["battleaxe", "greatsword", "warhammer"]:
			Shapes.ON = turn == 0
			var open_now := []
			var least := 99
			var rng := RandomNumberGenerator.new()
			rng.seed = 7
			var least_at := []
			var mean := []
			# (at which points, in how many of the 200 ways, there was only one to take)
			var none := [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
			for i in 10:
				least_at.append(99)
				mean.append(0.0)
			for go in 200:
				var got := [w]
				for p in 10:
					var can: Array = T.tree("warrior")["talents"].filter(func(t): return not T.is_weapon("warrior", t["id"]) and T.take_problem("warrior", 50, got, t["id"]) == "")
					least_at[p] = mini(least_at[p], can.size())
					mean[p] += can.size() / 200.0
					none[p] += 1 if can.size() < 2 else 0
					if can.is_empty():
						break
					got.append(can[rng.randi() % can.size()]["id"])
			var whole := _reach("warrior", [w]).size() - 1
			print("  %s, %s: %d talents within reach; to choose from at each of ten points, at least %s, mostly %s" % ["the new tree" if turn == 0 else "today's", w, whole, least_at, mean.map(func(x): return snappedf(x, 0.1))])
			print("    in 200 ways through it, only one to take at each point: ", none)
			if turn == 0:
				_line(whole > 10 and least_at[0] >= 2, "the Warrior with the %s: more within reach than he has points, and a choice at the first" % w)
	Shapes.ON = true


func _saves() -> void:
	var L = M.loot
	L.level = 50
	h.cls = "warrior"
	# (saved with the tree of before: no mark in it)
	for q in [
			[["greatsword", "sweepingcut", "drilledleap", "footwork", "mastertop"], ["greatsword", "sweepingcut", "drilledleap", "footwork", "mastertop"], "one who had nothing of IRON"],
			[["greatsword", "sweepingcut", "drilledleap", "thickskin", "shieldwall", "secondwind", "bulwark", "resolute"], ["greatsword", "sweepingcut", "drilledleap", "secondwind", "resolute"], "the greatsword and all of IRON"],
			[["battleaxe", "rend", "redmist", "headlong", "executioner", "thickskin", "rollthrust"], ["battleaxe", "rend", "redmist", "headlong", "executioner", "rollthrust"], "the axe with Headlong, no Bulwark"],
			[["warhammer", "heavyhead", "bulldozer", "wideswing", "thickskin", "shieldwall", "secondwind", "bulwark", "unbreakable"], ["warhammer", "heavyhead", "bulldozer", "wideswing", "thickskin", "unbreakable"], "the hammer and all of IRON"]]:
		var r := {"cls": "warrior", "talents": q[0]}
		M.slot_note = []
		M.restore_talents(r)
		var told: bool = TC.mend_save(M, r)
		var a: Array = h.talents.duplicate()
		a.sort()
		var b: Array = q[1].duplicate()
		b.sort()
		var back: int = q[0].size() - q[1].size()
		_line(a == b and told == (back > 0) and T.points(50) - T.spent("warrior", h.talents) == 10 - (q[1].size() - 1), "%s: %d back, %d to spend; told: %s" % [q[2], back, T.points(50) - T.spent("warrior", h.talents), M.slot_note])
		# (saved again as he is now, and read back: nothing more happens)
		var r2 := {"cls": "warrior", "talents": h.talents.duplicate(), "trees": TC.marks("warrior")}
		M.slot_note = []
		M.restore_talents(r2)
		_line(not TC.mend_save(M, r2) and h.talents.size() == r2["talents"].size(), "  saved again and read back: as he was")
	# (saved with the new tree, read back with the switch off)
	var r3 := {"cls": "warrior", "talents": ["greatsword", "sweepingcut", "drilledleap", "secondwind", "footwork", "rollthrust"], "trees": ["treeshapes"]}
	Shapes.ON = false
	M.slot_note = []
	M.restore_talents(r3)
	var said: bool = TC.mend_save(M, r3)
	_line(said and h.talents == ["greatsword", "sweepingcut", "drilledleap", "footwork"], "the switch turned off again: %s, told: %s" % [h.talents, M.slot_note])
	Shapes.ON = true
