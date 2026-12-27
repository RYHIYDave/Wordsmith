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
## THE PAGE OF A SHAPED TREE takes all the screen but a column on the left, where the game stays in sight and the card stands at its foot (his words, 26 Dec 2026: “Spread out the
## talent points enough so I can see all the arrows showing the possible branch connections to the next available nodes”; and “I feel the font and the buttons could be at least 30% smaller”).
## The column's width, and on a phone a little narrower (a Pixel) the least, so that the tree is not made smaller for it; ON A TABLET, where the tree and the column do not stand side by side, the tree has the whole width and the card is a strip under it.
const COLUMN := 288.0
const COLUMN_LEAST := 264.0
## (a button is drawn so much of a finger's place high, in its middle)
const DRAWN := 0.7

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


## How large a finger's place is against his iPhone's (slate.gd fit_to), and with it the card and its letters: a small phone's dots are smaller.
func _u() -> float:
	return S.THUMB / 66.0


## The smallest letters: two dots to one of the font; on a phone whose dots are that much smaller, three, or they would be under a millimetre and a half.
func _low() -> int:
	var v: Vector2 = I.get_viewport_rect().size
	return S.LINE if v.y > 680.0 and v.x > v.y * 1.5 else S.LOW


## Whether the page is the wide one, and whether its card is a strip at the foot.
func wide() -> bool:
	return I._page == "talents" and not I._tall() and _shaped(I.hero.cls, Talents.tree(I.hero.cls))


func strip() -> bool:
	return I.size.x < Shapes.ART.x * 0.85 + COLUMN * _u() + 30.0


func column() -> float:
	return clampf(I._hw() + I._nu.x1 - _side() - 14.0 - Shapes.ART.x * _u(), COLUMN_LEAST * _u(), COLUMN * _u())


## Where the page begins, from the panel's own left edge (the middle of the screen): left of it is the game.
func left() -> float:
	if not wide():
		return 0.0
	return -I._hw() + (0.0 if strip() else _side() + column() + 6.0)


func _side() -> float:
	return I._nu._ix(I.offset_left)


## How far right of the screen's middle the view stands, so that the hero is in the middle of what is seen of the game.
func view_aside() -> float:
	return I._hw() / 2.0 if not wide() or strip() else I._hw() - (_side() + column()) / 2.0


func lay_out(cls: String) -> Dictionary:
	var tree := Talents.tree(cls)
	var nu = I._nu
	var top: float = I._page_y + 32.0
	var room := Vector2(nu.x1 - nu.x0, I._vh() - 10.0 - top)
	var shaped := _shaped(cls, tree)
	var from := Vector2(nu.x0, top)
	if shaped:
		tree["shape"] = Shapes.shape(cls)["title"]
		# (a branch that has no name in the talents' own table)
		for p in tree["paths"]:
			if str(p["name"]) == "":
				p["name"] = Shapes.shape(cls)["names"].get(p["id"], "")
		var x0: float = left() + (_side() if strip() else 8.0)
		from = Vector2(x0 if wide() else nu.x0, I._page_y)
		room = Vector2(nu.x1 - from.x, I._vh() - 6.0 - from.y - (strip_high() + 4.0 if wide() and strip() else 0.0))
	var ground: Vector2 = Shapes.ART if shaped else ART
	var k := minf(_u() if shaped else 1.0, minf(room.x / ground.x, room.y / ground.y))
	var size := ground * k
	where = Rect2((from + (room - size) / 2.0).round(), size)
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
		_ways = []
	for d in tree["talents"]:
		var c: Vector2 = where.position + _places[1][d["id"]] * k
		var n := {"def": d, "dot": c, "c": c / 2.0, "r": Rect2()}
		if pre and Talents.is_weapon(cls, d["id"]):
			n["weapon"] = true
			if shaped:
				# (a finger's place round it, larger than what is drawn)
				var z := Vector2(maxf(100.0 * k, S.width("HAMMER", _low()) + 8.0), maxf(36.0 * k, 7.0 * _low() + 11.0)).round()
				n["drawn"] = Rect2((c - z / 2.0).round(), z)
				n["r"] = Rect2((c - Vector2(z.x + 8.0, S.THUMB) / 2.0) / 2.0, Vector2(z.x + 8.0, S.THUMB) / 2.0)
			else:
				n["dot"] = Vector2(c.x, where.end.y - 30.0 * k)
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
		# (and none of it under the pages' names or, on a tablet, the strip)
		var y0 := maxf(n["dot"].y - z / 2.0, I._page_y - 5.0)
		var y1 := minf(n["dot"].y + z / 2.0, I._vh() - (strip_high() + 3.0 if shaped and wide() and strip() else 0.0))
		n["r"] = Rect2(Vector2(n["dot"].x - z / 2.0, y0) / 2.0, Vector2(z, y1 - y0) / 2.0)
	var root = to.call(float(tree["root"][0]), float(tree["root"][1])) if tree["root"] != null and not pre else null
	if shaped:
		root = where.position + _places[1]["root"] * k if _places[1].has("root") else null
	P.lay = {"cls": cls, "tree": tree, "nodes": nodes, "at": at, "root": root / 2.0 if root != null else null, "labels": [], "head_y": I._page_y / 2.0, "unit": 1.0, "to": to,
		"r": Rect2(Vector2(minf(left(), nu.x0), I._page_y) / 2.0, Vector2(nu.x1 - minf(left(), nu.x0), I._page_h) / 2.0), "pre": Rect2(), "k": k, "shaped": shaped}
	return P.lay


## WHAT EACH ROAD IS NOW {its number: tree_shapes.gd draw's words for it}: taken from end to end; one he can go now, from what he has to what he can take next; one that leads on after
## that, away from what he has; one he can never go with what he has (another weapon's, a fork's other side), a bare groove. The Warrior's roads to what every weapon has are there only
## for the weapon he holds. Made anew only when what he has is another.
var _ways := []
func roads(h, taken: Array, held: String) -> Dictionary:
	var key := [_laid, taken.duplicate(), held]
	if _ways.is_empty() or _ways[0] != key:
		_ways = [key, _roads(h.cls, taken, held)]
	var out: Dictionary = _ways[1]
	if P.flash.is_empty():
		return out
	# (the cyan runs to the one just taken)
	var q: float = clampf(P.flash["t"] / Shapes.POUR, 0.0, 1.0)
	if q >= 1.0:
		return out
	out = out.duplicate()
	for i in out:
		var a: String = _lines["ways"][i][0]
		var b: String = _lines["ways"][i][1]
		if out[i][0] == "lit" and (P.flash["id"] == a or P.flash["id"] == b):
			out[i] = ["lit", q, a == P.flash["id"]]
	return out


## (whether a talent could ever be his with what he has now)
func _never(cls: String, d: Dictionary, taken: Array) -> bool:
	return not taken.has(d["id"]) and (Talents._fork_other(cls, d["id"], taken) or Talents._not_his_weapon(cls, d, taken) or not Talents.ported(cls, d["id"]) or Talents.is_weapon(cls, d["id"]))


func _roads(cls: String, taken: Array, held: String) -> Dictionary:
	var by := {}
	for d in Talents.tree(cls)["talents"]:
		by[d["id"]] = d
	var has := func(i: String) -> bool: return i == "root" or taken.has(i)
	# (how many steps off each is: from what he has, and from START)
	var far := {"root": 0}
	var row := []
	for i in by:
		if taken.has(i):
			far[i] = 0
			row.append(i)
	for i in by:
		if not far.has(i) and Talents.open(cls, taken, i) and not _never(cls, by[i], taken):
			far[i] = 1
			row.append(i)
	while not row.is_empty():
		var i: String = row.pop_front()
		for m in by[i]["joined"]:
			if by.has(m) and not far.has(m) and not _never(cls, by[m], taken):
				far[m] = far[i] + 1
				row.append(m)
	var out := {}
	for i in _lines["ways"].size():
		var w: Array = _lines["ways"][i]
		if w[3] != "" and w[3] != held:
			continue
		if has.call(w[0]) and has.call(w[1]):
			out[i] = ["lit", 1.0, false]
		elif not far.has(w[0]) or not far.has(w[1]):
			out[i] = ["still"]
		elif has.call(w[0]) or has.call(w[1]):
			out[i] = ["go", has.call(w[1])]
		else:
			out[i] = ["on", far[w[1]] < far[w[0]]]
	return out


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
		var k: float = P.lay["k"]
		var half := (Shapes.GREAT if n["def"]["big"] else Shapes.SMALL) * k / 2.0
		var w := S.width(p["name"], _low())
		var hi := 7.0 * _low()
		var off := Shapes.TITLE * k
		var c: Vector2 = n["dot"]
		match str(where_to[p["id"]][1]):
			"up":
				c += Vector2(0, -half - off - hi)
			"down":
				c += Vector2(0, half + off)
			"left":
				c += Vector2(-half - off - w / 2.0, -hi / 2.0)
			"right":
				c += Vector2(half + off + w / 2.0, -hi / 2.0)
			"foot":
				# (a figure of two halves, the Gladiator's laurel: one title under its middle and its lowest point)
				c.y = where.position.y + float(where_to[p["id"]][2]) * k + off
		if str(where_to[p["id"]][1]) in ["up", "down"]:
			# (never over the page's edge)
			c.x = clampf(c.x, left() + 8.0 + w / 2.0, I._nu.x1 + 4.0 - w / 2.0)
		c = c.round()
		got.append([c, str(p["name"]), Color(p["color"]), Rect2(c.x - w / 2.0, c.y, w, hi), p["id"], n["def"]["id"]])
	_named = [_laid.duplicate(), got]
	return got


## The word START beside each talent the tree begins at, and its arrow, as the page shows them now: only where that talent can still be taken: [[its middle and top, its size, its arrow,
## its place, the talent], ...].
func starts_now(h, taken: Array, held: String) -> Array:
	var got := []
	var n := _low()
	for q in _lines["begin"]:
		if q[1] != held or taken.has(q[0]) or not Talents.open(h.cls, taken, q[0]):
			continue
		var w := S.width("START", n)
		var c: Vector2 = q[2]
		if not q[3].is_empty():
			# (the letters do not shrink and grow with the tree: where they are wider than the room laid out for them, the word goes that much back from its arrow)
			var way: Vector2 = ((q[3][1][0] as Vector2) - c).normalized()
			var k: float = _lines["k"]
			c -= way.sign() * Vector2(maxf(0.0, w - S.width("START", S.LOW) * k) if absf(way.x) > 0.7 else 0.0, maxf(0.0, 7.0 * n - 14.0 * k) if absf(way.y) > 0.7 else 0.0) / 2.0
		got.append([(c - Vector2(0, 3.5 * n)).round(), n, q[3], Rect2(c.x - w / 2.0, c.y - 3.5 * n, w, 7.0 * n), q[0]])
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
	if wide():
		# (beside the pages' names, over the tree)
		var x: float = left() + (_side() if strip() else 14.0)
		var ls: Array = S.wrap_even(says, I._nu.x0 - 12.0 - x, _low())
		for i in ls.size():
			S.text(I, Vector2(x, 10.0 + (I._nu.TAB_H - 7.0 * _low() - (ls.size() - 1) * 9.5 * _low()) / 2.0 + i * 9.5 * _low()), ls[i], S.CYAN if spare > 0 else S.DIM, _low())
	else:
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
		Shapes.draw(I, _lines, roads(h, taken, held), spare > 0)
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
		S.point(I, lay["root"] * 2.0, 46.0 if not shaped else roundf(34.0 * k), "open", {"rows": ["..X..", ".XoX.", "XoooX", ".XoX.", "..X.."], "color": S.CYAN})
	for n in lay["nodes"]:
		var d: Dictionary = n["def"]
		var took: bool = taken.has(d["id"])
		if n.get("weapon", false):
			var r := Rect2(n["r"].position * 2.0, n["r"].size * 2.0)
			if shaped:
				Shapes.weapon(I, n["drawn"], d["id"], took, P.sel == d["id"], _low())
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
			z = roundf((Shapes.GREAT if d["big"] else Shapes.SMALL) * k)
			Shapes.plate(I, n["dot"], z, "took" if took and not pouring else ("can" if opened and Talents.ported(h.cls, d["id"]) or pouring else "shut"), P._rune_of(tree, d), P.sel == d["id"], first, beat, held != "" and d["path"] == held, k)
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
		for q in _titles(h.cls, tree):
			S.text(I, q[0], q[1], q[2], _low(), "c", true)
		for q in starts_now(h, taken, held):
			Shapes.bright(I, q[2], spare > 0)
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
		for l in S.wrap(preload("res://scripts/cards_true.gd").talent(h.cls, str(d["id"]), str(d["text"])), inner, _low()):
			out.append([l, S.TEXT])
	else:
		var info: Dictionary = C.D["info"][pet]
		for l in S.wrap("%s: %s" % [str(info["name"]).to_upper(), info["short"]], inner, _low()):
			out.append([l, S.CYAN])
	if d["word"] != null:
		var wd: Dictionary = Talents.D["words"].get(str(d["word"]), {})
		out.append(["WORKS WITH %s" % str(I._hud["words"].get(str(d["word"]), {}).get("name", d["word"])).to_upper(), Color(wd.get("color", "#ffffff"))])
	if h.has_method("learn_lines"):
		for said in h.learn_lines(str(d["id"])):
			for l in S.wrap(str(said), inner, _low()):
				out.append([l, S.CYAN])
	return out


## (the strip's lines of words: as many as this hero's longest card needs, so that his tree never moves)
var _strip_of := []
func strip_high() -> float:
	var cls: String = I.hero.cls
	var inner: float = I.size.x - _side() * 2.0 - 24.0
	if _strip_of.is_empty() or _strip_of[0] != [cls, inner]:
		var most := 1
		for d in Talents.tree(cls)["talents"]:
			most = maxi(most, _says(I.hero, d, {}, inner).size() + 1)
		_strip_of = [[cls, inner], most * _step() + 16.0]
	return maxf(S.THUMB + 4.0, _strip_of[1])


func _step() -> float:
	return (10.0 if not strip() else 8.5) * _low()


## A button in a finger's place `r`: drawn DRAWN as high, in its middle.
func _button(r: Rect2, says: String, down := false, kind := "slate", hot := false, n := 0) -> void:
	S.button(I, _drawn(r), says, down, kind, hot, n if n > 0 else _low())


func _drawn(r: Rect2) -> Rect2:
	var h := roundf(r.size.y * DRAWN)
	return Rect2(r.position.x, r.position.y + roundf((r.size.y - h) / 2.0), r.size.x, h)


## The card of the talent that is read, at the foot of the column where the game is. Its buttons as talents_page.gd's: [Rect2, action, arg].
## On a tablet (strip): its name and its button beside the pages' names, its words in the strip under the tree.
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
	var u := _u()
	var n := _low()
	var flat := wide() and strip()
	var w: float = column() if not flat else I.size.x - 2.0 * _side()
	var x: float = I._hw() + _side() if wide() else nu.g1 - w
	var inner := w - 24.0
	var says := _says(h, d, tree, inner)
	if not took and why != "" and (named != "" or flat):
		# (what must come first, over its button; on a tablet among its words)
		for l in S.wrap(why + ".", inner, n):
			says.append([l, Color.WHITE])
	var group: String = P._pet_group(d["id"]) if P._pets() != null and took else ""
	var rows := (1 if took and d["pick"] != null else 0) + (1 if group != "" else 0)
	var head := 66.0 * u
	var hh := head + says.size() * _step() + 4.0 + (rows + 1) * S.THUMB + 2.0
	var y: float = maxf(6.0, I._vh() - hh - 8.0)
	var box := Rect2(x, y, w, minf(hh, I._vh() - 12.0))
	# (where its name stands, and its button)
	var top := Rect2(x, y, w, head)
	var full := Rect2(x + 10.0, box.end.y - S.THUMB - 2.0, w - 20.0, S.THUMB)
	if flat:
		box = Rect2(x, I._vh() - strip_high() - 2.0, w, strip_high())
		top = Rect2(x, 4.0, I._hw() - _side() - 8.0, nu.TAB_H + 8.0)
		full = Rect2(top.end.x - 100.0 * u, 10.0 + (nu.TAB_H - S.THUMB) / 2.0, 94.0 * u, S.THUMB)
		S.panel(I, top, false)
	S.panel(I, box, not flat)
	P.card = {"r": Rect2(box.position / 2.0, box.size / 2.0)}
	S.point(I, Vector2(top.position.x + 32.0 * u, top.position.y + 32.0 * u), roundf(40.0 * u), "took" if took else ("can" if why == "" else "open"), P._rune_of(tree, d))
	var nm := str(d["name"]).to_upper()
	var tx := top.position.x + 62.0 * u
	var tw := (full.position.x if flat else top.end.x - 24.0) - tx - 4.0
	var nn := S.fit(nm, tw, [n + 1, n])
	S.snug(I, Vector2(tx + minf(tw, S.width(nm, nn)) / 2.0, top.position.y + 13.0 * u + (n + 1 - nn) * 5.0), nm, Color.WHITE, nn, maxf(tw, 10.0))
	var path := ""
	var pc := S.DIM
	for p in tree["paths"]:
		if p["id"] == d["path"]:
			path = str(p["name"])
			pc = Color(p["color"])
	# (what it is, in as many of its words as there is room for)
	var kinds: Array = ["WEAPON: FREE TO " + ("SWITCH" if named != "" else "SWAP"), "FREE TO SWITCH", "WEAPON"] if weapon else \
		[("BIG " if d["big"] else "") + (path + " " if path != "" else "") + "TALENT", ("BIG " if d["big"] else "") + path, path if path != "" else "TALENT"]
	var kind: String = kinds[-1]
	for q in kinds:
		if S.width(q, n) <= tw:
			kind = q
			break
	S.text(I, Vector2(tx, top.position.y + 41.0 * u), kind, pc, n)
	var ty := (y + head + 2.0) if not flat else box.position.y + 11.0
	if not flat or rows == 0:
		for l in says:
			S.text(I, Vector2(x + 12.0, ty), l[0], l[1], n)
			ty += _step()
	var row := full.position.y - S.THUMB if not flat else box.position.y + (box.size.y - S.THUMB) / 2.0
	var rx := x + 10.0
	var rw := w - 20.0
	if flat and rows == 2:
		rw = floorf(rw / 2.0) - 4.0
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
		# (the names in one size, each button as wide as its name needs)
		var pn := n
		var sum := 0.0
		for q in [n, S.LOW]:
			pn = q
			sum = ids.map(func(u2): return S.width(names[u2], q)).reduce(func(a2, b2): return a2 + b2, 0.0)
			if sum + 14.0 * ids.size() + 4.0 * (ids.size() - 1) <= rw:
				break
		var more := (rw - 4.0 * (ids.size() - 1) - sum) / ids.size()
		var px := rx
		for i in ids.size():
			var pw := floorf(S.width(names[ids[i]], pn) + more)
			var r := Rect2(px, row, pw, S.THUMB)
			px += pw + 4.0
			# (the Ranger's animals painted anew, companions.gd COMPANIONS_ANEW: its picture on its button, its name under it where the button is too narrow for both)
			var ic: Array = P._pets().icon(ids[i]) if what == "pet" else []
			if ic.is_empty():
				_button(r, names[ids[i]], now == ids[i], "slate", false, pn)
			else:
				var c: Color = S.CYAN if now == ids[i] else S.TEXT
				var dim: Color = Color.WHITE if now == ids[i] else Color(0.8, 0.8, 0.88)
				var d2: float = S.slab(I, r, now == ids[i], "slate", false)
				if S.width(names[ids[i]], pn) + 64.0 <= pw:
					I.draw_texture_rect_region(ic[0], Rect2((r.position + Vector2(4, (r.size.y - 54.0) / 2.0 + d2)).round(), Vector2(54, 54)), ic[1], dim)
					S.text(I, Vector2(r.position.x + 60.0 + (pw - 66.0) / 2.0, r.position.y + (r.size.y - 7.0 * pn) / 2.0 + d2), names[ids[i]], c, pn, "c")
				else:
					I.draw_texture_rect_region(ic[0], Rect2((Vector2(r.get_center().x - 20.0, r.position.y + 4.0 + d2)).round(), Vector2(40, 40)), ic[1], dim)
					S.text(I, Vector2(r.get_center().x, r.end.y - 8.0 - 7.0 * pn + d2), names[ids[i]], c, pn, "c")
			if what == "pet":
				out.append([r, "tal_pet", ids[i]])
			elif now != ids[i]:
				out.append([r, "tal_pick", ids[i]])
		if flat:
			rx += rw + 8.0
		else:
			row -= S.THUMB
	# (what stands in the button's place and is none, in as many lines as it takes)
	var plain := func(words: String, c: Color, r: Rect2) -> void:
		var ls: Array = S.wrap(words, r.size.x, n)
		for i in ls.size():
			S.text(I, Vector2(r.position.x, r.position.y + (S.THUMB - _step() * ls.size() + 3.0 * n) / 2.0 + i * _step()), ls[i], c, n)
	if named != "":
		P.foot = "SELECTED" if took else "SWITCH TO %s (FREE)" % named
		if flat and not took and why != "":
			pass
		elif took:
			plain.call(P.foot, Color("#8af078"), full.grow_individual(-2, 0, -2, 0))
		else:
			var live := why == ""
			_button(full, P.foot if S.width(P.foot, n) < full.size.x - 8.0 else "SWITCH", false, "pink" if live else "dead", live and full.has_point(I._mouse))
			if live:
				out.append([full, "tal_take", d["id"]])
	elif took:
		var word := "YOURS" if weapon else "TAKEN"
		P.foot = word
		var no := Talents.unlearn_problem(h.cls, h.talents, d["id"])
		var ww := S.width(word, n)
		var r := Rect2(full.position.x + ww + 14.0, full.position.y, full.size.x - ww - 14.0, S.THUMB)
		if flat:
			# (no room for the word beside the button: its plate and its road are cyan)
			r = full
		else:
			plain.call(word, Color("#8af078"), Rect2(full.position.x + 2.0, full.position.y, ww + 6.0, S.THUMB))
		if no == "" and P.UNDO_ASKS:
			P.foot += " UNDO"
			_button(r, "UNDO", false, "slate" if in_town else "dead")
			out.append([r, "tal_ask" if in_town else "tal_undo_town", d["id"]])
		else:
			if no == "" and not in_town:
				no = "Undone in town only"
			elif no == "" and gold < Talents.unlearn_price(own):
				no = "Needs %d gold" % Talents.unlearn_price(own)
			if no == "":
				_button(r, "UNDO  %d GOLD" % Talents.unlearn_price(own))
				out.append([r, "tal_undo", d["id"]])
				P.foot += " UNDO  %d GOLD" % Talents.unlearn_price(own)
			else:
				P.foot += " " + no.to_upper()
				plain.call(no, S.DIM, r)
	elif why == "":
		_button(full, "SWAP TO IT (NO POINT)" if weapon else ("TAKE (1 POINT)" if not flat else "TAKE"), false, "pink", full.has_point(I._mouse))
		out.append([full, "tal_take", d["id"]])
	else:
		P.foot = why.to_upper()
		if not flat:
			plain.call(why, S.DIM, full.grow_individual(-2, 0, -2, 0))
	out.append([box, "tal_card", null])
	if flat:
		out.append([top, "tal_card", null])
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
	var u := _u()
	var n := _low()
	var w := minf(330.0 * u, I._hw() - 40.0)
	var ls: Array = S.wrap(said, w - 40.0, n)
	var hh := 52.0 * u + ls.size() * _step() + S.THUMB + 10.0
	var r := Rect2(roundf((I._hw() - w) / 2.0), roundf((I._vh() - hh) / 2.0), w, hh)
	S.panel(I, r)
	S.text(I, Vector2(r.get_center().x, r.position.y + 16.0 * u), "ARE YOU SURE?", Color.WHITE, n + 1, "c")
	for i in ls.size():
		S.text(I, Vector2(r.get_center().x, r.position.y + 50.0 * u + i * _step()), ls[i], S.GOLD, n, "c")
	var bw := floorf((w - 26.0) / 2.0)
	var ur := Rect2(r.position.x + 10.0, r.end.y - 4.0 - S.THUMB, bw, S.THUMB)
	var kr := Rect2(ur.end.x + 6.0, ur.position.y, bw, S.THUMB)
	P.ask_grey = ur if short else Rect2()
	var out: Array = []
	_button(ur, "UNDO", false, "dead" if short else "slate")
	if not short:
		out.append([ur, "tal_undo", P.ask])
	_button(kr, "KEEP", false, "pink")
	out.append([kr, "tal_keep", null])
	out.append([r, "tal_ask_box", null])
	return out


## How far the game is moved up now so that the hero stands clear of the card (dots of the view).
func step_lift(dt: float) -> float:
	var want := 0.0
	if I._page == "talents" and P.sel != "" and not P.card.is_empty() and not I._tall() and not (wide() and strip()):
		var top: float = (P.card["r"] as Rect2).position.y * 2.0
		want = maxf(0.0, I._vh() / 2.0 + 60.0 - top)
		want = minf(want, I._vh() / 2.0 - 90.0)
	lift = move_toward(lift, want, dt * 1400.0)
	return lift
