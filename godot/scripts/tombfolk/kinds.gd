## THE PYRAMID'S FIVE IN THE GAME, behind the desert's switch, OFF: who they are, whose places they take (the stand-ins of assets/pyramid_floor*/
## monsters.json, tools/godot_pyramid_floor.ts KINDS), and their pictures as the game's figures (baked_figure.gd) from their own sheets
## (tools/tomb_bake.ts). The cursed guards and the bowmen of the packs are not of these: they stay as they are.
extends RefCounted

const DIR := "res://assets/tombfolk"
const STANDS_IN := {"skeleton": "tomb_mummy", "rubbling": "tomb_scarab", "scorpion": "tomb_cobra", "priest": "tomb_priest", "qgolem": "tomb_guardian"}
## (what of its kind is its own, not the stand-in's; `life`: so many times the stand-in's)
const OWN := {
	"tomb_mummy": {"name": "Shambling Mummy", "radius": 0.3, "speed": 1.3, "life": 1.25, "size": "small"},
	"tomb_scarab": {"name": "Scarabs", "radius": 0.26, "speed": 2.9, "life": 1.6, "size": "small"},
	"tomb_cobra": {"name": "Tomb Cobra", "radius": 0.36, "speed": 1.9, "life": 1.4, "size": "small"},
	"tomb_priest": {"name": "Jackal Priest", "radius": 0.32, "speed": 0.95, "life": 1.3, "size": "small"},
	"tomb_guardian": {"name": "Stone Guardian", "radius": 0.7, "speed": 0.95, "life": 4.0, "size": "large"},
}
const BUILDS := ["mummy_bare", "mummy_gilded", "mummy_onearm", "mummy_dragger", "mummy_shroud"]
const FIGURES := ["mummy_bare", "mummy_gilded", "mummy_onearm", "mummy_dragger", "mummy_shroud", "cobra", "priest", "guardian", "scarab"]


static func is_one(figure: String) -> bool:
	return figure in FIGURES


## A monster of the pyramid's file as one of the five; none of theirs, as it was.
static func dress(m: Dictionary, defs: Dictionary) -> Dictionary:
	if not STANDS_IN.has(m["kind"]):
		return m
	var kind: String = STANDS_IN[m["kind"]]
	var W: Dictionary = OWN[kind]
	if not defs.has(kind):
		var D: Dictionary = (defs[m["kind"]] as Dictionary).duplicate(true)
		D["kind"] = kind
		for k in ["name", "radius", "speed", "size"]:
			D[k] = W[k]
		defs[kind] = D
	var o := m.duplicate(true)
	o["kind"] = kind
	o["r"] = W["radius"]
	# (a crowd that is to stand about him must live long enough to reach him: not harder blows, more of them at once)
	for k in ["life", "maxLife"]:
		o[k] = float(m[k]) * float(W.get("life", 1.0))
	# (no two of a crowd at one pace)
	var s := float(m.get("seed", 0.5))
	o["speed"] = float(W["speed"]) * (0.82 + 0.42 * fmod(s * 7.31, 1.0) if kind == "tomb_mummy" else 1.0)
	o["figure"] = BUILDS[int(s * 997.0) % 5] if kind == "tomb_mummy" else kind.trim_prefix("tomb_")
	o["a1"] = null
	return o


static func figure(name: String):
	return load("res://scripts/tombfolk/tomb_figure.gd").new(name)
