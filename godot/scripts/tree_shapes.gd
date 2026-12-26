## THE TALENT TREES, EACH SHAPED A LITTLE LIKE ITS HERO (his words, 26 Dec 2026: “I like the talent trees to be kinda shaped and reflect the hero.  Can we do something like
## that for everyone”; to the page of twelve shapes “Yes, but cut the shield out of the warrior’s tree”; and “Vaguely like those shapes, not exactly drawn like those shapes”):
## the talents and the lines between them make the shape, as stars make a constellation; nothing painted lies under them.
##   ON WITH THE NEW MENUS (slate.gd ON); `--treeshapes=0`: the painted things as before, and the Warrior's tree with his shield.
##   WHERE THINGS STAND and how the lines run: tools/tree_shapes/shapes.py; lay.py there makes assets/menus/tree_shapes.json of it (python3 tools/tree_shapes/lay.py
##     --trees=<shots>/trees.json --write=1; trees.json from `--only=treeshapes --part=dump`) and holds it against the trees: every line there, none crossing another.
##   THE LINES are grooves cut into the slate: dark, the light from the upper left on their lower lip. What is taken has the friend's cyan poured into it: from the talent
##     before it to the new one in POUR seconds, and then it lies there, calm.
##   THE WARRIOR'S TREE (warrior() below): the path IRON is gone. His pick: “Move one each into the other three paths”.
extends RefCounted

const Slate := preload("res://scripts/slate.gd")
const PATH := "res://assets/menus/tree_shapes.json"
## the ground the shapes are laid on, in dots
const ART := Vector2(588, 462)
const POUR := 0.5

static var ON := true
static var _D := {}

const DARK := Color("#08071c")
const LIP := Color("#3d4590")
const THIN := Color("#2d3276")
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


## The lines as they lie on the screen: {ways: [[a, b, points, slim, corners, length, its lip's points, its lip's corners]], thin: [points], cut: [[points, corners, the lip's points, the lip's corners, slim]]}.
static func lines(cls: String, from: Vector2, k: float) -> Dictionary:
	var D := shape(cls)
	var put := func(ps: Array) -> PackedVector2Array:
		var out := PackedVector2Array()
		for p in ps:
			out.append(from + Vector2(p[0], p[1]) * k)
		return out
	var ways: Array = []
	for w in D["ways"]:
		var ps: PackedVector2Array = put.call(w[2])
		var bends := PackedVector2Array()
		var far := 0.0
		for i in range(1, ps.size()):
			far += ps[i].distance_to(ps[i - 1])
			if i < ps.size() - 1 and absf((ps[i] - ps[i - 1]).angle_to(ps[i + 1] - ps[i])) > 0.3:
				bends.append(ps[i])
		# (its lower lip: a dot to the right, two down)
		var lip := Transform2D(0.0, Vector2(1.0, 2.0))
		ways.append([_named(w[0]), _named(w[1]), ps, int(w[3]) == 1, bends, far, lip * ps, lip * bends])
	# (grooves like theirs that join no talents: a blade's edges, the end of a thumb)
	var cut: Array = []
	for w in D["cut"]:
		var ps: PackedVector2Array = put.call(w[0])
		var bends := PackedVector2Array()
		for i in range(1, ps.size() - 1):
			if absf((ps[i] - ps[i - 1]).angle_to(ps[i + 1] - ps[i])) > 0.3:
				bends.append(ps[i])
		var lip := Transform2D(0.0, Vector2(1.0, 2.0))
		cut.append([ps, bends, lip * ps, lip * bends, int(w[1]) == 1])
	return {"ways": ways, "thin": (D["thin"] as Array).map(put), "cut": cut}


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


static func stroke(ci: CanvasItem, ps: PackedVector2Array, bends: PackedVector2Array, c: Color, w: float) -> void:
	if ps.size() < 2:
		return
	ci.draw_polyline(ps, c, w)
	for b in bends:
		ci.draw_circle(b, w / 2.0, c)


## THE GROOVES (`ci`: the page, in its own dots; `L`: lines(); `lit` {number of a way: how much of it is poured, 0 to 1, and from which end: [share, from its second end]};
## `faint`: the ways out of the light, another weapon's).
static func draw(ci: CanvasItem, L: Dictionary, lit: Dictionary, faint: Dictionary) -> void:
	for ps in L["thin"]:
		ci.draw_polyline(ps, THIN, 2.0)
	var ways: Array = L["ways"]
	for c in L["cut"]:
		stroke(ci, c[2], c[3], LIP, 5.0 if c[4] else 8.0)
	for i in ways.size():
		var w: Array = ways[i]
		stroke(ci, w[6], w[7], LIP if not faint.has(i) else Color("#3b4490"), 5.0 if w[3] else 8.0)
	for c in L["cut"]:
		stroke(ci, c[0], c[1], DARK, 4.0 if c[4] else 7.0)
	for i in ways.size():
		var w: Array = ways[i]
		stroke(ci, w[2], w[4], DARK, 4.0 if w[3] else 7.0)
	for i in lit:
		var w: Array = ways[i]
		var ps: PackedVector2Array = w[2]
		var q: float = lit[i][0]
		if lit[i][1]:
			ps = ps.duplicate()
			ps.reverse()
		if q < 1.0:
			ps = part(ps, w[5], q)
		var wide := 3.0 if w[3] else 5.0
		var bends: PackedVector2Array = w[4] if q >= 1.0 else PackedVector2Array()
		stroke(ci, ps, bends, MELT, wide)
		# (its shine, on the side the light falls on)
		if not w[3]:
			ci.draw_polyline(Transform2D(0.0, Vector2(-0.5, -1.0)) * ps, SHINE, 1.0)
		if q < 1.0 and ps.size() > 1:
			# (the head of what runs: white-hot)
			ci.draw_circle(ps[-1], wide + 3.0, Color(MELT, 0.45))
			ci.draw_circle(ps[-1], wide, Color.WHITE)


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
