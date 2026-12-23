## THE PYRAMID'S FIVE IN THE GAME, behind the desert's switch, OFF: who they are, whose places they take (the stand-ins of assets/pyramid_floor*/
## monsters.json, tools/godot_pyramid_floor.ts KINDS), and their pictures as the game's figures (baked_figure.gd) from their own sheets
## (tools/tomb_bake.ts). THE GUARDS of its packs are the oasis town's (townfolk/guard.gd), dead longer: their colours tombfolk/old_guard-pal.png
## (tools/tomb_guard_pal.py). On THE SALT FLAT (`salted`) the scarabs and the priests stand again, with a crust of salt.
extends RefCounted

const DIR := "res://assets/tombfolk"
const STANDS_IN := {"skeleton": "tomb_mummy", "rubbling": "tomb_scarab", "scorpion": "tomb_cobra", "priest": "tomb_priest", "qgolem": "tomb_guardian"}
## (what of its kind is its own, not the stand-in's; `life`: so many times the stand-in's)
const OWN := {
	"tomb_mummy": {"name": "Shambling Mummy", "radius": 0.3, "speed": 1.3, "life": 1.45, "size": "small"},
	"tomb_scarab": {"name": "Scarabs", "radius": 0.26, "speed": 2.9, "life": 1.3, "size": "small"},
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


## On the salt flat, by the place its file gives (`place`: tools/godot_salt_packs.ts): its life and blows its stand-in's, so that a pack
## stays as strong as it was, times these (weighed: check_salt_folk.gd `--scene=weigh`).
const SALTED := {"scarab": {"life": 1.7, "dmg": 2.2}, "priest": {"life": 2.6, "dmg": 1.6}}
static func salted(m: Dictionary, defs: Dictionary) -> Dictionary:
	var kind := "tomb_" + str(m["place"])
	var W: Dictionary = OWN[kind]
	if not defs.has(kind):
		var D: Dictionary = (defs[m["kind"]] as Dictionary).duplicate(true)
		D["kind"] = kind
		for k in ["name", "radius", "speed", "size"]:
			D[k] = W[k]
		defs[kind] = D
	var o := m.duplicate(true)
	o["kind"] = kind
	o["figure"] = m["place"]
	o["name"] = W["name"]
	o["r"] = W["radius"]
	o["speed"] = W["speed"]
	for k in ["life", "maxLife"]:
		o[k] = roundf(float(m[k]) * float(SALTED[m["place"]]["life"]))
	for k in ["dmgMin", "dmgMax"]:
		o[k] = float(m[k]) * float(SALTED[m["place"]]["dmg"])
	o["a1"] = null
	return o


static func figure(name: String):
	return load("res://scripts/tombfolk/tomb_figure.gd").new(name)
