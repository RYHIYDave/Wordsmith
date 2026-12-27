## THE TALENT TREES, EACH SHAPED A LITTLE LIKE ITS HERO (his words, 26 Dec 2026: “I like the talent trees to be kinda shaped and reflect the hero.  Can we do something like
## that for everyone”; to the page of twelve shapes “Yes, but cut the shield out of the warrior’s tree”; and “Vaguely like those shapes, not exactly drawn like those shapes”):
## the talents and the lines between them make the shape, as stars make a constellation; nothing painted lies under them.
##   ON WITH THE NEW MENUS (slate.gd ON); `--treeshapes=0`: the painted things as before, and the Warrior's tree with his shield.
##   WHERE THINGS STAND and how the lines run: tools/tree_shapes/shapes.py; lay.py there makes assets/menus/tree_shapes.json of it (python3 tools/tree_shapes/lay.py
##     --trees=<shots>/trees.json --write=1; trees.json from `--only=treeshapes --part=dump`) and holds it against the trees: every line there, none crossing another.
##   THE ROADS are grooves cut into the slate, and EVERY ROAD SAYS WHERE IT LEADS (his words, 26 Dec 2026, evening: “Spread out the talent points enough so I can see all the
##     arrows showing the possible branch connections to the next available nodes”): from every talent he has, and from START, a bright road with a whole arrow to every one he can
##     take next, brightest with a point to spend; the roads that lead on after that a small dim head; what is taken lies in calm cyan, poured into it in POUR seconds.
##     The thin lines that only draw the hero's shape are no roads: quieter than any of them, no heads.
##   THE WARRIOR'S TREE (warrior() below): the path IRON is gone. His pick: “Move one each into the other three paths”.
extends RefCounted

const Slate := preload("res://scripts/slate.gd")
const PATH := "res://assets/menus/tree_shapes.json"
## THE GROUND the shapes are laid on (tools/tree_shapes/shapes.py), in dots, STRETCHED TO THE WINDOW THE PAGE GETS (his words, 26 Dec 2026: “It’s still gotta fit in the inventory
## window dude”): the places and the roads stretch, plates, arrows and letters keep their size. LEAST: his iPhone's window, the least a tree has them whole on; on less (a tablet's half
## is half as wide) they are that much smaller.
const ART := Vector2(588, 462)
const LEAST := Vector2(533, 453)
## a talent's plate, a big one's, how much larger the second rim is of one the tree begins at (tools/tree_shapes/lay.py: the same)
const SMALL := 32.0
const GREAT := 38.0
const RIM := 12.0
const ROOT := 34.0
## one of the Warrior's three buttons
const BUTTON := Vector2(84, 30)
## an arrow's head: how long, half how wide, how far its tip stays from the plate it leads to; a small one's, on the roads that lead on; the least START's own arrow is long
const HEAD := 12.0
const WING := 8.0
const SHORT := 3.0
const HEAD2 := 7.0
const WING2 := 5.0
const STUB := 24.0
const POUR := 0.5
## A BRANCH'S TITLE stands beyond the talent one reaches last on it, over it, under it or beside it, always this far from its plate, centred on it, in one size of letters on all
## twelve (which talent and which side: tools/tree_shapes/shapes.py; that it lies on nothing there: lay.py).
const TITLE := 11.0
## THE WARRIOR'S THREE BUTTONS say what they are, each under its weapon's shape (his words, 26 Dec 2026: “the buttons don't describe anything”; “just highlight whichever you have
## selected”). The words stand here and nowhere else.
const WEAPONS := {"battleaxe": "AXE", "greatsword": "SWORD", "warhammer": "HAMMER"}

static var ON := true
static var _D := {}

const DARK := Color("#08071c")
const LIP := Color("#262a62")
## (a road he can go now with a point to spend, and with none; one that leads on after that; the thin lines that only draw the shape)
const GO := Color("#f4f5ff")
const GO_CALM := Color("#a3aefa")
const ON_ROAD := Color("#5f69bd")
const THIN := Color("#333880")
const MELT := Color("#3fc8cc")
const SHINE := Color("#d8fffa")


static func now() -> bool:
	return ON and Slate.ON


static func has(cls: String) -> bool:
	if not now():
		return false
	if _D.is_empty():
		_D = JSON.parse_string(FileAccess.get_file_as_string(PATH))
	return _D.has(cls)


static func shape(cls: String) -> Dictionary:
	return _D[cls] if has(cls) else {}


## (THE TINKERER A TURRET HERO: five of hers stand in five others' places: heroes/tinkerer_turrets.gd NODES)
static func _named(id: String) -> String:
	var TK = load("res://scripts/heroes/tinkerer_turrets.gd")
	return str(TK.NODES[id]["id"]) if TK.TINK_TURRETS and TK.NODES.has(id) else id


## The talents' places on the ground {id: Vector2}.
static func places(cls: String) -> Dictionary:
	var out := {}
	var at: Dictionary = shape(cls)["at"]
	for i in at:
		out[_named(i)] = Vector2(at[i][0], at[i][1])
	return out


## Whether this tree is one the shape was made for: a place for each of its talents (a switch may have put in one the shape does not know: then the painted things).
static func fits(cls: String, tree: Dictionary) -> bool:
	if not has(cls):
		return false
	var at := places(cls)
	return (tree["talents"] as Array).all(func(t): return at.has(t["id"]))


## A plate's rim: a square `s` across, its corners cut by a quarter.
static func rim(mid: Vector2, s: float) -> PackedVector2Array:
	var out := PackedVector2Array()
	for q in [Vector2(-0.5, -1), Vector2(0.5, -1), Vector2(1, -0.5), Vector2(1, 0.5), Vector2(0.5, 1), Vector2(-0.5, 1), Vector2(-1, 0.5), Vector2(-1, -0.5)]:
		out.append(mid + q * s / 2.0)
	return out


## What of a line lies outside a plate (the longest piece, the way it ran).
static func outside(ps: PackedVector2Array, plate: PackedVector2Array) -> PackedVector2Array:
	var best := PackedVector2Array()
	var far := 0.0
	for q in Geometry2D.clip_polyline_with_polygon(ps, plate):
		if long(q) > far:
			far = long(q)
			best = q
	if best.size() > 1 and best[0].distance_to(ps[0]) > best[-1].distance_to(ps[0]):
		best = turned(best)
	return best


## The lines as they lie on the screen, the ground stretched to `room`: {ways: [[from, to, points, whose weapon it needs in his hands ("": nobody's), its length, what of it is seen
## between its two plates, its arrows {"go", "on": [road, head]} to its second end and to its first]], thin: [points], begin: [[talent, with which weapon, the word START's middle,
## its arrow [road, head] (empty: a road's own arrow leads there)]], k}. `plates`: every plate's rim {id: corners}; `n`: the letters START is written in.
static func lines(cls: String, room: Rect2, k: float, plates: Dictionary, n: int) -> Dictionary:
	var D := shape(cls)
	var by := room.size / ART
	var put := func(ps: Array) -> PackedVector2Array:
		var out := PackedVector2Array()
		for p in ps:
			out.append(room.position + Vector2(p[0], p[1]) * by)
		return out
	var ways: Array = []
	for w in D["ways"]:
		var a := _named(w[0])
		var b := _named(w[1])
		var ps: PackedVector2Array = put.call(w[2])
		var see := outside(outside(ps, plates[a]), plates[b])
		# (its arrows, each way: made once, not at every picture)
		var arrows := []
		for back in [false, true]:
			var q := turned(see) if back else see
			arrows.append({"go": arrow_of(q, k, HEAD, WING), "on": arrow_of(q, k, HEAD2, WING2)})
		ways.append([a, b, ps, str(w[3]), long(ps), see, arrows])
	var box := Vector2(Slate.width("START", n) / 2.0 + 4.0, 3.5 * n + 4.0)
	var begin: Array = []
	for q in D["begin"]:
		var id := _named(q[0])
		var mid: Vector2 = room.position + Vector2(D["at"][q[0]][0], D["at"][q[0]][1]) * by
		var off := Vector2(q[2][0], q[2][1]) * k
		if str(q[1]) != "" or (D["at"] as Dictionary).has("root"):
			begin.append([id, str(q[1]), mid + off, []])
			continue
		# (as far from its plate as it is laid, and at the least so far that its whole arrow stands between them)
		var way := off.normalized()
		var in_box := minf(box.x / maxf(0.001, absf(way.x)), box.y / maxf(0.001, absf(way.y)))
		var edge: Vector2 = outside(PackedVector2Array([mid + way * 200.0, mid]), plates[id])[-1]
		var c := mid + way * maxf(off.length(), edge.distance_to(mid) + STUB * k + in_box)
		begin.append([id, "", c, arrow_of(PackedVector2Array([c - way * in_box, edge]), k, HEAD, WING)])
	return {"ways": ways, "thin": (D["thin"] as Array).map(put), "begin": begin, "k": k}


static func long(ps: PackedVector2Array) -> float:
	var far := 0.0
	for i in range(1, ps.size()):
		far += ps[i].distance_to(ps[i - 1])
	return far


## The first `share` of a line.
static func part(ps: PackedVector2Array, far: float, share: float) -> PackedVector2Array:
	var left := far * share
	var out := PackedVector2Array([ps[0]])
	for i in range(1, ps.size()):
		var d := ps[i].distance_to(ps[i - 1])
		if d >= left:
			out.append(ps[i - 1].lerp(ps[i], left / maxf(0.01, d)))
			break
		out.append(ps[i])
		left -= d
	return out


static func turned(ps: PackedVector2Array) -> PackedVector2Array:
	var out := ps.duplicate()
	out.reverse()
	return out


## A line without its first `a` dots and its last `b`.
static func between(ps: PackedVector2Array, a: float, b: float) -> PackedVector2Array:
	var far := long(ps)
	if far - a - b < 1.0:
		return PackedVector2Array()
	var most := part(ps, far, (far - b) / far)
	return turned(part(turned(most), far - b, (far - b - a) / (far - b)))


## Its corners filled, so that a wide line has none cut open.
static func stroke(ci: CanvasItem, ps: PackedVector2Array, c: Color, w: float) -> void:
	if ps.size() < 2:
		return
	ci.draw_polyline(ps, c, w)
	for i in range(1, ps.size() - 1):
		if absf((ps[i] - ps[i - 1]).angle_to(ps[i + 1] - ps[i])) > 0.2:
			ci.draw_circle(ps[i], w / 2.0, c)


## AN ARROW along `ps` (rim to rim): [its road, its head's three corners, the tip first, SHORT dots before the end].
static func arrow_of(ps: PackedVector2Array, k: float, head: float, wing: float) -> Array:
	if long(ps) < (SHORT + head) * k + 1.0:
		return []
	var tip: Vector2 = between(ps, 0.0, SHORT * k)[-1]
	var way: Vector2 = (tip - between(ps, 0.0, (SHORT + head) * k)[-1]).normalized()
	var foot: Vector2 = tip - way * head * k
	return [between(ps, 0.0, (SHORT + head * 0.8) * k), PackedVector2Array([tip, foot + way.orthogonal() * wing * k, foot - way.orthogonal() * wing * k])]


## One he can go now: with a dark edge round its head, so that it stands clear of whatever it runs beside.
static func bright(ci: CanvasItem, a: Array, spare: bool, k := 1.0) -> void:
	if a.is_empty():
		return
	var h: PackedVector2Array = a[1]
	ci.draw_polyline(PackedVector2Array([h[0], h[1], h[2], h[0]]), DARK, 4.0)
	stroke(ci, a[0], GO if spare else GO_CALM, maxf(2.0, roundf(4.0 * k)))
	ci.draw_colored_polygon(h, GO if spare else GO_CALM)


## THE ROADS (`ci`: the page, in its own dots; `L`: lines(); `how` {number of a way: ["lit", how much of it is poured, from its second end] | ["go", from its second end] |
## ["on", from its second end] | ["still"]}, one that is not in it is not drawn; `spare`: a point to spend).
static func draw(ci: CanvasItem, L: Dictionary, how: Dictionary, spare: bool) -> void:
	var k: float = L["k"]
	for ps in L["thin"]:
		ci.draw_polyline(ps, THIN, 1.5)
	var ways: Array = L["ways"]
	var lip := Transform2D(0.0, Vector2(1.0, 2.0))
	for i in how:
		stroke(ci, lip * (ways[i][2] as PackedVector2Array), LIP, 6.0)
	for i in how:
		stroke(ci, ways[i][2], DARK, 6.0)
	for i in how:
		if how[i][0] == "on":
			var a: Array = ways[i][6][1 if how[i][1] else 0]["on"]
			if not a.is_empty():
				stroke(ci, a[0], ON_ROAD, 2.0)
				ci.draw_colored_polygon(a[1], ON_ROAD)
	for i in how:
		if how[i][0] == "go":
			bright(ci, ways[i][6][1 if how[i][1] else 0]["go"], spare, k)
	for i in how:
		if how[i][0] != "lit":
			continue
		var w: Array = ways[i]
		var ps: PackedVector2Array = turned(w[2]) if how[i][2] else w[2]
		var q: float = how[i][1]
		if q < 1.0:
			ps = part(ps, w[4], q)
		stroke(ci, ps, MELT, 4.0)
		# (its shine, on the side the light falls on)
		ci.draw_polyline(Transform2D(0.0, Vector2(-0.5, -1.0)) * ps, SHINE, 1.0)
		if q < 1.0 and ps.size() > 1:
			# (the head of what runs: white-hot)
			ci.draw_circle(ps[-1], 8.0, Color(MELT, 0.45))
			ci.draw_circle(ps[-1], 5.0, Color.WHITE)


## A TALENT'S PLATE ON THE SHAPES, in three states one tells apart without thinking: "took", cyan; "can", what one can take next, in full colour with a bright rim; "shut", not yet,
## seven tenths as light as the menus' own (slate.gd point). `start`: where the tree begins: a second rim of cyan round it, that stays when it is taken; `beat` 0 to 1, how bright that rim is now.
static func plate(ci: CanvasItem, mid: Vector2, s: float, how: String, rune: Dictionary, sel: bool, start: bool, beat := 1.0, his := false, k := 1.0) -> void:
	mid = mid.round()
	var at := func(z: float) -> Rect2: return Rect2(mid - Vector2(z, z) / 2.0, Vector2(z, z))
	if start:
		var z := roundf(RIM * k)
		Slate.cut(ci, at.call(s + z), Color.WHITE if sel else Color(Slate.CYAN, beat), floorf((s + z) / 4.0))
		Slate.cut(ci, at.call(s + z - 5.0), Slate.INK, floorf((s + z - 5.0) / 4.0))
	elif sel:
		# (white and close to the plate: the arrow that leads to it ends just before)
		Slate.cut(ci, at.call(s + 6.0), Color.WHITE, floorf((s + 6.0) / 4.0))
		Slate.cut(ci, at.call(s + 2.0), Slate.INK, floorf((s + 2.0) / 4.0))
	Slate.cut(ci, Rect2(mid - Vector2(s, s) / 2.0 + Vector2(0, 3), Vector2(s + 1, s)), Color("#07061a"), floorf(s / 4.0))
	var rim: Color = Slate.CYAN if how == "took" or start else (Color("#d6dcff") if how == "can" else Color("#7379b4" if his else "#3f4262"))
	var face: Color = Color("#0f5a72") if how == "took" else (Color("#323a90") if how == "can" else Color("#1d2160" if his else "#121437"))
	Slate.cut(ci, at.call(s), rim, floorf(s / 4.0))
	Slate.cut(ci, at.call(s - 6.0), face, floorf((s - 6.0) / 4.0))
	ci.draw_rect(Rect2(mid.x - floorf(s / 4.0), mid.y - s / 2.0, floorf(s / 2.0), 3), Color.WHITE if how != "shut" else Color(1, 1, 1, 0.15))
	Slate.runes(ci, mid, rune["rows"], Color("#d8fffa") if how == "took" else (rune["color"] if how == "can" else Color("#7075a8" if his else "#4c4e73")), Color.WHITE if how != "shut" else Color("#8f94c4" if his else "#646686"), clampf(floorf(s / 10.5), 2.0, 5.0))


## ONE OF THE WARRIOR'S WEAPONS, its button: the one he holds lit, its whole face cyan and its letters dark; the two others slates like every other button.
static func weapon(ci: CanvasItem, r: Rect2, id: String, held: bool, sel: bool, n := Slate.LOW) -> void:
	if not held:
		Slate.button(ci, r, WEAPONS[id], false, "slate", false, n)
	else:
		r = Rect2(r.position.round(), r.size.round())
		Slate.cut(ci, r.grow(3.0), Color(Slate.CYAN, 0.3))
		Slate.cut(ci, r, Color("#1d7f8c"))
		Slate.cut(ci, Rect2(r.position, r.size - Vector2(0, 6)), Slate.CYAN)
		ci.draw_rect(Rect2(r.position + Vector2(4, 0), Vector2(r.size.x - 8, 3)), Color.WHITE)
		var at := Vector2(r.get_center().x, r.position.y + (r.size.y - 6.0 - 7.0 * n) / 2.0).round()
		Slate.text(ci, at, WEAPONS[id], Color("#07102a"), n, "c")
	if sel:
		ci.draw_rect(r.grow(4.0), Color.WHITE if held else Slate.CYAN, false, 3.0)


## THE WARRIOR'S TREE without his shield, made of the one he had (`was`; talents.gd tree()). BULWARK is the axe's (he stands in the crowd), SECOND WIND the greatsword's,
## THICK SKIN the hammer's: each a second way from the first talent of its path to the last, beside the one there was, so that who had the last keeps it, and there are two ways on
## from the start (the two edges of the blade, the two sides of a shaft). GIANT SLAYER hangs from SECOND WIND on the sword's side, the edge that lies toward the hammer. RUNNING THRUST and
## RESOLUTE, open to every weapon through IRON, still are: the first hangs from the weapon itself (so his very first point is a choice, as THICK SKIN made it), the other from the
## first talent of each and from RUNNING THRUST; EXECUTIONER, MASTER STROKE and UNBREAKABLE from the last of each. SHIELDWALL is gone from the
## tree (its rule stays in the code; its point goes back: tree_change.gd).
const MOVED := {
	"bulwark": ["axe", ["rend"], ["headlong"]],
	"secondwind": ["gsword", ["sweepingcut"], ["footwork"]],
	"thickskin": ["hammer", ["heavyhead"], ["wideswing"]],
	"giantslayer": ["join", ["secondwind", "bulldozer"], []],
	"resolute": ["join", ["rend", "sweepingcut", "heavyhead", "rollthrust"], []],
	"rollthrust": ["join", ["battleaxe", "greatsword", "warhammer"], []],
	"executioner": ["join", ["headlong", "footwork", "wideswing"], []],
	"mastertop": ["join", ["headlong", "footwork", "wideswing"], []],
	"unbreakable": ["join", ["headlong", "footwork", "wideswing"], []],
}
static func warrior(was: Dictionary) -> Dictionary:
	var t := was.duplicate(true)
	t["talents"] = (t["talents"] as Array).filter(func(x): return x["id"] != "shieldwall")
	t["paths"] = (t["paths"] as Array).filter(func(p): return p["id"] != "iron")
	t["figures"] = (t["figures"] as Array).filter(func(f): return f.get("path", "") != "iron")
	t["shape"] = "his three weapons, side by side"
	var by := {}
	for x in t["talents"]:
		by[x["id"]] = x
	for id in MOVED:
		if by.has(id):
			by[id]["path"] = MOVED[id][0]
			by[id]["from"] = (MOVED[id][1] as Array).duplicate()
	for id in MOVED:
		if by.has(id):
			for o in MOVED[id][2]:
				if not (by[o]["from"] as Array).has(id):
					by[o]["from"].append(id)
	# (what is joined to what: made again from what comes before what)
	for x in t["talents"]:
		x["from"] = (x["from"] as Array).filter(func(f): return by.has(f))
		x["joined"] = (x["from"] as Array).duplicate()
	for x in t["talents"]:
		for f in x["from"]:
			by[f]["joined"].append(x["id"])
	return t
