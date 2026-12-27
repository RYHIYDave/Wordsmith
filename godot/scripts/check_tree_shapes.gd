## THE TALENT TREES SHAPED LIKE THEIR HEROES (tree_shapes.gd; `--only=treeshapes --menusanew=1 --shots=<dir> --phone=1266x585 --touch=1`):
##   `--part=dump`: every tree as the game has it, for tools/tree_shapes/lay.py: <shots>/trees.json.
##   `--part=pics` (`--who=warrior,mage`): each hero's TALENTS page with four points spent.
##   `--part=pour`: one talent taken by a finger, five pictures of the cyan on its way.
##   `--part=take` (`--who=`): with each hero every talent of his tree taken by the page's own TAKE, the shortest road to it, on a hero of level 50 who is saved and read back.
##   `--part=arrows` (`--builds=200`): every arrow seen, on this screen: the roads' free length, no two crossing, nothing over a head; and for each hero so many random builds, point by
##     point: every talent that can be taken next has its whole arrow, from each talent he has beside it and from START, and none leads to one that cannot.
##   `--part=cards`: the card in all its kinds, a picture each: one to take, one shut, one taken, a pick of three, the Ranger's animals, the Warrior's weapon, ARE YOU SURE?, a note.
##   `--part=finger` (`--who=`): a real finger opens TALENTS, by its name and by NEW TALENT, presses the talent an arrow points to, takes it, and presses the rim of every place.
##   `--part=rules`: a line a thing, OK or WRONG: every line of every tree drawn, no finger's place smaller and none nearer than on the painted things, every talent within
##     reach, the Warrior's ten points with each weapon, a hero saved before and after.
extends RefCounted

const T := preload("res://scripts/talents.gd")
const Shapes := preload("res://scripts/tree_shapes.gd")
const Slate := preload("res://scripts/slate.gd")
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
	if part == "cards":
		await _cards()
	if part == "arrows":
		for c in (M._arg("who").split(",") if M._arg("who") != "" else PackedStringArray(TWELVE)):
			await _arrows(c)
	if part == "finger":
		await _finger_run(M._arg("who") if M._arg("who") != "" else "cleric")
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
			out[q["def"]["id"]] = minf(q["r"].size.x, q["r"].size.y) * 2.0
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


func _same(a: Array, b: Array) -> bool:
	return a.size() == b.size() and a.all(func(q): return b.has(q))


# --- EVERY ARROW SEEN ---

## Everything the page draws for what he has, as shapes: {go: {"from>to": head's corners}, on: the same, roads: {number: [points, wide]}, boxes: {name: Rect2}, plates: {id: corners}}.
func _drawn(c: String, taken: Array) -> Dictionary:
	var A = inv._tal._anew()
	var held := ""
	if T.pre_point(c):
		for p in T.D["weapons"]["paths"]:
			if T.D["weapons"]["paths"][p] == T.warrior_weapon(taken):
				held = p
	var how: Dictionary = A.roads(h, taken, held)
	var out := {"go": {}, "on": {}, "roads": {}, "boxes": {}, "held": held}
	for i in how:
		var w: Array = A._lines["ways"][i]
		out["roads"][i] = w[5]
		if how[i][0] in ["go", "on"]:
			var back: bool = how[i][1]
			var a: Array = w[6][1 if back else 0][how[i][0]]
			out[how[i][0]]["%s>%s" % ([w[1], w[0]] if back else [w[0], w[1]])] = [a[1] if not a.is_empty() else PackedVector2Array(), i]
	for q in A.starts_now(h, taken, held):
		if q[1] > 0:
			out["boxes"]["START " + q[4]] = q[3]
		if not q[2].is_empty():
			out["go"]["START>" + q[4]] = [q[2][1], "START " + q[4]]
			out["roads"]["START " + q[4]] = q[2][0]
	return out


## How far a head is from a line or another shape (0: they touch).
func _gap(a: PackedVector2Array, b: PackedVector2Array, closed: bool) -> float:
	var least := INF
	var eb := b.duplicate()
	if closed:
		eb.append(b[0])
		if Geometry2D.is_point_in_polygon(a[0], b):
			return 0.0
	for i in 3:
		for j in eb.size() - 1:
			var q := Geometry2D.get_closest_points_between_segments(a[i], a[(i + 1) % 3], eb[j], eb[j + 1])
			least = minf(least, q[0].distance_to(q[1]))
	if closed or eb.size() > 1:
		if Geometry2D.is_point_in_polygon(eb[0], a):
			return 0.0
	return least


func _arrows(c: String) -> void:
	await _page(c, T.starting(c), 50)
	var A = inv._tal._anew()
	inv._lay()
	A.lay_out(c)
	var lay: Dictionary = inv._tal.lay
	var k: float = lay["k"]
	var ways: Array = A._lines["ways"]
	# (the roads: how long each is between its two plates, in this screen's dots; none crossing another that is there at the same time)
	var least := INF
	var which := ""
	for w in ways:
		var far: float = Shapes.long(w[5])
		if far < least:
			least = far
			which = "%s-%s" % [w[0], w[1]]
	var cross := []
	for i in ways.size():
		for j in range(i + 1, ways.size()):
			if ways[i][3] != "" and ways[j][3] != "" and ways[i][3] != ways[j][3]:
				continue
			var p: PackedVector2Array = ways[i][5]
			var q: PackedVector2Array = ways[j][5]
			for a in p.size() - 1:
				for b in q.size() - 1:
					var at = Geometry2D.segment_intersects_segment(p[a], p[a + 1], q[b], q[b + 1])
					# (one that branches off another, the Warrior's rail to his last three, is no crossing: they come from the same talent)
					if at != null and not [ways[i][0], ways[i][1]].any(func(u): return u in [ways[j][0], ways[j][1]]):
						cross.append("%s-%s x %s-%s" % [ways[i][0], ways[i][1], ways[j][0], ways[j][1]])
	_line(least >= 28.0 * k and cross.is_empty(), "%s: %d roads, the shortest %.0f dots free (%s), the page at %.2f; crossing: %s" % [c, ways.size(), least, which, k, cross])
	var plates := {}
	for n2 in lay["nodes"]:
		if n2.get("weapon", false):
			var b: Rect2 = n2["drawn"]
			plates[n2["def"]["id"]] = PackedVector2Array([b.position, Vector2(b.end.x, b.position.y), b.end, Vector2(b.position.x, b.end.y)])
			continue
		var s2: float = roundf((Shapes.GREAT if n2["def"]["big"] else Shapes.SMALL) * k) / 2.0
		var o := PackedVector2Array()
		for q in [Vector2(-0.5, -1), Vector2(0.5, -1), Vector2(1, -0.5), Vector2(1, 0.5), Vector2(0.5, 1), Vector2(-0.5, 1), Vector2(-1, 0.5), Vector2(-1, -0.5)]:
			o.append(n2["dot"] + q * s2)
		plates[n2["def"]["id"]] = o
	var titles := {}
	for q in A._titles(c, lay["tree"]):
		titles["title " + q[1]] = q[3]
	var ill := {}
	# (START and the titles at this screen's own letters: on no plate, no road, no other word, on the page)
	var words := titles.duplicate()
	var mute := 0
	for q in A.words()["begin"]:
		if q[4] == 0:
			mute += 1
			continue
		for arm in (["battleaxe", "greatsword", "warhammer"] if c == "warrior" else [""]):
			for z in A.starts_now(h, [arm] if arm != "" else [], {"battleaxe": "axe", "greatsword": "gsword", "warhammer": "hammer", "": ""}[arm]):
				if z[1] > 0:
					words["START %s %s" % [z[4], arm]] = z[3]
	for w in words:
		var box: Rect2 = words[w]
		if box.position.x < 4.0 or box.end.x > inv._nu.x1 + 8.0 or box.end.y > inv._vh() or box.position.y < inv._page_y + 7.0 * A._low() + 4.0:
			ill["%s off the page %s" % [w, box]] = true
		for i in plates:
			if not Geometry2D.intersect_polygons(_corners(box.grow(1.0)), plates[i]).is_empty():
				ill["%s on the plate %s" % [w, i]] = true
		for i in ways.size():
			if not Geometry2D.intersect_polyline_with_polygon(ways[i][5], _corners(box.grow(1.0))).is_empty() and (ways[i][3] == "" or not w.begins_with("START")):
				ill["%s on the road %s-%s" % [w, ways[i][0], ways[i][1]]] = true
		for w2 in words:
			if w2 < w and box.intersects(words[w2]) and w.split(" ")[-1] == w2.split(" ")[-1]:
				ill["%s on %s" % [w, w2]] = true
	for q in A.words()["begin"]:
		if not q[3].is_empty() and q[4] > 0:
			var z: Array = A.starts_now(h, [], q[1]).filter(func(u): return u[4] == q[0])
			if not z.is_empty() and (z[0][3] as Rect2).grow(2.0).has_point(q[3][0][0]):
				ill["START %s on its own arrow" % q[0]] = true
	var seen := {}
	var states := 0
	var most := 0
	var rng := RandomNumberGenerator.new()
	rng.seed = 26
	var builds: int = int(M._arg("builds")) if M._arg("builds") != "" else 200
	for turn in builds:
		var got: Array = [["battleaxe"], ["greatsword"], ["warhammer"]][turn % 3] if c == "warrior" else []
		got = got.duplicate()
		for p in 11:
			h.talents = got
			var D := _drawn(c, got)
			var can: Array = lay["tree"]["talents"].filter(func(t): return not T.is_weapon(c, t["id"]) and T.take_problem(c, 50, got, t["id"]) == "" or T.open(c, got, t["id"]) and T.ported(c, t["id"]) and not T.is_weapon(c, t["id"])).map(func(t): return t["id"])
			states += 1
			most = maxi(most, D["go"].size())
			# (each that can be taken: a whole arrow from every talent he has beside it, and from START where the tree begins)
			for id in can:
				var want: Array = []
				var d: Dictionary = lay["at"][id]["def"]
				for f in d["joined"]:
					if got.has(f):
						want.append(f)
				if (d["from"] as Array).is_empty():
					want.append("root" if lay["root"] != null else "START")
				if want.is_empty():
					ill["%s can be taken and nothing leads there" % id] = true
				for f in want:
					var a = D["go"].get("%s>%s" % [f, id])
					if a == null or a[0].size() != 3:
						ill["no arrow %s>%s" % [f, id]] = true
			for a in D["go"]:
				if not can.has(a.get_slice(">", 1)):
					ill["an arrow to one that cannot be taken: " + a] = true
			# (nothing over a head: each pair looked at once)
			for kind in ["go", "on"]:
				for a in D[kind]:
					var g: Array = D[kind][a]
					if g[0].is_empty():
						ill["no head: " + a] = true
						continue
					var to: String = a.get_slice(">", 1)
					var look := func(name: String, other: PackedVector2Array, closed: bool, need: float) -> void:
						var key := "%s %s | %s" % [kind, a, name]
						if seen.has(key):
							return
						seen[key] = true
						var d: float = _gap(g[0], other, closed)
						if d < need:
							ill["%s (%.1f)" % [key, d]] = true
					# (a plate is drawn in whole dots: on a tablet's small ones that is up to a quarter of a dot on each side)
					for i in plates:
						look.call("the plate " + i, plates[i], true, (2.3 if i == to else 2.8) * minf(1.0, k) - (0.3 if k < 0.9 else 0.0))
					for b in D["boxes"]:
						look.call(b, _corners(D["boxes"][b]), true, 2.0)
					for b in titles:
						look.call(b, _corners(titles[b]), true, 2.0)
					for i in D["roads"]:
						if typeof(i) != typeof(g[1]) or i != g[1]:
							# (the Warrior's rail: the three roads to his last three are one till each turns off)
							if typeof(i) == TYPE_INT and typeof(g[1]) == TYPE_INT and to == str(ways[i][1]) and str(ways[i][0]) == a.get_slice(">", 0):
								continue
							look.call("the road %s" % ("%s-%s" % [ways[i][0], ways[i][1]] if typeof(i) == TYPE_INT else i), D["roads"][i], false, 2.5 * minf(1.0, k))
					for kind2 in ["go", "on"]:
						for b in D[kind2]:
							if b != a and not D[kind2][b][0].is_empty():
								look.call("the arrow %s %s" % [kind2, b], D[kind2][b][0], true, 0.5)
			var next: Array = can.filter(func(q): return T.take_problem(c, 50, got, q) == "")
			if next.is_empty():
				break
			got = got + [next[rng.randi() % next.size()]]
	_line(ill.is_empty(), "%s: %d builds, %d states: every talent he can take next has its whole arrow (up to %d at once), none to one he cannot, nothing over any of %d pairs looked at; START without room for its word: %d %s" % [c, builds, states, most, seen.size(), mute, ill.keys().slice(0, 12)])
	h.talents = T.starting(c)


func _corners(b: Rect2) -> PackedVector2Array:
	return PackedVector2Array([b.position, Vector2(b.end.x, b.position.y), b.end, Vector2(b.position.x, b.end.y)])


## The card's words, its buttons and its panel: in the screen, off the tree, no button under another.
func _cards() -> void:
	for q in [["cleric", ["clpush"], "clember", "take"], ["cleric", ["clpush"], "clmartyr", "shut"], ["cleric", ["clpush", "clember"], "clember", "taken"], ["cleric", ["clpush"], "clpush", "ask"], ["cleric", ["clpush"], "clpush", "note"],
			["mage", ["kindling", "searing", "aura"], "aura", "pick"], ["ranger", ["fleet", "windrunner", "wildcompanion"], "wildcompanion", "pets"], ["warrior", ["greatsword", "sweepingcut"], "battleaxe", "weapon"]]:
		await _page(q[0], q[1], 30)
		inv._tal.sel = q[2]
		if q[3] == "ask":
			inv._tal.ask = q[2]
		if q[3] == "note":
			inv._say("Talents can only be undone in town.")
		RenderingServer.render_loop_enabled = true
		inv.queue_redraw()
		await _wait(0.6)
		var A = inv._tal._anew()
		var W: float = inv._hw()
		var of := func(r: Rect2) -> Rect2: return Rect2(r.position - Vector2(2.0 * W, 0), r.size)
		var ill := []
		var screen := Rect2(-W, 0, 2.0 * W, inv._vh())
		var boxes: Array = inv._tal_buttons.filter(func(b): return b[1] == "tal_card").map(func(b): return of.call(b[0]))
		var press: Array = inv._tal_buttons.filter(func(b): return b[1] != "tal_card").map(func(b): return of.call(b[0]))
		for b in boxes:
			if not screen.encloses(b):
				ill.append("off the screen %s" % b)
			for n2 in inv._tal.lay["nodes"]:
				if b.intersects(Rect2(n2["dot"] - Vector2(19, 19) * A._lines["k"], Vector2(38, 38) * A._lines["k"])):
					ill.append("over " + n2["def"]["id"])
			for r in inv._tabs.map(func(t): return t["r"]) + [inv._done]:
				if b.intersects(r):
					ill.append("over a page's name")
		for i in press.size():
			if not boxes.any(func(b): return b.grow(3.0).encloses(press[i])):
				ill.append("a button out of the card %s %s" % [press[i], boxes])
			if press[i].size.y < 65.0:
				ill.append("a low button %s" % press[i])
			for j in range(i + 1, press.size()):
				if press[i].grow(-0.5).intersects(press[j]):
					ill.append("two buttons under one finger")
		_line(ill.is_empty(), "%s, %s: the card %s, %d buttons, says %s %s" % [q[0], q[3], boxes, press.size(), inv._tal.foot, ill])
		await _shot("card_" + q[3])
		inv._tal.ask = ""
		inv._note_t = 0.0
	# (his picture: one point spent, one to spend, the next talent read)
	await _page("cleric", ["clpush"], 10)
	inv._tal.sel = "clember"
	inv.queue_redraw()
	await _wait(0.6)
	await _shot("card_one_to_spend")
	# (every point spent; and the page opened beside a shop: the shop waits behind it and is there again on GEAR)
	await _page("cleric", ["clpush", "clember"], 10)
	await _shot("card_none_left")
	inv.toggle()
	await _wait(0.3)
	inv.open_shop("blacksmith")
	await _wait(0.3)
	await _touch(inv.get_global_transform_with_canvas() * inv._to_screen(inv._tabs.filter(func(t): return t["page"] == "talents")[0]["r"].get_center()))
	await _wait(0.3)
	await _shot("card_at_a_shop")
	await _touch(_spot(inv._tal.lay["at"]["clmartyr"]["dot"]))
	var read: bool = inv._tal.sel == "clmartyr" and inv._page == "talents"
	await _touch(inv.get_global_transform_with_canvas() * inv._to_screen(inv._tabs.filter(func(t): return t["page"] == "gear")[0]["r"].get_center()))
	await _wait(0.3)
	await _shot("card_shop_again")
	_line(read and inv._page == "gear" and inv.shop != "", "TALENTS opened at a shop: a page of the window, a talent read; GEAR again: the shop is there")


# --- A REAL FINGER ---

func _touch(at: Vector2) -> void:
	for down in [true, false]:
		var e := InputEventScreenTouch.new()
		e.position = M.get_viewport().get_final_transform() * at
		e.pressed = down
		Input.parse_input_event(e)
		await _wait(0.12)


## Where a place of the page is on the screen (`r` as the page has it: from the panel's left edge).
func _spot(p: Vector2) -> Vector2:
	return inv.get_global_transform_with_canvas() * Vector2(p.x + inv._hw(), p.y)


func _finger_run(c: String) -> void:
	M.set_class(c, true)
	M._kit_look()
	await _wait(0.4)
	M.loot.level = 12
	M.loot.points = 0
	M.loot.derive()
	h.life = h.max_life
	h.talents = T.starting(c)
	h.talents_changed()
	M._hud.queue_redraw()
	RenderingServer.render_loop_enabled = true
	await _wait(0.5)
	# (by NEW TALENT, as the game offers it)
	var b: Rect2 = M._hud._talent_button
	if b.has_area():
		await _touch(M._hud.get_global_transform_with_canvas() * (b.get_center() * 2.0))
	_line(b.has_area() and inv.visible and inv._page == "talents", "%s: NEW TALENT touched: TALENTS is open" % c)
	if inv.visible:
		await _touch(inv.get_global_transform_with_canvas() * inv._to_screen(inv._done.get_center()))
	_line(not inv.visible, "DONE touched: closed")
	inv.toggle()
	await _wait(0.3)
	for tb in inv._tabs:
		if tb["page"] == "talents":
			await _touch(inv.get_global_transform_with_canvas() * inv._to_screen(tb["r"].get_center()))
	_line(inv._page == "talents", "its name among the pages touched: TALENTS is open")
	await _wait(0.3)
	var spare: int = T.points(12) - T.spent(c, h.talents)
	for turn in spare:
		# (the talent an arrow points to: where its head ends, a finger's breadth on)
		var D := _drawn(c, h.talents)
		var go: Array = D["go"].keys()
		var a: String = go[(turn * 3) % go.size()]
		var tip: Vector2 = D["go"][a][0][0]
		var tail: Vector2 = (D["go"][a][0][1] + D["go"][a][0][2]) / 2.0
		await _touch(_spot(tip + (tip - tail).normalized() * 9.0))
		await _wait(0.2)
		var to := a.get_slice(">", 1)
		var card: bool = inv._tal.sel == to
		if turn == 0:
			await _shot("finger_card")
		for q in inv._tal_buttons:
			if q[1] == "tal_take":
				await _touch(inv.get_global_transform_with_canvas() * inv._to_screen(q[0].get_center()))
				break
		_line(card and h.talents.has(to), "touched where %s ends: its card, TAKE touched: %s" % [a, h.talents])
		await _wait(0.9)
	await _shot("finger_taken")
	# (thirty touches over the tree, wherever they fall: the nearest talent's card, or none where none is within a finger's reach)
	var off := []
	var rng := RandomNumberGenerator.new()
	rng.seed = 9
	var room: Rect2 = inv._tal._anew().where
	var hit := 0
	for turn in 30:
		inv._tal.sel = ""
		inv.queue_redraw()
		await _wait(0.07)
		var at := room.position + Vector2(rng.randf(), rng.randf()) * room.size
		var near: Array = [INF, ""]
		for nd in inv._tal.lay["nodes"]:
			var d: float = at.distance_to(nd["dot"])
			if d < near[0]:
				near = [d, nd["def"]["id"]]
		await _touch(_spot(at))
		var want: String = near[1] if near[0] < 0.75 * Slate.THUMB else ""
		hit += 1 if want != "" else 0
		if inv._tal.sel != want and (want != "" or near[0] > 62.0):
			off.append("%s: %s, not %s" % [at, inv._tal.sel, want])
	_line(off.is_empty(), "thirty touches anywhere on the tree: the nearest talent's card (%d), none where none is near %s" % [hit, off])
	# (every page of the row, from GEAR to TALENTS and back: the row, DONE and the window's edge stay where they are, to the dot)
	inv._tal.sel = ""
	var was := []
	var moved := []
	for pg in ["gear", "talents", "attacks", "talents", "stats", "talents", "gear"]:
		await _touch(inv.get_global_transform_with_canvas() * inv._to_screen(inv._tabs.filter(func(t): return t["page"] == pg)[0]["r"].get_center()))
		RenderingServer.render_loop_enabled = true
		for i in 4:
			await RenderingServer.frame_post_draw
		var img: Image = M.get_viewport().get_texture().get_image()
		var x := roundi(inv.get_global_transform_with_canvas().origin.x + inv._hw())
		var edge := 0
		for y in range(0, img.get_height(), 8):
			edge += 1 if img.get_pixel(x, y).is_equal_approx(img.get_pixel(x, 0)) and not img.get_pixel(x - 1, y).is_equal_approx(img.get_pixel(x, y)) else 0
		var now := [inv._tabs.map(func(t): return t["r"]), inv._done, x]
		if inv._page != pg or (not was.is_empty() and was != now) or edge < img.get_height() / 8 * 0.9:
			moved.append([pg, inv._page, now, edge])
		was = now
	_line(moved.is_empty(), "GEAR, TALENTS, ATTACKS, TALENTS, STATS, TALENTS, GEAR touched: the row, DONE and the window's edge at %d stay put %s" % [was[2], moved])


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
		_line(now.values().min() >= Slate.THUMB - 0.6, "%s: a finger's place %d dots for each, the nearer one meant where two meet (the page at %.2f)" % [c, roundi(now.values().min()), inv._tal.lay["k"]])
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
		var words: Array = A.starts_now(h, h.talents, "gsword" if c == "warrior" else "")
		_line(first.size() in [1, 2, 3] and _same(first, takes) and _same(first, words.map(func(q): return q[4])), "%s begins at %s; START beside each, %d dots high" % [c, first, 7 * words[0][1]])
		# (the branches' titles: one each, at the one distance from its own last talent, no other branch's talent as near, on the page)
		var T2: Array = A._titles(c, tree)
		var ways: Array = tree["paths"].filter(func(p): return str(p["name"]) != "" and tree["talents"].any(func(t): return t["path"] == p["id"]) and c != "warrior").map(func(p): return p["id"])
		var off := func(box: Rect2, n: Dictionary) -> float:
			var d: Vector2 = ((box.get_center() - n["dot"]).abs() - box.size / 2.0).max(Vector2.ZERO)
			return d.length() - (Shapes.GREAT if n["def"]["big"] else Shapes.SMALL) * float(inv._tal.lay["k"]) / 2.0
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
			if absf(far - Shapes.TITLE * float(inv._tal.lay["k"])) > 1.5 or inv._tal.lay["at"][q[5]]["def"]["path"] != q[4]:
				ill.append("%s %.1f off" % [q[1], far])
			for n2 in inv._tal.lay["nodes"]:
				if n2["def"]["path"] != q[4] and off.call(q[3], n2) <= own:
					ill.append("%s as near to %s" % [q[1], n2["def"]["id"]])
			if q[3].position.x < 4.0 or q[3].end.x > inv._nu.x1 + 6.0 or q[3].position.y < inv._page_y - 1.0 or q[3].end.y > inv._vh():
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
