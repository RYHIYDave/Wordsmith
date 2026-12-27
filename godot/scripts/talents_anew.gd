## TALENTS, PAINTED ANEW (slate.gd ON: MENUS_ANEW): talents_page.gd's page in the new look. The trees, their rules, what a card says and what a
## press does are the old page's own. EVERY TREE LIES ON THE THINGS IT IS ABOUT, painted solid (assets/menus/trees/<class>.png and .json, made by
## tools/menus_anew/trees.ts): the Warrior's three weapons and his shield, the Ranger's great arrow, the Tinkerer's gear; the points are iron eyes
## set in them, and the light runs from one to the next as they are taken. The card stands at the foot of the game's half; the view moves up a
## little so that the hero stands over it (`lift`).
## THE TREES SHAPED LIKE THEIR HEROES (tree_shapes.gd, on): nothing is painted under them; the talents and the grooves between them make the shape. `_sh` says so for this tree.
extends RefCounted

const S := preload("res://scripts/slate.gd")
const Shapes := preload("res://scripts/tree_shapes.gd")
const Talents := preload("res://scripts/talents.gd")

## the ground the things are painted for: the trees' pictures are this large, and the points fall where they were painted for
const ART := Vector2(574, 437)
## room for a tree where its own is not told, or is told for the old page's plates: [least x, least y, most x, most y]
const ROOMS := {"warrior": [-1.03, -0.42, 7.03, 5.1]}
const SMALL := 46.0
const GREAT := 58.0

var P  # talents_page.gd
var I  # inventory.gd
var pics := {}
var where := Rect2()
## how far the game is moved up under the card, so that the hero stands clear of it (dots; it eases)
var lift := 0.0
var _places := []
## (the shape's lines as they lie now, and what they were laid for)
var _lines := {}
var _laid := []


func _init(page) -> void:
	P = page
	I = page.inv


## (one class's picture: {tex, parts: [[region, at, path]...]}, only the one that is looked at kept)
func _pic(cls: String) -> Dictionary:
	if not pics.has(cls):
		pics.clear()
		var f := "res://assets/menus/trees/" + cls
		pics[cls] = {"tex": load(f + ".png"), "parts": JSON.parse_string(FileAccess.get_file_as_string(f + ".json"))["parts"]} if ResourceLoader.exists(f + ".png") else {}
	return pics[cls]


static func room_of(cls: String, tree: Dictionary) -> Array:
	if ROOMS.has(cls):
		return ROOMS[cls]
	var least := Vector2(INF, INF)
	var most := Vector2(-INF, -INF)
	for t in tree["talents"] + ([{"at": tree["root"]}] if tree["root"] != null else []):
		var a := Vector2(float(t["at"][0]), float(t["at"][1]))
		least = least.min(a)
		most = most.max(a)
	return [least.x, least.y, most.x, most.y]


## Where a point of the tree's own measure stands on its picture (dots of ART): the points' centres kept 38 dots off its edge.
static func place(room: Array, square: bool, at: Vector2) -> Vector2:
	var pad := 0.0 if room.size() > 4 else 38.0
	var z := Vector2((ART.x - 2.0 * pad) / maxf(0.01, room[2] - room[0]), (ART.y - 2.0 * pad) / maxf(0.01, room[3] - room[1]))
	var o := Vector2(pad, pad)
	if square:
		var m := minf(z.x, z.y)
		o += (Vector2(z.x - m, z.y - m) * Vector2(room[2] - room[0], room[3] - room[1])) / 2.0
		z = Vector2(m, m)
	return (o + (at - Vector2(room[0], room[1])) * z).round()


## Every point's place on the tree's picture {id: Vector2 (dots of ART)}: where the tree has it, a few set by hand, and any two that would lie under
## one finger moved apart (tools/menus_anew/trees.ts paints the things under these very places: check_menus_anew.gd --part=dump writes them out).
const MOVED := {"skewer": Vector2(157, 352), "twinaxes": Vector2(131, 291), "gswhirlwind": Vector2(275, 300), "tremors": Vector2(417, 300), "shieldthrust": Vector2(542, 345)}
static func places(cls: String, tree: Dictionary) -> Dictionary:
	var rm: Array = room_of(cls, tree) + ([0] if ROOMS.has(cls) else [])
	var out := {}
	var pre := Talents.pre_point(cls)
	for t in tree["talents"]:
		out[t["id"]] = MOVED[t["id"]] if MOVED.has(t["id"]) else place(rm, tree["square"], Vector2(float(t["at"][0]), float(t["at"][1])))
	var ids: Array = out.keys().filter(func(i): return not (pre and Talents.is_weapon(cls, i)))
	for turn in 60:
		var moved := false
		for i in ids.size():
			for j in range(i + 1, ids.size()):
				var d: Vector2 = out[ids[j]] - out[ids[i]]
				var far := maxf(absf(d.x), absf(d.y))
				if far >= 57.0:
					continue
				moved = true
				var by: Vector2 = (d / maxf(1.0, d.length()) if d.length() > 0.5 else Vector2(1, 0)) * minf(3.0, (58.0 - far) / 2.0 + 0.5)
				for q in [[ids[i], -by], [ids[j], by]]:
					var p: Vector2 = out[q[0]] + q[1]
					out[q[0]] = Vector2(clampf(p.x, 32.0, ART.x - 32.0), clampf(p.y, 32.0, ART.y - 32.0))
		if not moved:
			break
	for i in out:
		out[i] = (out[i] as Vector2).round()
	return out


## (whether this tree lies in its hero's shape: asked anew only when the tree or the switch is another)
var _asked := []
func _shaped(cls: String, tree: Dictionary) -> bool:
	var q := [cls, Shapes.now(), tree["talents"].size()]
	if _asked.is_empty() or _asked[0] != q:
		_asked = [q, Shapes.fits(cls, tree)]
	return _asked[1]


func lay_out(cls: String) -> Dictionary:
	var tree := Talents.tree(cls)
	var nu = I._nu
	var top: float = I._page_y + 32.0
	var room := Vector2(nu.x1 - nu.x0, I._vh() - 10.0 - top)
	var shaped := _shaped(cls, tree)
	if shaped:
		tree["shape"] = Shapes.shape(cls)["title"]
		# (a branch that has no name in the talents' own table)
		for p in tree["paths"]:
			if str(p["name"]) == "":
				p["name"] = Shapes.shape(cls)["names"].get(p["id"], "")
	var ground: Vector2 = Shapes.ART if shaped else ART
	# (a shape's ground may reach five dots past the page's own margin on either side: nothing of it but air lies there)
	var k := minf(1.0, minf((room.x + (12.0 if shaped else 0.0)) / ground.x, room.y / ground.y))
	var size := ground * k
	where = Rect2((Vector2(nu.x0, top) + (room - size) / 2.0).round(), size)
	var rm: Array = room_of(cls, tree) + ([0] if ROOMS.has(cls) else [])
	var to := func(x: float, y: float) -> Vector2: return where.position + place(rm, tree["square"], Vector2(x, y)) * k
	var nodes: Array = []
	var at := {}
	var pre := Talents.pre_point(cls)
	if _places.is_empty() or _places[0] != cls or _places[2] != shaped or _places[3] != tree["talents"].size():
		_places = [cls, Shapes.places(cls) if shaped else places(cls, tree), shaped, tree["talents"].size()]
	if shaped and _laid != [cls, where, k]:
		_laid = [cls, where, k]
		_lines = Shapes.lines(cls, where.position, k)
	for d in tree["talents"]:
		var c: Vector2 = where.position + _places[1][d["id"]] * k
		var n := {"def": d, "dot": c, "c": c / 2.0, "r": Rect2()}
		if pre and Talents.is_weapon(cls, d["id"]):
			n["weapon"] = true
			n["dot"] = Vector2(c.x, where.end.y - (30.0 if not shaped else 28.0) * k)
			n["r"] = Rect2((n["dot"] - Vector2(60, 28) * k) / 2.0, Vector2(120, 56) * k / 2.0)
			n["c"] = n["dot"] / 2.0
		nodes.append(n)
		at[d["id"]] = n
	# (each point's place for a finger: a thumb's, or as much of it as its neighbours leave)
	for n in nodes:
		if n.get("weapon", false):
			continue
		var z := S.THUMB
		for m in nodes:
			if m != n and not m.get("weapon", false):
				var off: Vector2 = (m["dot"] - n["dot"]).abs()
				z = minf(z, maxf(off.x, off.y))
		n["r"] = Rect2((n["dot"] - Vector2(z, z) / 2.0) / 2.0, Vector2(z, z) / 2.0)
	var root = to.call(float(tree["root"][0]), float(tree["root"][1])) if tree["root"] != null and not pre else null
	if shaped:
		root = where.position + _places[1]["root"] * k if _places[1].has("root") else null
	P.lay = {"cls": cls, "tree": tree, "nodes": nodes, "at": at, "root": root / 2.0 if root != null else null, "labels": [], "head_y": I._page_y / 2.0, "unit": 1.0, "to": to,
		"r": Rect2(Vector2(nu.x0, I._page_y) / 2.0, Vector2(nu.x1 - nu.x0, I._page_h) / 2.0), "pre": Rect2(), "k": k, "shaped": shaped}
	return P.lay


## How the shape's lines lie now: which are poured {number: [share, from its second end]}, which lead to what can be taken {number: true}, and which go out of where the tree
## begins, that not yet taken {number: from its second end}.
func _poured(h, taken: Array, starts: Array) -> Array:
	var lit := {}
	var open := {}
	var out := {}
	var new_one: String = P.flash["id"] if not P.flash.is_empty() else ""
	var q: float = clampf(P.flash["t"] / Shapes.POUR, 0.0, 1.0) if new_one != "" else 1.0
	for i in _lines["ways"].size():
		var a: String = _lines["ways"][i][0]
		var b: String = _lines["ways"][i][1]
		var ta: bool = a == "root" or taken.has(a)
		var tb: bool = b == "root" or taken.has(b)
		if ta and tb:
			lit[i] = [q, a == new_one] if new_one == a or new_one == b else [1.0, false]
		elif (ta or tb) and Talents.open(h.cls, taken, b if ta else a):
			open[i] = true
		elif not ta and not tb and not _lines["ways"][i][3] and (starts.has(a) or starts.has(b)):
			out[i] = not starts.has(a)
	return [lit, open, out]


## WHERE THE TREE BEGINS: what the very first point can go to (the Warrior's: with the weapon he holds).
static func starts_of(cls: String, tree: Dictionary, held: String) -> Array:
	var out := []
	for d in tree["talents"]:
		if Talents.is_weapon(cls, d["id"]) or not (d["from"] as Array).all(func(f): return Talents.is_weapon(cls, f)):
			continue
		if held == "" or d["path"] == held or not Talents.D["weapons"]["paths"].has(d["path"]):
			out.append(d["id"])
	return out


## The branches' titles: [[middle and top of the letters, the words, their colour, their place, the branch, its last talent], ...]; found once for a page.
var _named := []
func _titles(cls: String, tree: Dictionary) -> Array:
	if not _named.is_empty() and _named[0] == _laid:
		return _named[1]
	var got := []
	var where_to: Dictionary = Shapes.shape(cls)["titles"]
	for p in tree["paths"]:
		if str(p["name"]) == "" or not where_to.has(p["id"]):
			continue
		var n: Dictionary = P.lay["at"][Shapes._named(where_to[p["id"]][0])]
		var half := (GREAT if n["def"]["big"] else SMALL) / 2.0
		var w := S.width(p["name"], S.LOW)
		var c: Vector2 = n["dot"]
		match str(where_to[p["id"]][1]):
			"up":
				c += Vector2(0, -half - Shapes.TITLE - 14.0)
			"down":
				c += Vector2(0, half + Shapes.TITLE)
			"left":
				c += Vector2(-half - Shapes.TITLE - w / 2.0, -7)
			"right":
				c += Vector2(half + Shapes.TITLE + w / 2.0, -7)
			"foot":
				# (a figure of two halves, the Gladiator's laurel: one title under its middle and its lowest point)
				c.y = where.position.y + float(where_to[p["id"]][2]) * P.lay["k"] + Shapes.TITLE
		c = c.round()
		got.append([c, str(p["name"]), Color(p["color"]), Rect2(c.x - w / 2.0, c.y, w, 14.0), p["id"], n["def"]["id"]])
	_named = [_laid.duplicate(), got]
	return got


## The word START beside each of them, where it lies on no talent, no road and no title: [[its middle and top, its size, how much it lies on, its place], ...]; found
## once for a page.
var _words := []
func _start_words(starts: Array, titles: Array) -> Array:
	var key := [_laid, starts]
	if not _words.is_empty() and _words[0] == key:
		return _words[1]
	var dots := PackedVector2Array()
	for ps in (_lines["ways"] as Array).map(func(w): return w[2]) + (_lines["cut"] as Array).map(func(w): return w[0]):
		for i in range(1, ps.size()):
			var many := maxi(1, ceili(ps[i].distance_to(ps[i - 1]) / 5.0))
			for u in many:
				dots.append(ps[i - 1].lerp(ps[i], float(u) / many))
	var got := []
	for n in [S.LINE, S.LOW]:
		got = []
		var worst := 0.0
		var laid := titles.map(func(q): return (q[3] as Rect2).grow(4.0))
		for id in starts:
			var mid: Vector2 = P.lay["at"][id]["dot"]
			var w := S.width("START", n)
			var h: float = 7.0 * n
			var best := INF
			var c := Vector2.ZERO
			var tries := []
			for far in [0.0, 8.0, 18.0, 30.0]:
				for v in [0.0, -8.0, 8.0, -16.0, 16.0, -24.0, 24.0, -32.0, 32.0]:
					tries.append_array([Vector2(-38.0 - far - w / 2.0, v - h / 2.0), Vector2(38.0 + far + w / 2.0, v - h / 2.0)])
				for v in [0.0, -0.1, 0.1, -0.2, 0.2, -0.3, 0.3, -0.4, 0.4, -0.5, 0.5, -0.6, 0.6, -0.7, 0.7, -0.8, 0.8]:
					tries.append_array([Vector2(v * w, -38.0 - far - h), Vector2(v * w, 38.0 + far)])
			for i in tries.size():
				var q: Vector2 = (mid + tries[i]).round()
				# (two dots clear of a plate, one clear of a road, which is eight wide)
				var box := Rect2(q.x - w / 2.0, q.y, w, h).grow(2.0)
				if box.position.x < where.position.x - 8.0 or box.end.x > where.end.x + 22.0 or box.position.y < I._page_y + 26.0 or box.end.y > where.end.y + 4.0:
					continue
				var bad := i * 0.01
				for m in P.lay["nodes"]:
					var half := 31.0 if m["def"]["big"] else (33.0 if starts.has(m["def"]["id"]) else 25.0)
					var r := Rect2(m["dot"] - Vector2(half, half), Vector2(half, half) * 2.0) if not m.get("weapon", false) else Rect2(m["r"].position * 2.0, m["r"].size * 2.0)
					if box.intersects(r):
						bad += 100.0
					# (never nearer to another beginning than to its own, and rather on the side away from it)
					if m["def"]["id"] != id and starts.has(m["def"]["id"]):
						var apart: float = box.get_center().distance_to(m["dot"]) / maxf(1.0, box.get_center().distance_to(mid))
						bad += 40.0 if apart < 1.0 else 5.0 * maxf(0.0, 1.6 - apart)
				# (it stays at its own rim: farther off it would be read as another's)
				var off := (mid - box.get_center()).abs() - box.size / 2.0
				if maxf(off.x, off.y) > 48.0:
					bad += 40.0
				for r in laid:
					if box.intersects(r):
						bad += 100.0
				var near := box.grow(3.0)
				for u in dots:
					if near.has_point(u):
						bad += 10.0
				if bad < best:
					best = bad
					c = q
			got.append([c, n, best, Rect2(c.x - w / 2.0, c.y, w, h).grow(4.0)])
			laid.append(got[-1][3])
			worst = maxf(worst, best)
		if worst < 10.0:
			break
	_words = [key, got]
	return got


func _line(a: Vector2, b: Vector2, on: bool, open: bool, w := 4.0) -> void:
	I.draw_line(a, b, S.INK, w + 4.0)
	I.draw_line(a, b, S.CYAN if on else (Color("#6a72c0") if open else Color("#4a5098")), w)


func draw(h, level: int, t: float, dt: float) -> void:
	var lay: Dictionary = P.lay
	var tree: Dictionary = lay["tree"]
	var taken: Array = h.talents
	var at: Dictionary = lay["at"]
	var k: float = lay["k"]
	var spare := maxi(0, Talents.points(level) - Talents.spent(h.cls, taken))
	if not P.flash.is_empty():
		P.flash["t"] += dt
		if P.flash["t"] > 0.8:
			P.flash = {}
	if P.sel != "" and not at.has(P.sel):
		P.sel = ""
	var nx := Talents.next_point(h.cls, level, taken)
	var says := ("%d %s TO SPEND" % [spare, "POINT" if spare == 1 else "POINTS"]) if spare > 0 else ("NEXT POINT AT LEVEL %d" % nx if nx >= 0 else "ALL POINTS SPENT")
	S.text(I, Vector2(I._nu.x0, I._page_y + 2.0), says, S.CYAN if spare > 0 else S.DIM)
	# whose weapon he holds (the Warrior): the others are out of the light
	var held := ""
	if Talents.pre_point(h.cls):
		var wpn := Talents.warrior_weapon(taken)
		for p in Talents.D["weapons"]["paths"]:
			if Talents.D["weapons"]["paths"][p] == wpn:
				held = p
	var lines := func(over: bool) -> void:
		for n in lay["nodes"]:
			if n.get("weapon", false):
				continue
			for f in n["def"]["from"]:
				if not at.has(f):
					continue
				var m: Dictionary = at[f]
				var a: Vector2 = m["dot"]
				if m.get("weapon", false):
					# (a weapon's way begins at its own grip)
					a = Vector2(m["dot"].x, where.position.y + place([-1.03, -0.42, 7.03, 5.1, 0], false, Vector2(0, 4.05)).y * k)
				var same: bool = m["def"]["path"] == n["def"]["path"]
				if same == over:
					_line(a, n["dot"], taken.has(n["def"]["id"]) and taken.has(f), Talents.open(h.cls, taken, n["def"]["id"]), 6.0 if over else 4.0)
	var shaped: bool = lay["shaped"]
	var starts := []
	if shaped:
		starts = starts_of(h.cls, tree, held)
		var po := _poured(h, taken, starts)
		# (the Warrior's: whose weapon's way each line is, his own or another's; what joins two of them is nobody's)
		var whose := {}
		if held != "":
			for i in _lines["ways"].size():
				var p0: String = at[_lines["ways"][i][0]]["def"]["path"]
				if p0 == at[_lines["ways"][i][1]]["def"]["path"] and Talents.D["weapons"]["paths"].has(p0):
					whose[i] = p0 == held
		Shapes.draw(I, _lines, po[0], po[1], po[2], whose)
	else:
		lines.call(false)
	var pic := _pic(h.cls) if not shaped else {}
	if not pic.is_empty():
		for q in pic["parts"]:
			var dim: bool = held != "" and Talents.D["weapons"]["paths"].has(q[4]) and q[4] != held
			var r := Rect2(where.position + Vector2(q[5], q[6]) * k, Vector2(q[2], q[3]) * 2.0 * k)
			I.draw_texture_rect_region(pic["tex"], r, Rect2(q[0], q[1], q[2], q[3]), Color(0.46, 0.46, 0.62) if dim else Color.WHITE)
	if lay["root"] != null and not shaped:
		for n in lay["nodes"]:
			if (n["def"]["from"] as Array).is_empty():
				_line(lay["root"] * 2.0, n["dot"], taken.has(n["def"]["id"]), true, 6.0)
	if not shaped:
		lines.call(true)
	if lay["root"] != null:
		S.point(I, lay["root"] * 2.0, 46.0 if not shaped else 34.0, "open", {"rows": ["..X..", ".XoX.", "XoooX", ".XoX.", "..X.."], "color": S.CYAN})
	for n in lay["nodes"]:
		var d: Dictionary = n["def"]
		var took: bool = taken.has(d["id"])
		if n.get("weapon", false):
			var r := Rect2(n["r"].position * 2.0, n["r"].size * 2.0)
			if shaped:
				Shapes.weapon(I, r, d["id"], took, P.sel == d["id"])
				continue
			S.button(I, r, "YOURS" if took else "SWAP", took, "slate", P.sel == d["id"])
			if P.sel == d["id"] and not took:
				I.draw_rect(r.grow(3.0), S.CYAN, false, 3.0)
			continue
		var opened: bool = not took and Talents.open(h.cls, taken, d["id"])
		var can: bool = opened and spare > 0 and Talents.ported(h.cls, d["id"])
		var z := GREAT if d["big"] else SMALL
		if shaped:
			# (what was just taken is lit once the cyan has run to it)
			var pouring: bool = took and not P.flash.is_empty() and P.flash["id"] == d["id"] and P.flash["t"] < Shapes.POUR
			var first: bool = starts.has(d["id"])
			# (where the tree begins: its second rim swells and sinks slowly till the first point is spent, then it lies still)
			var beat := 0.85 + 0.15 * sin(t * 2.2) if first and Talents.spent(h.cls, taken) == 0 else 1.0
			Shapes.plate(I, n["dot"], z, "took" if took and not pouring else ("can" if opened or pouring else "shut"), P._rune_of(tree, d), P.sel == d["id"], first, beat, held != "" and d["path"] == held)
			continue
		if can:
			# (one that can be taken now: a ring that breathes round it)
			var g := z + 10.0 + 4.0 * sin(t * 6.0)
			S.cut(I, Rect2(n["dot"] - Vector2(g, g) / 2.0, Vector2(g, g)), Color(S.CYAN, 0.28 + 0.14 * sin(t * 6.0)), floorf(g / 4.0))
		S.point(I, n["dot"], z, "took" if took else ("can" if can else ("open" if opened else "shut")), P._rune_of(tree, d), P.sel == d["id"])
		if not P.flash.is_empty() and P.flash["id"] == d["id"]:
			var q: float = P.flash["t"] / 0.8
			var g := z + 10.0 + 44.0 * q
			I.draw_rect(Rect2(n["dot"] - Vector2(g, g) / 2.0, Vector2(g, g)), Color(1, 1, 1, 1.0 - q), false, 4.0)
	if shaped:
		var titles := _titles(h.cls, tree)
		for q in titles:
			S.text(I, q[0], q[1], q[2], S.LOW, "c", true)
		var begun := _start_words(starts, titles)
		if Talents.spent(h.cls, taken) == 0:
			for q in begun:
				S.text(I, q[0], "START", S.CYAN, q[1], "c", true)
		return
	# the ways' names, where the tree has them and there is no thing that says it
	for p in tree["paths"]:
		if str(p["name"]) == "" or Talents.pre_point(h.cls) and Talents.D["weapons"]["paths"].has(p["id"]):
			continue
		var n = at.get(p["label"]["node"])
		if n == null:
			continue
		var half := (GREAT if n["def"]["big"] else SMALL) / 2.0
		var w := S.width(p["name"], S.LOW)
		var best := INF
		var c := Vector2.ZERO
		# (beside one of its own points, where it lies on no other)
		for m in lay["nodes"]:
			if m["def"]["path"] != p["id"]:
				continue
			for o in [Vector2(0, half + 10.0), Vector2(0, -half - 24.0), Vector2(half + 10.0 + w / 2.0, -7), Vector2(-half - 10.0 - w / 2.0, -7)]:
				var q: Vector2 = m["dot"] + o
				var bad := 0.0 if m == n else 6.0
				if q.x - w / 2.0 < where.position.x - 4.0 or q.x + w / 2.0 > where.end.x + 4.0 or q.y < where.position.y - 6.0 or q.y > where.end.y - 12.0:
					continue
				var box := Rect2(q.x - w / 2.0 - 4.0, q.y - 4.0, w + 8.0, 22.0)
				for z in lay["nodes"]:
					if box.intersects(Rect2(z["dot"] - Vector2(27, 27), Vector2(54, 54))):
						bad += 100.0
					for f in z["def"]["from"]:
						if at.has(f):
							for u in 7:
								if box.has_point((at[f]["dot"] as Vector2).lerp(z["dot"], (u + 1) / 8.0)):
									bad += 8.0
				if bad < best:
					best = bad
					c = q
		if best > 90.0:
			continue
		S.text(I, c, p["name"], Color(p["color"]), S.LOW, "c", true)


## What a talent's card says, in order: [text, colour].
func _says(h, d: Dictionary, tree: Dictionary, inner: float) -> Array:
	var out: Array = []
	var C = P._pets()
	var group: String = P._pet_group(d["id"]) if C != null else ""
	var pet: String = C.picked_in(group) if group != "" and h.talents.has(d["id"]) else ""
	if pet == "":
		for l in S.wrap(preload("res://scripts/cards_true.gd").talent(h.cls, str(d["id"]), str(d["text"])), inner):
			out.append([l, S.TEXT])
	else:
		var info: Dictionary = C.D["info"][pet]
		for l in S.wrap("%s: %s" % [str(info["name"]).to_upper(), info["short"]], inner):
			out.append([l, S.CYAN])
	if d["word"] != null:
		var wd: Dictionary = Talents.D["words"].get(str(d["word"]), {})
		out.append(["WORKS WITH %s" % str(I._hud["words"].get(str(d["word"]), {}).get("name", d["word"])).to_upper(), Color(wd.get("color", "#ffffff"))])
	if h.has_method("learn_lines"):
		for said in h.learn_lines(str(d["id"])):
			for l in S.wrap(str(said), inner):
				out.append([l, S.CYAN])
	return out


## The card of the talent that is read, at the foot of the game's half. Its buttons as talents_page.gd's: [Rect2, action, arg].
func draw_card(h, level: int, gold: int, in_town: bool, own: int) -> Array:
	P.card = {}
	P.foot = ""
	var out: Array = []
	if P.sel == "" or not P.lay["at"].has(P.sel):
		return out
	var nu = I._nu
	var d: Dictionary = P.lay["at"][P.sel]["def"]
	var tree: Dictionary = P.lay["tree"]
	var took: bool = h.talents.has(d["id"])
	var weapon := Talents.is_weapon(h.cls, d["id"])
	var why := Talents.take_problem(h.cls, level, h.talents, d["id"])
	# (the Warrior's weapon by the word on its button; on the painted trees as it was)
	var named: String = Shapes.WEAPONS[d["id"]] if weapon and P.lay["shaped"] else ""
	var w := minf(590.0, nu.g1 - nu.g0)
	var x: float = nu.g1 - w
	var inner := w - 40.0
	var says := _says(h, d, tree, inner)
	if named != "" and not took and why != "":
		# (what must come first, over its button)
		for l in S.wrap(why + ".", inner):
			says.append([l, Color.WHITE])
	var group: String = P._pet_group(d["id"]) if P._pets() != null and took else ""
	var rows := (1 if took and d["pick"] != null else 0) + (1 if group != "" else 0)
	var hh := 94.0 + says.size() * 26.0 + 10.0 + (rows + 1) * (S.THUMB + 6.0) + 6.0
	var step := 26.0
	var y: float = maxf(6.0, I._vh() - hh - 8.0)
	var box := Rect2(x, y, w, minf(hh, I._vh() - 12.0))
	S.panel(I, box)
	P.card = {"r": Rect2(box.position / 2.0, box.size / 2.0)}
	S.point(I, Vector2(x + 48.0, y + 48.0), 58.0, "took" if took else ("can" if why == "" else "open"), P._rune_of(tree, d))
	var nm := str(d["name"]).to_upper()
	S.text(I, Vector2(x + 90.0, y + 16.0), nm, Color.WHITE, S.fit(nm, w - 124.0, [S.BIG, S.HEAD, 4, S.LINE]))
	var path := ""
	var pc := S.DIM
	for p in tree["paths"]:
		if p["id"] == d["path"]:
			path = str(p["name"])
			pc = Color(p["color"])
	S.text(I, Vector2(x + 90.0, y + 62.0), ("WEAPON: FREE TO SWITCH" if named != "" else "WEAPON: FREE TO SWAP") if weapon else (("BIG " if d["big"] else "") + (path + " " if path != "" else "") + "TALENT"), pc)
	var ty := y + 94.0
	for l in says:
		S.text(I, Vector2(x + 20.0, ty), l[0], l[1])
		ty += step
	var by := box.end.y - 8.0 - S.THUMB
	var row := by - S.THUMB - 6.0
	for what in ["pet", "pick"]:
		var ids: Array = []
		var now := ""
		var names := {}
		if what == "pick" and took and d["pick"] != null:
			ids = d["pick"]["ids"]
			now = P.pick_of(h, d)
			for i in ids.size():
				names[ids[i]] = str(d["pick"]["names"][i])
		elif what == "pet" and group != "":
			var C = P._pets()
			ids = C.D["groups"][group]["kinds"]
			now = C.picked_in(group)
			for i in ids:
				names[i] = str(C.D["info"][i]["name"]).to_upper()
		if ids.is_empty():
			continue
		var pw := floorf((w - 24.0 - 6.0 * (ids.size() - 1)) / ids.size())
		var pictured: bool = what == "pet" and ids.any(func(q): return not P._pets().icon(q).is_empty())
		var pn := S.fit_all(ids.map(func(q): return names[q]), pw - (66.0 if pictured else 10.0))
		for i in ids.size():
			var r := Rect2(x + 12.0 + i * (pw + 6.0), row, pw, S.THUMB)
			# (the Ranger's animals painted anew, companions.gd COMPANIONS_ANEW: its picture on its button, its name beside it)
			var ic: Array = P._pets().icon(ids[i]) if what == "pet" else []
			if ic.is_empty():
				S.button(I, r, names[ids[i]], now == ids[i], "slate", false, pn)
			else:
				var d2: float = S.slab(I, r, now == ids[i], "slate", false)
				I.draw_texture_rect_region(ic[0], Rect2((r.position + Vector2(4, (r.size.y - 54.0) / 2.0 + d2)).round(), Vector2(54, 54)), ic[1], Color.WHITE if now == ids[i] else Color(0.8, 0.8, 0.88))
				var rest := r.size.x - 66.0
				S.text(I, Vector2(r.position.x + 60.0 + rest / 2.0, r.position.y + (r.size.y - 7.0 * pn) / 2.0 + d2), names[ids[i]], S.CYAN if now == ids[i] else S.TEXT, pn, "c")
			if what == "pet":
				out.append([r, "tal_pet", ids[i]])
			elif now != ids[i]:
				out.append([r, "tal_pick", ids[i]])
		row -= S.THUMB + 6.0
	var full := Rect2(x + 12.0, by, w - 24.0, S.THUMB)
	if named != "":
		P.foot = "SELECTED" if took else "SWITCH TO %s (FREE)" % named
		if took:
			S.text(I, Vector2(x + 22.0, by + (S.THUMB - 27.0) / 2.0), P.foot, Color("#8af078"))
		else:
			S.button(I, full, P.foot, false, "pink" if why == "" else "dead", why == "" and full.has_point(I._mouse))
			if why == "":
				out.append([full, "tal_take", d["id"]])
	elif took:
		var word := "YOURS" if weapon else "TAKEN"
		P.foot = word
		var tw := S.text(I, Vector2(x + 22.0, by + (S.THUMB - 27.0) / 2.0), word, Color("#8af078"))
		var r := Rect2(x + 40.0 + tw, by, w - 52.0 - tw, S.THUMB)
		var no := Talents.unlearn_problem(h.cls, h.talents, d["id"])
		if no == "" and P.UNDO_ASKS:
			P.foot += " UNDO"
			S.button(I, r, "UNDO", false, "slate" if in_town else "dead")
			out.append([r, "tal_ask" if in_town else "tal_undo_town", d["id"]])
		else:
			if no == "" and not in_town:
				no = "Undone in town only"
			elif no == "" and gold < Talents.unlearn_price(own):
				no = "Needs %d gold" % Talents.unlearn_price(own)
			if no == "":
				S.button(I, r, "UNDO  %d GOLD" % Talents.unlearn_price(own))
				out.append([r, "tal_undo", d["id"]])
				P.foot += " UNDO  %d GOLD" % Talents.unlearn_price(own)
			else:
				P.foot += " " + no.to_upper()
				var ls: Array = S.wrap(no, r.size.x, S.LOW)
				for i in ls.size():
					S.text(I, Vector2(r.position.x, by + (S.THUMB - 19.0 * ls.size()) / 2.0 + i * 19.0), ls[i], S.DIM, S.LOW)
	elif why == "":
		S.button(I, full, "SWAP TO IT (NO POINT)" if weapon else "TAKE (1 POINT)", false, "pink", full.has_point(I._mouse))
		out.append([full, "tal_take", d["id"]])
	else:
		P.foot = why.to_upper()
		var ls: Array = S.wrap(why, w - 40.0)
		for i in ls.size():
			S.text(I, Vector2(x + 20.0, by + (S.THUMB - 27.0 * ls.size()) / 2.0 + i * 27.0), ls[i], S.DIM)
	out.append([box, "tal_card", null])
	return out


## ARE YOU SURE?, over the page.
func draw_ask(h, gold: int, price_level: int) -> Array:
	if not P.UNDO_ASKS or P.ask == "":
		return []
	if not h.talents.has(P.ask) or Talents.unlearn_problem(h.cls, h.talents, P.ask) != "":
		P.ask = ""
		return []
	var price := Talents.unlearn_price(price_level)
	var short := gold < price
	var said := "%d gold" % price + (". You have %d." % gold if short else "")
	P.ask_said = said
	var w := minf(460.0, I._hw() - 40.0)
	var ls: Array = S.wrap(said, w - 40.0)
	var hh := 74.0 + ls.size() * 28.0 + S.THUMB + 20.0
	var r := Rect2(roundf((I._hw() - w) / 2.0), roundf((I._vh() - hh) / 2.0), w, hh)
	S.panel(I, r)
	S.text(I, Vector2(r.get_center().x, r.position.y + 22.0), "ARE YOU SURE?", Color.WHITE, S.fit("ARE YOU SURE?", w - 60.0, [5, 4, 3]), "c")
	for i in ls.size():
		S.text(I, Vector2(r.get_center().x, r.position.y + 70.0 + i * 28.0), ls[i], S.GOLD, S.LINE, "c")
	var bw := floorf((w - 30.0) / 2.0)
	var ur := Rect2(r.position.x + 12.0, r.end.y - 12.0 - S.THUMB, bw, S.THUMB)
	var kr := Rect2(ur.end.x + 6.0, ur.position.y, bw, S.THUMB)
	P.ask_grey = ur if short else Rect2()
	var out: Array = []
	S.button(I, ur, "UNDO", false, "dead" if short else "slate")
	if not short:
		out.append([ur, "tal_undo", P.ask])
	S.button(I, kr, "KEEP", false, "pink")
	out.append([kr, "tal_keep", null])
	out.append([r, "tal_ask_box", null])
	return out


## How far the game is moved up now so that the hero stands clear of the card (dots of the view).
func step_lift(dt: float) -> float:
	var want := 0.0
	if I._page == "talents" and P.sel != "" and not P.card.is_empty() and not I._tall():
		var top: float = (P.card["r"] as Rect2).position.y * 2.0
		want = maxf(0.0, I._vh() / 2.0 + 60.0 - top)
		want = minf(want, I._vh() / 2.0 - 90.0)
	lift = move_toward(lift, want, dt * 1400.0)
	return lift
